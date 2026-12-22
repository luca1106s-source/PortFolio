// Simulation de la serre. La régulation, les écrans et les boutons suivent
// greenhouse.c et lcd.c ; seul le « monde » autour (terre, air, soleil) est inventé.

export type Bouton = 'mode' | 'led' | 'pompe' | 'ventilateur';

export const SEC = 3000; // étalonnage « sol sec », comme dans le README du projet
export const MOUILLE = 1200; // étalonnage « sol mouillé »
export const APPUI_LONG_MS = 1000;
const NB_ECRANS = 6;
const HYST_HUMIDITE = 5;
const HYST_TEMPERATURE = 10;
const HYST_LUMIERE = 5;
const ARROSAGE_MS = 3000;
const PAUSE_MS = 30000;

export interface Serre {
  t: number;
  // Le monde
  eau: number;
  infiltration: number;
  chaleur: number;
  // Les mesures
  brut: number;
  humidite: number;
  temperature: number; // dixièmes de °C
  lumiere: number;
  // Les réglages
  seuilTemperature: number;
  seuilHumidite: number;
  seuilLumiere: number;
  sec: number;
  mouille: number;
  // La régulation
  auto: boolean;
  besoinEau: boolean;
  phase: 'arrosage' | 'pause';
  debutPhase: number;
  pompe: number;
  ventilateur: number;
  led: number;
  commande: { pompe: boolean; ventilateur: boolean; led: boolean };
  ecran: number;
}

export function nouvelleSerre(): Serre {
  const s: Serre = {
    t: 0, eau: 43, infiltration: 0, chaleur: 242,
    brut: 0, humidite: 0, temperature: 0, lumiere: 0,
    seuilTemperature: 250, seuilHumidite: 40, seuilLumiere: 60, sec: SEC, mouille: MOUILLE,
    auto: true, besoinEau: false, phase: 'arrosage', debutPhase: 0,
    pompe: 0, ventilateur: 0, led: 0,
    commande: { pompe: false, ventilateur: false, led: false },
    ecran: 0,
  };
  mesurer(s);
  return s;
}

/** Même calcul que humidity_percent(). */
export function pourcentage(brut: number, sec: number, mouille: number): number {
  if (sec <= mouille) return 0;
  if (brut >= sec) return 0;
  if (brut <= mouille) return 100;
  return Math.floor(((sec - brut) * 100) / (sec - mouille));
}

function mesurer(s: Serre) {
  s.brut = Math.round(SEC - (s.eau * (SEC - MOUILLE)) / 100);
  s.humidite = pourcentage(s.brut, s.sec, s.mouille);
  s.temperature = Math.round(s.chaleur);
  s.lumiere = Math.round(56 + 36 * Math.sin(s.t / 14000 + 0.6));
}

