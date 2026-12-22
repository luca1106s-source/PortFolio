import { useEffect, useRef } from 'react';

// Le globe de l'accueil : des points répartis sur une sphère, dessinés sur un
// <canvas>. Il tourne doucement, s'arrête quand il sort de l'écran, et reste
// fixe si le visiteur a demandé moins d'animations dans son système.

const NB_POINTS = 3400;
const INCLINAISON = 0.42;
const VITESSE = 0.045; // radians par seconde
const ANGLE_OR = Math.PI * (3 - Math.sqrt(5)); // répartit les points sans paquets

const points = Array.from({ length: NB_POINTS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / NB_POINTS;
  return { y, r: Math.sqrt(1 - y * y), a: i * ANGLE_OR };
});

// Un dégradé de 13 teintes préparées à l'avance, du plus sombre au plus clair.
const teintes = Array.from({ length: 13 }, (_, i) => {
  const l = i / 10;
  return `rgba(255, ${Math.min(255, Math.round(195 + l * 40))}, ${Math.min(255, Math.round(175 + l * 50))}, ${Math.min(1, 0.12 + l * 0.85)})`;
});

// Taille (en rayons du globe), aplatissement, angle, position de départ, vitesse.
const orbites = [
  { taille: 1.3, plat: 0.3, angle: -0.5, depart: 1.1, vitesse: 0.16 },
  { taille: 1.515, plat: 0.2, angle: 0.35, depart: 2.5, vitesse: 0.12 },
  { taille: 1.197, plat: 0.42, angle: 0.95, depart: 1.1, vitesse: -0.2 },
];

function dessiner(c: CanvasRenderingContext2D, L: number, H: number, temps: number) {
  const etroit = L < 1024; // même limite que dans global.css
  const e = Math.min(1, L / 1440);
  // Sur téléphone et tablette, le globe se loge dans le vide à droite du nom.
  const nom = 20 + 2.55 * Math.max(64, L * 0.09); // bord droit du nom, voir global.css
  const R = etroit ? Math.min((L - nom) * 0.39, 130) : 330 * Math.max(e, 0.72);
  const X = etroit ? L - R * (L < 600 ? 0.94 : 1.5) : L / 2 + 320 * e;
  const Y = etroit ? 88 + Math.max(102, R + 12) : 110 + 360 * e;

  c.clearRect(0, 0, L, H);
  const halo = c.createRadialGradient(X - R * 0.24, Y - R * 0.36, R * 0.1, X, Y, R * 1.78);
  halo.addColorStop(0, '#6a3f77');
  halo.addColorStop(0.5, '#3a2550');
  halo.addColorStop(1, 'rgba(27, 20, 38, 0)');
  c.fillStyle = halo;
  c.fillRect(0, 0, L, H);

  const cosT = Math.cos(INCLINAISON);
  const sinT = Math.sin(INCLINAISON);
  const grain = Math.max(0.5, R / 330);
  for (const p of points) {
    const a = p.a + temps * VITESSE;
    const x = p.r * Math.cos(a);
    const z0 = p.r * Math.sin(a);
    const z = p.y * sinT + z0 * cosT;
    if (z < -0.05) continue; // face cachée
    const y = p.y * cosT - z0 * sinT;
    const lumiere = Math.max(0, -x * 0.5 - y * 0.6 + z * 0.6);
    c.fillStyle = teintes[Math.min(12, Math.round(lumiere * 10))];
    c.beginPath();
    c.arc(X + x * R, Y + y * R, (1.1 + z * 1.5) * grain, 0, 7);
    c.fill();
  }

  for (const o of orbites) {
    const cos = Math.cos(o.angle);
    const sin = Math.sin(o.angle);
    const place = (u: number) => {
      const ox = o.taille * R * Math.cos(u);
      const oy = o.taille * o.plat * R * Math.sin(u);
      const x = ox * cos - oy * sin;
      const y = ox * sin + oy * cos;
      return { x, y, cache: Math.sin(u) < 0 && Math.hypot(x, y) < R };
    };
    c.strokeStyle = 'rgba(255, 210, 190, 0.5)';
    c.lineWidth = 1.2;
    c.beginPath();
    let leve = true;
    for (let i = 0; i <= 240; i++) {
      const q = place((i / 240) * Math.PI * 2);
      if (q.cache) leve = true;
      else if (leve) {
        c.moveTo(X + q.x, Y + q.y);
        leve = false;
      } else c.lineTo(X + q.x, Y + q.y);
    }
    c.stroke();
    const s = place(o.depart + temps * o.vitesse);
    if (!s.cache) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(X + s.x, Y + s.y, 7 * grain, 0, 7);
      c.fill();
    }
  }
}

export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const toile = ref.current;
    const c = toile?.getContext('2d');
    if (!toile || !c) return;

    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let image = 0;
    let temps = 0;
    let avant = 0;

    const rendre = () => dessiner(c, toile.clientWidth, toile.clientHeight, temps);
    const boucle = (t: number) => {
      // Au plus 0,1 s par image : pas de saut quand on revient sur l'onglet.
      if (avant) temps += Math.min(0.1, (t - avant) / 1000);
      avant = t;
      rendre();
      image = requestAnimationFrame(boucle);
    };
    const relancer = () => {
      cancelAnimationFrame(image);
      avant = 0;
      if (visible && !calme.matches) image = requestAnimationFrame(boucle);
    };
    const ajuster = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      toile.width = Math.round(toile.clientWidth * d);
      toile.height = Math.round(toile.clientHeight * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      rendre();
    };

    const taille = new ResizeObserver(ajuster);
    const ecran = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      relancer();
    });
    ajuster();
    taille.observe(toile);
    ecran.observe(toile);
    calme.addEventListener('change', relancer);
    return () => {
      cancelAnimationFrame(image);
      taille.disconnect();
      ecran.disconnect();
      calme.removeEventListener('change', relancer);
    };
  }, []);

  return <canvas ref={ref} className="globe" aria-hidden="true" />;
}
