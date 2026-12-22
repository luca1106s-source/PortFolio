// Lire une orbite (deux lignes « TLE »), la dessiner et la faire vivre.
// C'est l'ellipse de Kepler : GroundLink utilise un modèle plus précis, SGP4.
import { terreFerme } from './terre';

const MU = 398600.4418; // attraction de la Terre, km³/s²
export const RAYON = 6378.137;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export interface Orbite {
  inclinaison: number; // degrés
  noeud: number;
  excentricite: number;
  perigee: number;
  anomalie: number;
  tours: number; // par jour
}

export interface Exemple {
  id: 'iss' | 'poles' | 'fixe' | 'allongee';
  l1: string;
  l2: string;
}

// Orbites publiques reçues par GroundLink le 22 décembre 2026.
export const EXEMPLES: Exemple[] = [
  { id: 'iss', l1: '1 25544U 98067A   26356.22095566  .00004199  00000-0  81655-4 0  9999', l2: '2 25544  51.6325  89.4313 0006828 155.0755 205.0565 15.49947863600908' },
  { id: 'poles', l1: '1 25338U 98030A   26356.28754349  .00000039  00000-0  33224-4 0  9995', l2: '2 25338  98.4971  11.7486 0010798 150.6913 209.4876 14.27192942488128' },
  { id: 'fixe', l1: "1 43700U 18090A   26356.29059203  .00000165  00000-0  00000+0 0  9995", l2: '2 43700   0.0136 300.4428 0002501  14.5258 266.2984  1.00269986 29560' },
  { id: 'allongee', l1: '1 26609U 00072B   26355.90808093 -.00000013  00000-0  00000+0 0  9994', l2: '2 26609   9.3298 321.5104 7930705 238.0691  23.1276  1.25587588119878' },
];

export function lire(l2: string): Orbite {
  return {
    inclinaison: Number(l2.slice(8, 16)),
    noeud: Number(l2.slice(17, 25)),
    excentricite: Number(`0.${l2.slice(26, 33)}`),
    perigee: Number(l2.slice(34, 42)),
    anomalie: Number(l2.slice(43, 51)),
    tours: Number(l2.slice(52, 63)),
  };
}

/** Réécrit la ligne 2 avec les nouvelles valeurs, somme de contrôle comprise. */
export function ecrire(l2: string, o: Orbite): string {
  const s =
    l2.slice(0, 8) +
    o.inclinaison.toFixed(4).padStart(8) +
    l2.slice(16, 26) +
    o.excentricite.toFixed(7).slice(2) +
    l2.slice(33, 52) +
    o.tours.toFixed(8).padStart(11) +
    l2.slice(63, 68);
  const somme = [...s].reduce((t, c) => t + (c === '-' ? 1 : Number(c) || 0), 0);
  return s + (somme % 10);
}

export function mesures(o: Orbite) {
  const n = (o.tours * TAU) / 86400;
  const a = Math.cbrt(MU / (n * n));
  return { a, periode: 86400 / o.tours, bas: a * (1 - o.excentricite) - RAYON, haut: a * (1 + o.excentricite) - RAYON };
}

export type V3 = [number, number, number];

/** Point de l'orbite pour une anomalie excentrique E, en rayons terrestres. */
function point(o: Orbite, a: number, E: number): V3 {
  const x = (a / RAYON) * (Math.cos(E) - o.excentricite);
  const y = (a / RAYON) * Math.sqrt(1 - o.excentricite ** 2) * Math.sin(E);
  const w = o.perigee * DEG;
  const i = o.inclinaison * DEG;
  const g = o.noeud * DEG;
  const u = x * Math.cos(w) - y * Math.sin(w);
  const v = x * Math.sin(w) + y * Math.cos(w);
  return [u * Math.cos(g) - v * Math.cos(i) * Math.sin(g), u * Math.sin(g) + v * Math.cos(i) * Math.cos(g), v * Math.sin(i)];
}