export function avancer(s: Serre, dt: number) {
  s.t += dt;
  // La terre sèche doucement ; l'eau versée met du temps à atteindre le capteur.
  if (s.pompe) s.infiltration += dt * 0.0042;
  const absorbe = Math.min(s.infiltration, dt * 0.0011);
  s.infiltration -= absorbe;
  s.eau = Math.min(100, Math.max(0, s.eau + absorbe - dt * 0.00032));
  const cible = s.ventilateur ? 225 : 264;
  s.chaleur += (cible - s.chaleur) * (1 - Math.exp(-dt / 16000));
  mesurer(s);

  if (s.auto) {
    if (s.humidite < s.seuilHumidite) s.besoinEau = true;
    else if (s.humidite > s.seuilHumidite + HYST_HUMIDITE) s.besoinEau = false;

    if (!s.besoinEau) {
      s.pompe = 0;
      s.phase = 'arrosage';
      s.debutPhase = s.t;
    } else if (s.phase === 'arrosage') {
      s.pompe = 100;
      if (s.t - s.debutPhase >= ARROSAGE_MS) {
        s.phase = 'pause';
        s.debutPhase = s.t;
      }
    } else {
      s.pompe = 0;
      if (s.t - s.debutPhase >= PAUSE_MS) {
        s.phase = 'arrosage';
        s.debutPhase = s.t;
      }
    }
    if (s.temperature > s.seuilTemperature) s.ventilateur = 100;
    else if (s.temperature < s.seuilTemperature - HYST_TEMPERATURE) s.ventilateur = 0;
    if (s.lumiere < s.seuilLumiere) s.led = Math.floor(((s.seuilLumiere - s.lumiere) * 100) / s.seuilLumiere);
    else if (s.lumiere > s.seuilLumiere + HYST_LUMIERE) s.led = 0;
  } else {
    s.phase = 'arrosage';
    s.debutPhase = s.t;
    s.besoinEau = false;
    s.pompe = s.commande.pompe ? 100 : 0;
    s.ventilateur = s.commande.ventilateur ? 100 : 0;
    s.led = s.commande.led ? 100 : 0;
  }
}

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function reglerSeuil(s: Serre, pas: number): boolean {
  if (s.ecran === 2) s.seuilHumidite = borner(s.seuilHumidite + pas, 1, 94);
  else if (s.ecran === 4) s.seuilTemperature = borner(s.seuilTemperature + pas, 1, 1000);
  else if (s.ecran === 5) s.seuilLumiere = borner(s.seuilLumiere + pas, 1, 100);
  else return false;
  return true;
}

export function appuiCourt(s: Serre, b: Bouton) {
  if (b === 'mode') s.ecran = (s.ecran + 1) % NB_ECRANS;
  else if (b === 'led') s.ecran = (s.ecran + NB_ECRANS - 1) % NB_ECRANS;
  else if (reglerSeuil(s, b === 'pompe' ? 1 : -1)) return;
  else if (s.auto) return;
  else if (s.ecran === 1) s.commande[b] = !s.commande[b];
  else if (s.ecran === 3) s[b === 'pompe' ? 'mouille' : 'sec'] = s.brut;
}

export function appuiLong(s: Serre, b: Bouton) {
  if (s.ecran !== 1) return;
  if (b === 'mode') {
    if (s.auto) {
      s.auto = false;
      s.commande = { pompe: false, ventilateur: false, led: false };
    } else if (s.sec > s.mouille) s.auto = true;
  } else if (b === 'led' && !s.auto) s.commande.led = !s.commande.led;
}

/** Bouton + ou - gardé enfoncé sur un écran de seuil. */
export function appuiMaintenu(s: Serre, b: Bouton) {
  if (b === 'pompe') reglerSeuil(s, 1);
  if (b === 'ventilateur') reglerSeuil(s, -1);
}

const n = (v: number, largeur: number) => String(v).padStart(largeur, ' ');
const degres = (v: number) => `${n(Math.floor(v / 10), 2)}.${v % 10}`;

/** Les deux lignes de 16 caractères, avec les mêmes formats que lcd_show_screen(). */
export function lignes(s: Serre): [string, string] {
  const oui = (v: number) => (v > 0 ? 'ON' : 'OFF');
  const mode = s.auto ? 'AUTO' : 'MANU';
  const l: [string, string][] = [
    [`T:${degres(s.temperature)}C  H:${n(s.humidite, 3)}%`, `L:${n(s.lumiere, 3)}%      ${mode}`],
    [`${mode}       L:${oui(s.led)}`, `P:${oui(s.pompe)}      V:${oui(s.ventilateur)}`],
    [' Seuil humidite ', `  Hum : ${n(s.seuilHumidite, 3)}%`],
    [`Etal. brut:${n(s.brut, 4)}`, `S:${n(s.sec, 4)}  H:${n(s.mouille, 4)}`],
    ['   Seuil temp   ', `  Temp : ${degres(s.seuilTemperature)}C`],
    ['Seuil luminosite', `  Lum : ${n(s.seuilLumiere, 3)}%`],
  ];
  return l[s.ecran].map((x) => x.padEnd(16, ' ').slice(0, 16)) as [string, string];
}
