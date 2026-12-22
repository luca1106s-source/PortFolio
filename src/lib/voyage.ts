// Le voyage d'une mesure, vu à la première personne. Le décor est en 3D,
// projeté à la main sur un <canvas> : pas besoin de bibliothèque.

export const NB_ETAPES = 9;
const D = 70; // distance entre deux étapes
const TAU = Math.PI * 2;

type V3 = [number, number, number];
type Rvb = [number, number, number];

const PECHE: Rvb = [255, 195, 166];
const LILAS: Rvb = [185, 164, 255];
const EAU: Rvb = [143, 199, 255];
const BLANC: Rvb = [250, 244, 255];

const doux = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};
const frac = (x: number) => x - Math.floor(x);
const hasard = (i: number) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);

/** Le chemin suivi. Après le seuil, il bifurque : à gauche on arrose, à droite on se repose. */
function chemin(s: number, cote: number): V3 {
  return [9 * Math.sin(s * 0.9) + cote * 26 * doux((s - 5.25) / 0.8), 5 * Math.sin(s * 0.6 + 1) - 4.2, s * D];
}

const moins = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scal = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unite = (a: V3): V3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const croix = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function repere(s: number, cote: number) {
  const o = chemin(s, cote);
  const f = unite(moins(chemin(s + 0.05, cote), o));
  const r = unite(croix([0, 1, 0], f));
  const u = croix(f, r);
  return { o, r, u, f };
}

const poussiere = Array.from({ length: 420 }, (_, i) => ({ s: hasard(i) * 9.4 - 0.2, a: hasard(i + 999) * TAU, d: 5 + hasard(i + 2222) * 26 }));
const terre = Array.from({ length: 900 }, (_, i) => ({
  s: hasard(i + 5000) * 0.95 - 0.1,
  a: hasard(i + 6000) * TAU,
  d: 3.5 + hasard(i + 7000) * 24,
  t: 0.25 + hasard(i + 8000) * 0.75,
}));

export interface Vue {
  s: number; // position sur le chemin, en étapes
  temps: number; // secondes
  sec: boolean; // terre sèche : on part arroser
  pour: number; // mon pourcentage
  brut: number;
  seuil: number;
  mots: { arroser: string; repos: string; arrosage: string; pause: string; seuil: string };
}

