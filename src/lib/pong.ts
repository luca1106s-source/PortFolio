// Le Pong jouable de la page Labo : une version web refaite d'après le jeu en C.
// Unités : un terrain de 1000 x 592, quelle que soit la taille à l'écran.

export const L = 1000;
export const H = 592;
const HAUT = 20;
const BAS = H - 14;
export const RAQUETTE = { l: 13, h: 92, marge: 8 };
export const R = 24; // demi-côté de la balle
export const GAGNE = 5;

export type Vitesse = 'lente' | 'normale' | 'rapide';
const VITESSES: Record<Vitesse, number> = { lente: 380, normale: 520, rapide: 700 };

export type Evenement = 'mur' | 'raquette' | 'point' | 'service';

export interface Partie {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gauche: number; // hauteur du centre de chaque raquette
  droite: number;
  points: [number, number];
  attente: number; // secondes avant que la balle parte
  eclat: { x: number; y: number; age: number } | null;
}

export function nouvellePartie(): Partie {
  return { x: L / 2, y: H / 2, vx: 0, vy: 0, gauche: H / 2, droite: H / 2, points: [0, 0], attente: 0.9, eclat: null };
}

const borner = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const bornerRaquette = (y: number) => borner(y, HAUT + RAQUETTE.h / 2 + 4, BAS - RAQUETTE.h / 2 - 4);

function servir(p: Partie, vitesse: Vitesse) {
  const v = VITESSES[vitesse];
  const sens = (p.points[0] + p.points[1]) % 2 ? 1 : -1;
  p.vy = v * (Math.random() * 0.7 - 0.35);
  p.vx = sens * Math.sqrt(v * v - p.vy * p.vy);
}