function anomalieExcentrique(M: number, e: number): number {
  let E = e > 0.7 ? Math.PI : M;
  for (let k = 0; k < 14; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

/** Angle de la Terre au moment où l'orbite a été mesurée (temps sidéral de Greenwich). */
export function angleTerre(l1: string): number {
  const an = 2000 + Number(l1.slice(18, 20));
  const jours = Date.UTC(an, 0, 1) / 864e5 + Number(l1.slice(20, 32)) - 1 - 10957.5; // depuis J2000
  return (((280.46061837 + 360.98564736629 * jours) % 360) + 360) % 360 * DEG;
}

const sol: { p: V3; lat: number }[] = [];
for (let lat = -88; lat <= 88; lat += 2.6) {
  const nb = Math.round((360 / 2.6) * Math.cos(lat * DEG));
  for (let k = 0; k < nb; k++) {
    const lon = (k * 360) / nb - 180;
    if (terreFerme(lat, lon)) sol.push({ p: [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)], lat });
  }
}

export interface Vue {
  tourne: number;
  penche: number;
  echelle: number; // pixels par rayon terrestre
  centre: V3; // point regardé : le milieu de l'orbite
}

/** `temps` en secondes réelles depuis la mesure. Renvoie la vitesse et l'altitude du moment. */
export function dessinerOrbite(c: CanvasRenderingContext2D, L: number, H: number, o: Orbite, terre0: number, temps: number, vue: Vue) {
  const { a, periode, bas } = mesures(o);
  const R = vue.echelle;
  const ct = Math.cos(vue.tourne);
  const st = Math.sin(vue.tourne);
  const cp = Math.cos(vue.penche);
  const sp = Math.sin(vue.penche);
  const plan = ([x, y, z]: V3): V3 => {
    const u = x * ct - y * st;
    const v = x * st + y * ct;
    return [v * R, -(z * cp - u * sp) * R, u * cp + z * sp];
  };
  const m = plan(vue.centre);
  const X = L / 2 - m[0]; // le centre de la Terre à l'écran
  const Y = H / 2 - m[1];
  const voir = (p: V3): V3 => {
    const q = plan(p);
    return [X + q[0], Y + q[1], q[2]];
  };
  const cache = (q: V3) => q[2] < 0 && Math.hypot(q[0] - X, q[1] - Y) < R;

  c.clearRect(0, 0, L, H);
  const halo = c.createRadialGradient(X, Y, R * 0.9, X, Y, R * 1.2);
  halo.addColorStop(0, 'rgba(140, 110, 220, 0.5)');
  halo.addColorStop(1, 'rgba(120, 90, 200, 0)');
  c.fillStyle = halo;
  c.beginPath();
  c.arc(X, Y, R * 1.2, 0, 7);
  c.fill();
  const boule = c.createRadialGradient(X - R * 0.4, Y - R * 0.45, R * 0.05, X, Y, R);
  boule.addColorStop(0, '#46386a');
  boule.addColorStop(1, '#1f1733');
  c.fillStyle = boule;
  c.beginPath();
  c.arc(X, Y, R, 0, 7);
  c.fill();

  const g = terre0 + (temps / 86164.0905) * TAU;
  const cg = Math.cos(g);
  const sg = Math.sin(g);
  const taille = Math.max(0.55, R * 0.0135);
  for (const { p } of sol) {
    const q = voir([p[0] * cg - p[1] * sg, p[0] * sg + p[1] * cg, p[2]]);
    if (q[2] < 0.02) continue;
    c.fillStyle = `rgba(255, 205, 180, ${0.25 + 0.7 * q[2]})`;
    c.beginPath();
    c.arc(q[0], q[1], taille * (0.5 + 0.6 * q[2]), 0, 7);
    c.fill();
  }

  const rouge = bas < 100;
  const couleur = rouge ? '#ff7d6e' : '#b9a4ff';
  const NB = 260;
  c.lineWidth = 2;
  for (const devant of [false, true]) {
    c.strokeStyle = couleur;
    c.globalAlpha = devant ? 1 : 0.28;
    c.beginPath();
    let leve = true;
    for (let k = 0; k <= NB; k++) {
      const p = point(o, a, (k / NB) * TAU);
      const q = voir(p);
      const dedans = Math.hypot(...p) < 1;
      if (cache(q) || dedans || (q[2] >= 0) !== devant) leve = true;
      else if (leve) {
        c.moveTo(q[0], q[1]);
        leve = false;
      } else c.lineTo(q[0], q[1]);
    }
    c.stroke();
  }
  c.globalAlpha = 1;

  const M = (((o.anomalie * DEG + (temps / periode) * TAU) % TAU) + TAU) % TAU;
  const s = point(o, a, anomalieExcentrique(M, o.excentricite));
  const d = Math.hypot(...s);
  if (d > 1) {
    const q = voir(s);
    const pied = voir([s[0] / d, s[1] / d, s[2] / d]);
    if (!cache(q)) {
      // Le trait descend jusqu'au point de la Terre survolé
      if (pied[2] > 0) {
        c.strokeStyle = 'rgba(143, 199, 255, 0.75)';
        c.lineWidth = 1.5;
        c.setLineDash([3, 4]);
        c.beginPath();
        c.moveTo(q[0], q[1]);
        c.lineTo(pied[0], pied[1]);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = '#8fc7ff';
        c.beginPath();
        c.arc(pied[0], pied[1], 3.5, 0, 7);
        c.fill();
      }
      c.shadowBlur = 16;
      c.shadowColor = couleur;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(q[0], q[1], 6, 0, 7);
      c.fill();
      c.shadowBlur = 0;
    }
  }
  return { altitude: (d - 1) * RAYON, vitesse: Math.sqrt(Math.max(0, MU * (2 / (d * RAYON) - 1 / a))) * 3600 };
}

/** Échelle pour que toute l'orbite tienne dans le cadre. */
export function cadrer(o: Orbite, L: number, H: number): number {
  return ((Math.min(L, H) / 2) * 0.92) / Math.max(1.2, mesures(o).a / RAYON);
}

/** Milieu de l'ellipse, en rayons terrestres. */
export function milieu(o: Orbite): V3 {
  const { a } = mesures(o);
  const p = point(o, a, 0);
  const q = point(o, a, Math.PI);
  return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
}