export function dessinerVoyage(c: CanvasRenderingContext2D, L: number, H: number, v: Vue) {
  const cote = v.sec ? -1 : 1;
  const cam = repere(v.s, cote);
  const vise = chemin(v.s + 0.3, cote);
  const f = unite(moins(vise, cam.o));
  const r = unite(croix([0, 1, 0], f));
  const u = croix(f, r);
  const F = Math.min(L * 0.72, H * 1.05);

  const projeter = (p: V3) => {
    const d = moins(p, cam.o);
    const z = scal(d, f);
    return { x: L / 2 + (F * scal(d, r)) / z, y: H / 2 - (F * scal(d, u)) / z, z };
  };
  /** Le lointain se perd dans la nuit, et ce qui nous frôle disparaît en douceur. */
  const voile = (z: number) => (z < 1.5 ? 0 : Math.min(1, (z - 1.5) / 7) * Math.pow(Math.max(0, 1 - z / (D * 2.1)), 0.85));
  const teinte = (k: Rvb, a: number) => `rgba(${k[0]},${k[1]},${k[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  const lieu = (b: ReturnType<typeof repere>, x: number, y: number, z = 0): V3 => [
    b.o[0] + b.r[0] * x + b.u[0] * y + b.f[0] * z,
    b.o[1] + b.r[1] * x + b.u[1] * y + b.f[1] * z,
    b.o[2] + b.r[2] * x + b.u[2] * y + b.f[2] * z,
  ];

  const ligne = (pts: V3[], k: Rvb, force: number, epais: number, fermer = false, plein = 0) => {
    const q = pts.map(projeter);
    if (q.some((p) => p.z < 1.5)) return;
    const z = q.reduce((a, p) => a + p.z, 0) / q.length;
    const a = voile(z);
    if (a <= 0.01) return;
    c.beginPath();
    q.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    if (fermer) c.closePath();
    if (plein) {
      c.fillStyle = teinte(k, a * plein);
      c.fill();
    }
    c.strokeStyle = teinte(k, a * force);
    c.lineWidth = Math.min(7, Math.max(0.6, (epais * F) / z));
    c.stroke();
  };
  const point = (p: V3, k: Rvb, force: number, taille: number) => {
    const q = projeter(p);
    const a = voile(q.z) * force;
    if (a <= 0.01) return;
    c.fillStyle = teinte(k, a);
    c.beginPath();
    c.arc(q.x, q.y, Math.min(H * 0.05, Math.max(0.5, (taille * F) / q.z)), 0, 7);
    c.fill();
  };
  const mot = (texte: string, p: V3, k: Rvb, force: number, taille: number) => {
    const q = projeter(p);
    const a = voile(q.z) * force;
    if (a <= 0.02) return;
    c.fillStyle = teinte(k, a);
    c.font = `600 ${Math.min(H * 0.16, (taille * F) / q.z).toFixed(1)}px "DM Sans", system-ui, sans-serif`;
    c.fillText(texte, q.x, q.y);
  };
  const anneau = (s: number, rayon: (a: number) => number, n: number, k: Rvb, force: number, epais: number, tour = 0) => {
    const b = repere(s, cote);
    ligne(Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + tour;
      return lieu(b, Math.cos(a) * rayon(a), Math.sin(a) * rayon(a));
    }), k, force, epais, true);
  };

  c.fillStyle = '#150f1f';
  c.fillRect(0, 0, L, H);
  const fond = c.createRadialGradient(L / 2, H / 2, 0, L / 2, H / 2, Math.max(L, H) * 0.62);
  fond.addColorStop(0, '#4a2d5c');
  fond.addColorStop(0.45, '#2a1c3a');
  fond.addColorStop(1, 'rgba(21,15,31,0)');
  c.fillStyle = fond;
  c.fillRect(0, 0, L, H);
  c.lineJoin = 'round';
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  const loin = v.s + 2;
  for (const p of poussiere) {
    if (p.s < v.s || p.s > loin) continue;
    point(lieu(repere(p.s, cote), Math.cos(p.a) * p.d, Math.sin(p.a) * p.d), LILAS, 0.5, 0.1);
  }

  // 0. La terre, puis les deux électrodes du capteur
  if (v.s < 1) {
    for (const p of terre) {
      if (p.s < v.s) continue;
      const mouille = hasard(p.a * 100) < v.pour / 100;
      point(lieu(repere(p.s, cote), Math.cos(p.a) * p.d, Math.sin(p.a) * p.d), mouille ? EAU : PECHE, 0.75, p.t * (mouille ? 0.42 : 0.6));
    }
    for (let i = 0; i < 9; i++) {
      const b = repere(0.5 + i * 0.045, cote);
      for (const x of [-7, 7]) ligne([lieu(b, x, -8), lieu(b, x, 8)], PECHE, 0.95, 0.34);
    }
  }

  // Les parois, tranche par tranche, de la plus lointaine à la plus proche
  const pas = 0.05;
  const rampe = (s: number) => (v.sec ? 0.4 + 0.6 * doux((s - 6.9) / 0.55) : 0);
  for (let i = Math.floor(loin / pas); i * pas > v.s; i--) {
    const s = i * pas;
    if (s > 0.92 && s < 1.95) {
      // 1. Le fil : un tuyau qui tremble, car le signal est analogique
      anneau(s, (a) => 7 + 0.55 * Math.sin(a * 3 + v.temps * 5 + s * 23) + 0.35 * Math.sin(a * 7 - v.temps * 9), 36, PECHE, 0.75, 0.11);
    } else if (s >= 1.95 && s < 3) {
      // 2. L'ADC : le même tuyau, mais en marches d'escalier
      const r = 7 + (i % 5) * 1.3;
      const b = repere(s, cote);
      ligne([lieu(b, -r, -r * 0.8), lieu(b, r, -r * 0.8), lieu(b, r, r * 0.8), lieu(b, -r, r * 0.8)], LILAS, 0.7, 0.12, true);
    } else if (s >= 3 && s < 6.55 && i % 3 === 0) {
      anneau(s, () => 17, 6, LILAS, 0.2, 0.08, s * 0.7);
    } else if (s >= 6.55 && s < 7.95) {
      // 7. Le PWM : des tranches allumées ou éteintes, selon la puissance
      const on = v.sec && frac(s * 5 - v.temps * 0.55) < rampe(s);
      anneau(s, () => 8, 4, on ? PECHE : LILAS, on ? 1 : 0.2, on ? 0.34 : 0.07, Math.PI / 4);
    }
  }

  // 2. Mon nombre, bit par bit
  const bits = v.brut.toString(2).padStart(12, '0');
  const b2 = repere(2.42, cote);
  for (let i = 0; i < 12; i++) mot(bits[i], lieu(b2, (i - 5.5) * 1.9, Math.sin(v.temps * 2 + i) * 0.25), bits[i] === '1' ? BLANC : LILAS, bits[i] === '1' ? 1 : 0.6, 2.6);

  // 3. Les 32 mesures : dispersées au loin, alignées quand on arrive
  const calme = doux((v.s - 2.35) / 0.75);
  for (let i = 0; i < 32; i++) {
    const s = 3.2 + i * 0.016;
    const a = (i / 32) * TAU;
    const h = 3.4 + (hasard(i + 40) - 0.5) * 5 * (1 - calme) + (hasard(i + 90) - 0.5) * 0.5;
    const b = repere(s, cote);
    ligne([lieu(b, Math.cos(a) * 6.5, Math.sin(a) * 6.5), lieu(b, Math.cos(a) * (6.5 + h), Math.sin(a) * (6.5 + h))], i === 31 ? BLANC : PECHE, 1, i === 31 ? 0.75 : 0.45);
  }

  // 4. La règle graduée, du sol sec au sol mouillé
  const b4 = repere(4.36, cote);
  const y4 = (p: number) => -8.5 + p * 0.17;
  ligne([lieu(b4, -7, y4(0)), lieu(b4, -7, y4(100))], LILAS, 0.9, 0.12);
  for (let p = 0; p <= 100; p += 10) {
    ligne([lieu(b4, -7, y4(p)), lieu(b4, p % 50 ? -5.9 : -4.6, y4(p))], LILAS, 0.9, 0.12);
    if (p % 50 === 0) mot(`${p} %`, lieu(b4, -9.6, y4(p)), LILAS, 0.95, 1.5);
  }
  const niveau = v.pour * doux((v.s - 3.3) / 0.75);
  ligne([lieu(b4, -7, y4(niveau)), lieu(b4, 8, y4(niveau))], PECHE, 1, 0.3);
  mot(`${Math.round(niveau)} %`, lieu(b4, 5, y4(niveau) + 1.7), BLANC, 1, 2.4);

  // 5. Le seuil et la bifurcation
  for (const [k, texte] of [[-1, v.mots.arroser], [1, v.mots.repos]] as [number, string][]) {
    const b = repere(5.62, k);
    const choisi = k === cote;
    const arche = Array.from({ length: 17 }, (_, i): V3 => {
      const a = Math.PI - (i / 16) * Math.PI;
      return lieu(b, Math.cos(a) * 7, Math.sin(a) * 7 + 1);
    });
    ligne([lieu(b, -7, -8), ...arche, lieu(b, 7, -8)], choisi ? PECHE : LILAS, choisi ? 1 : 0.35, choisi ? 0.36 : 0.16, true, choisi ? 0.1 : 0);
    mot(texte, lieu(b, 0, 10.6), choisi ? BLANC : LILAS, choisi ? 1 : 0.55, 2);
  }
  if (v.s < 5.2) {
    const b5 = repere(5.24, cote);
    ligne([lieu(b5, -10, -2.6), lieu(b5, 10, -2.6)], BLANC, 0.9, 0.14);
    mot(`${v.mots.seuil} ${v.seuil} %`, lieu(b5, 0, -4), BLANC, 0.95, 1.4);
  }

  // 6. La machine à états
  const b6 = repere(6.42, cote);
  const actif = v.sec ? 1 : 0;
  const etats = [v.mots.repos, v.mots.arrosage, v.mots.pause].map((nom, i) => {
    const a = Math.PI / 2 - (i * TAU) / 3;
    return { nom, x: Math.cos(a) * 9, y: Math.sin(a) * 8 };
  });
  etats.forEach((e, i) => {
    const g = etats[(i + 1) % 3];
    ligne([lieu(b6, e.x * 0.62 + g.x * 0.38, e.y * 0.62 + g.y * 0.38), lieu(b6, e.x * 0.38 + g.x * 0.62, e.y * 0.38 + g.y * 0.62)], LILAS, 0.6, 0.12);
    const on = i === actif;
    const rayon = 3.6 + (on ? 0.25 * Math.sin(v.temps * 4) : 0);
    ligne(Array.from({ length: 28 }, (_, j) => lieu(b6, e.x + Math.cos((j / 28) * TAU) * rayon, e.y + Math.sin((j / 28) * TAU) * rayon)), on ? PECHE : LILAS, on ? 1 : 0.5, on ? 0.28 : 0.12, true, on ? 0.28 : 0.04);
    mot(e.nom, lieu(b6, e.x, e.y), on ? BLANC : LILAS, on ? 1 : 0.7, 1.35);
  });

  // 8. La pompe
  if (v.s > 6.2) {
    const b8 = repere(8.42, cote);
    const tour = v.sec ? v.temps * 4.5 : 0.4;
    anneau(8.42, () => 9.5, 40, v.sec ? EAU : LILAS, 0.9, 0.3);
    for (let i = 0; i < 6; i++) {
      const a = tour + (i * TAU) / 6;
      ligne([lieu(b8, Math.cos(a) * 1.6, Math.sin(a) * 1.6), lieu(b8, Math.cos(a + 0.28) * 8.6, Math.sin(a + 0.28) * 8.6), lieu(b8, Math.cos(a + 0.62) * 8, Math.sin(a + 0.62) * 8)], v.sec ? PECHE : LILAS, v.sec ? 1 : 0.4, 0.2, true, v.sec ? 0.4 : 0.08);
    }
    if (v.sec)
      for (let i = 0; i < 150; i++) {
        const avance = frac(hasard(i) + v.temps * 0.35);
        const a = hasard(i + 300) * TAU + v.temps;
        const d = 1.5 + hasard(i + 600) * 7;
        point(lieu(b8, Math.cos(a) * d, Math.sin(a) * d, 46 - avance * 88), EAU, 0.9, 0.16 + hasard(i + 900) * 0.24);
      }
  }

  const bord = c.createRadialGradient(L / 2, H / 2, Math.min(L, H) * 0.42, L / 2, H / 2, Math.max(L, H) * 0.68);
  bord.addColorStop(0, 'rgba(21,15,31,0)');
  bord.addColorStop(1, 'rgba(21,15,31,0.88)');
  c.fillStyle = bord;
  c.fillRect(0, 0, L, H);
}