/** Avance le jeu de dt secondes et renvoie ce qui vient de se passer. */
export function avancer(p: Partie, dt: number, vitesse: Vitesse, ordinateur: boolean): Evenement | null {
  if (p.eclat && (p.eclat.age += dt) > 0.4) p.eclat = null;
  if (ordinateur) {
    // L'ordinateur suit la balle, mais moins vite qu'elle : on peut le battre.
    const cible = p.vx > 0 ? p.y : H / 2;
    const pas = VITESSES[vitesse] * 0.62 * dt;
    p.droite = bornerRaquette(p.droite + borner(cible - p.droite, -pas, pas));
  }
  if (p.attente > 0) {
    p.attente -= dt;
    if (p.attente > 0) return null;
    servir(p, vitesse);
    return 'service';
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if ((p.y - R < HAUT && p.vy < 0) || (p.y + R > BAS && p.vy > 0)) {
    p.vy = -p.vy;
    p.y = borner(p.y, HAUT + R, BAS - R);
    p.eclat = { x: p.x, y: p.vy > 0 ? HAUT : BAS, age: 0 };
    return 'mur';
  }

  const versGauche = p.vx < 0;
  const face = versGauche ? RAQUETTE.marge + RAQUETTE.l : L - RAQUETTE.marge - RAQUETTE.l;
  const centre = versGauche ? p.gauche : p.droite;
  const atteinte = versGauche ? p.x - R <= face && p.x > face : p.x + R >= face && p.x < face;
  if (atteinte && Math.abs(p.y - centre) < RAQUETTE.h / 2 + R * 0.8) {
    // Plus on touche loin du centre, plus la balle repart en biais.
    const v = Math.min(1150, Math.hypot(p.vx, p.vy) * 1.05);
    const angle = borner((p.y - centre) / (RAQUETTE.h / 2 + R), -1, 1) * 0.95;
    p.vx = (versGauche ? 1 : -1) * v * Math.cos(angle);
    p.vy = v * Math.sin(angle);
    p.x = versGauche ? face + R : face - R;
    p.eclat = { x: face, y: p.y, age: 0 };
    return 'raquette';
  }
  if (p.x < -R || p.x > L + R) {
    p.points[p.x < 0 ? 1 : 0]++;
    Object.assign(p, { x: L / 2, y: H / 2, vx: 0, vy: 0, attente: 0.9 });
    return 'point';
  }
  return null;
}

/** Les points où la balle va passer avant d'atteindre une raquette. */
function trajet(p: Partie): [number, number][] {
  const pts: [number, number][] = [[p.x, p.y]];
  let { x, y, vx, vy } = p;
  const fin = vx > 0 ? L - RAQUETTE.marge - RAQUETTE.l - R : RAQUETTE.marge + RAQUETTE.l + R;
  for (let i = 0; i < 6 && vx; i++) {
    const tx = (fin - x) / vx;
    const ty = vy > 0 ? (BAS - R - y) / vy : vy < 0 ? (HAUT + R - y) / vy : Infinity;
    const t = Math.max(0, Math.min(tx, ty));
    x += vx * t;
    y += vy * t;
    pts.push([x, y]);
    if (tx <= ty) break;
    vy = -vy;
  }
  return pts;
}

const CYAN = '#00e5ff';
const ROSE = '#ff2bb5';

export function dessiner(c: CanvasRenderingContext2D, p: Partie, capot: boolean, trace: [number, number][]) {
  // Le décor : du cyan à gauche au rose à droite, comme dans le jeu d'origine
  const fond = c.createLinearGradient(0, 0, L, 0);
  fond.addColorStop(0, '#00455c');
  fond.addColorStop(0.09, '#00202f');
  fond.addColorStop(0.3, '#000c22');
  fond.addColorStop(0.62, '#02081f');
  fond.addColorStop(0.88, '#1c042c');
  fond.addColorStop(1, '#4b0046');
  c.fillStyle = fond;
  c.fillRect(0, 0, L, H);
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(0,190,230,0.09)';
  c.beginPath();
  for (let x = 16; x < L; x += 32) c.moveTo(x, 0), c.lineTo(x, H);
  for (let y = HAUT + 32; y < BAS; y += 32) c.moveTo(0, y), c.lineTo(L, y);
  c.stroke();
  c.strokeStyle = 'rgba(0,200,240,0.24)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(L / 2, H / 2, 92, 0, 7);
  c.stroke();
  c.setLineDash([9, 10]);
  c.beginPath();
  c.moveTo(L / 2, HAUT);
  c.lineTo(L / 2, BAS);
  c.stroke();
  c.setLineDash([]);

  c.fillStyle = 'rgba(214,246,255,0.3)';
  c.font = '600 88px "DM Sans", system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(String(p.points[0]), L * 0.32, 100);
  c.fillText(String(p.points[1]), L * 0.68, 100);

  c.shadowBlur = 18;
  c.shadowColor = CYAN;
  c.fillStyle = CYAN;
  c.fillRect(20, HAUT - 3, L - 40, 3);
  c.fillRect(20, BAS, L - 40, 3);

  // La traînée
  c.shadowBlur = 0;
  trace.forEach(([x, y], i) => {
    c.globalAlpha = (i / trace.length) * 0.16;
    c.fillStyle = '#9defff';
    c.beginPath();
    c.arc(x, y, R * (0.35 + (0.6 * i) / trace.length), 0, 7);
    c.fill();
  });
  c.globalAlpha = 1;

  const raquette = (x: number, y: number, couleur: string, sombre: string) => {
    const g = c.createLinearGradient(x, 0, x + RAQUETTE.l, 0);
    g.addColorStop(0, sombre);
    g.addColorStop(0.5, couleur);
    g.addColorStop(1, sombre);
    c.shadowBlur = 20;
    c.shadowColor = couleur;
    c.fillStyle = g;
    c.strokeStyle = couleur;
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x, y - RAQUETTE.h / 2, RAQUETTE.l, RAQUETTE.h, 3);
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
  };
  raquette(RAQUETTE.marge, p.gauche, ROSE, '#5c0040');
  raquette(L - RAQUETTE.marge - RAQUETTE.l, p.droite, '#1fe0d0', '#00403f');

  if (p.eclat) {
    const k = p.eclat.age / 0.4;
    c.strokeStyle = `rgba(190,245,255,${1 - k})`;
    c.lineWidth = 3 * (1 - k) + 0.5;
    c.beginPath();
    c.arc(p.eclat.x, p.eclat.y, 10 + 46 * k, 0, 7);
    c.stroke();
  }

  const b = c.createRadialGradient(p.x - 7, p.y - 9, 2, p.x, p.y, R);
  b.addColorStop(0, '#ffffff');
  b.addColorStop(0.75, '#dfeaf8');
  b.addColorStop(1, '#8feef5');
  c.shadowBlur = 22;
  c.shadowColor = '#7df0ff';
  c.fillStyle = b;
  c.beginPath();
  c.arc(p.x, p.y, R, 0, 7);
  c.fill();
  c.shadowBlur = 0;
  if (!capot) return;

  // Sous le capot : ce que le jeu calcule
  const jaune = '#ffe08a';
  c.strokeStyle = jaune;
  c.lineWidth = 2;
  c.strokeRect(p.x - R, p.y - R, 2 * R, 2 * R);
  c.strokeRect(RAQUETTE.marge - 3, p.gauche - RAQUETTE.h / 2 - 3, RAQUETTE.l + 6, RAQUETTE.h + 6);
  c.strokeRect(L - RAQUETTE.marge - RAQUETTE.l - 3, p.droite - RAQUETTE.h / 2 - 3, RAQUETTE.l + 6, RAQUETTE.h + 6);
  if (!p.vx) return;
  const pts = trajet(p);
  c.setLineDash([4, 9]);
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  c.setLineDash([]);
  const [fx, fy] = pts[pts.length - 1];
  c.beginPath();
  c.arc(fx, fy, 6, 0, 7);
  c.stroke();

  const fleche = (dx: number, dy: number, couleur: string, nom: string) => {
    const n = Math.hypot(dx, dy);
    if (n < 6) return;
    const x = p.x + dx;
    const y = p.y + dy;
    const a = Math.atan2(dy, dx);
    c.strokeStyle = c.fillStyle = couleur;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(x, y);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 12 * Math.cos(a), y + 12 * Math.sin(a));
    c.lineTo(x + 9 * Math.cos(a + 2.2), y + 9 * Math.sin(a + 2.2));
    c.lineTo(x + 9 * Math.cos(a - 2.2), y + 9 * Math.sin(a - 2.2));
    c.fill();
    c.font = '600 24px "DM Sans", system-ui, sans-serif';
    c.fillText(nom, x + (dy ? 26 : 0), y - (dy ? 0 : 24));
  };
  fleche(p.vx * 0.17, 0, '#ff8ad4', 'vx');
  fleche(0, p.vy * 0.17, '#8fe9ff', 'vy');
}
