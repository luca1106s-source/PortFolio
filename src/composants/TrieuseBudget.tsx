import { useEffect, useRef } from 'react';
import { BOCAUX, NB_BOCAUX, PAR_MOIS, bouger, classer, euros, lacher, nbPieces, operation } from '../lib/tri';
import type { Bocal, Operation, Piece } from '../lib/tri';
import type { Langue } from '../projets/types';

const COULEURS = ['#ffc3a6', '#b9a4ff', '#8fc7ff', '#ffe08a', '#9fe3bd', '#a99bb8'];
// Le parcours d'un ticket, en secondes
const ENTREE = 0.7;
const LECTURE = 0.85;
const VERDICT = 0.45;
const VOL = 0.55;
const TOTAL = ENTREE + LECTURE + VERDICT + VOL;

const textes = {
  fr: {
    titre: 'La trieuse',
    intro:
      'Chaque jour, le programme lit les nouvelles opérations et les range sans moi. Cette page en montre une version simplifiée, avec des bocaux : la trieuse cherche un mot connu, choisit la catégorie, et la dépense tombe en pièces.',
    note: 'Dépenses, montants et mots-clés inventés pour cette page.',
    mois: 'Mois',
    jour: 'jour',
    clos: 'Fin du mois, on vide les bocaux',
  },
  en: {
    titre: 'The sorting machine',
    intro:
      'Every day, the program reads the new transactions and files them without me. This page shows a simplified version with jars: the machine looks for a word it knows, picks the category, and the expense drops in as coins.',
    note: 'Expenses, amounts and keywords made up for this page.',
    mois: 'Month',
    jour: 'day',
    clos: 'End of the month, emptying the jars',
  },
};

const doux = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};

interface Scene {
  L: number;
  H: number;
  bocaux: Bocal[];
}

function disposer(L: number, H: number): Scene {
  const colonnes = L < 620 ? 3 : 6;
  const rangs = NB_BOCAUX / colonnes;
  const haut = L < 620 ? 150 : 190;
  const pas = L / colonnes;
  const rang = (H - haut) / rangs;
  const l = Math.min(pas * 0.74, 150);
  return {
    L,
    H,
    bocaux: Array.from({ length: NB_BOCAUX }, (_, i) => ({
      x: pas * ((i % colonnes) + 0.5) - l / 2,
      y: haut + rang * Math.floor(i / colonnes) + 26,
      l,
      h: rang - 90,
    })),
  };
}

export default function TrieuseBudget({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = toile.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    let sc = disposer(960, 520);
    let pieces: Piece[][] = Array.from({ length: NB_BOCAUX }, () => []);
    let totaux = new Array<number>(NB_BOCAUX).fill(0);
    let numero = 0;
    let mois = 1;
    let courante: Operation | null = null;
    let t0 = 0;
    let vidange = 0;
    let image = 0;
    let avant = 0;
    let reste = 0;

    const ouvert = () => vidange > 0 && vidange < 2;

    const ranger = (o: Operation) => {
      const { bocal } = classer(o.libelle, langue);
      totaux[bocal] += o.montant;
      // Un bocal plein ne déborde pas : les pièces en trop sont fondues dans le total.
      if (pieces[bocal].length < 40) pieces[bocal].push(...lacher(sc.bocaux[bocal], nbPieces(o.montant)));
    };
    const simuler = (n: number) => {
      for (let k = 0; k < n; k++) pieces = pieces.map((p, i) => bouger(p, sc.bocaux[i], ouvert()));
    };
    /** Remet les pièces dans des bocaux qui ont changé de taille. */
    const reposer = () => {
      const nombres = pieces.map((p) => p.length);
      pieces = nombres.map((n, i) => lacher(sc.bocaux[i], n));
      simuler(500);
    };

    const ticket = (o: Operation, x: number, y: number, e: number, alpha: number, lecture: number) => {
      const l = Math.min(264, sc.L * 0.7) * e;
      const h = 62 * e;
      c.save();
      c.globalAlpha = alpha;
      c.translate(x - l / 2, y - h / 2);
      c.fillStyle = '#f3edf8';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(l, 0);
      c.lineTo(l, h);
      const dents = 14;
      for (let i = 0; i < dents; i++) {
        c.lineTo(l - ((i + 0.5) * l) / dents, h + 6 * e);
        c.lineTo(l - ((i + 1) * l) / dents, h);
      }
      c.closePath();
      c.fill();
      const { bocal, mot } = classer(o.libelle, langue);
      let corps = 16 * e;
      c.font = `600 ${corps}px ui-monospace, Menlo, monospace`;
      const trop = c.measureText(o.libelle).width / (l - 28 * e);
      if (trop > 1) c.font = `600 ${(corps /= trop)}px ui-monospace, Menlo, monospace`;
      if (mot && lecture > 0) {
        const debut = c.measureText(o.libelle.slice(0, mot[0])).width;
        const large = c.measureText(o.libelle.slice(mot[0], mot[1])).width;
        c.fillStyle = COULEURS[bocal];
        c.fillRect(14 * e + debut - 3, h * 0.33 - corps * 0.72, (large + 6) * Math.min(1, lecture * 1.6), corps * 1.44);
      }
      c.fillStyle = '#1b1426';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(o.libelle, 14 * e, h * 0.33);
      c.textAlign = 'right';
      c.font = `500 ${15 * e}px ui-monospace, Menlo, monospace`;
      c.fillText(`- ${euros(o.montant, langue)}`, l - 14 * e, h * 0.73);
      c.restore();
    };

    const dessiner = (h: number) => {
      const { L, H, bocaux } = sc;
      const cx = L / 2;
      const cy = L < 620 ? 74 : 84;
      c.clearRect(0, 0, L, H);

      bocaux.forEach((b, i) => {
        for (const p of pieces[i]) {
          c.fillStyle = COULEURS[i];
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, 7);
          c.fill();
          c.strokeStyle = 'rgba(27,20,38,0.38)';
          c.lineWidth = Math.max(1, p.r * 0.16);
          c.beginPath();
          c.arc(p.x, p.y, p.r * 0.66, 0, 7);
          c.stroke();
        }
        const m = 5;
        c.strokeStyle = '#8d7aa6';
        c.lineWidth = 3;
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(b.x - m - 5, b.y - 6);
        c.lineTo(b.x - m, b.y + 6);
        c.lineTo(b.x - m, b.y + b.h - 10);
        c.quadraticCurveTo(b.x - m, b.y + b.h + m, b.x + 12, b.y + b.h + m);
        if (ouvert()) c.moveTo(b.x + b.l - 12, b.y + b.h + m);
        else c.lineTo(b.x + b.l - 12, b.y + b.h + m);
        c.quadraticCurveTo(b.x + b.l + m, b.y + b.h + m, b.x + b.l + m, b.y + b.h - 10);
        c.lineTo(b.x + b.l + m, b.y + 6);
        c.lineTo(b.x + b.l + m + 5, b.y - 6);
        c.stroke();
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        c.fillStyle = COULEURS[i];
        c.font = '600 16px "DM Sans", system-ui, sans-serif';
        c.fillText(BOCAUX[langue][i], b.x + b.l / 2, b.y + b.h + 30);
        c.fillStyle = '#f3edf8';
        c.font = '500 16px "DM Sans", system-ui, sans-serif';
        c.fillText(langue === 'fr' ? `${Math.round(totaux[i])} €` : `€${Math.round(totaux[i])}`, b.x + b.l / 2, b.y + b.h + 52);
      });

      // La date
      const jour = Math.min(30, 1 + Math.floor(((numero % PAR_MOIS) * 30) / PAR_MOIS));
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillStyle = '#c3b6d2';
      c.font = '500 16px "DM Sans", system-ui, sans-serif';
      if (vidange > 0) {
        c.textAlign = 'center';
        c.fillText(t.clos, cx, cy + 6);
      } else c.fillText(`${t.mois} ${mois}, ${t.jour} ${jour}`, 4, 20);

      // Le lecteur
      const lg = Math.min(300, L * 0.8);
      const a = h - t0;
      if (vidange <= 0) {
        c.strokeStyle = '#66557d';
        c.lineWidth = 3;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(cx + s * (lg / 2 - 22), cy - 46);
          c.lineTo(cx + (s * lg) / 2, cy - 46);
          c.lineTo(cx + (s * lg) / 2, cy + 50);
          c.lineTo(cx + s * (lg / 2 - 22), cy + 50);
          c.stroke();
        }
      }
      if (!courante) return;
      const { bocal } = classer(courante.libelle, langue);
      if (a < ENTREE) {
        const k = 1 - Math.pow(1 - a / ENTREE, 3);
        ticket(courante, -160 + (cx + 160) * k, cy, 1, 1, 0);
      } else if (a < ENTREE + LECTURE + VERDICT) {
        const k = (a - ENTREE) / LECTURE;
        ticket(courante, cx, cy, 1, 1, Math.max(0, k * 2 - 0.9));
        if (k < 1) {
          const x = cx - lg / 2 + lg * (k < 0.5 ? doux(k * 2) : doux(2 - k * 2));
          const g = c.createLinearGradient(x - 26, 0, x + 26, 0);
          g.addColorStop(0, 'rgba(185,164,255,0)');
          g.addColorStop(0.5, 'rgba(185,164,255,0.75)');
          g.addColorStop(1, 'rgba(185,164,255,0)');
          c.fillStyle = g;
          c.fillRect(x - 26, cy - 44, 52, 92);
        }
      } else {
        const k = doux((a - ENTREE - LECTURE - VERDICT) / VOL);
        const b = bocaux[bocal];
        ticket(courante, cx + (b.x + b.l / 2 - cx) * k, cy + (b.y - 34 - cy) * k * k, 1 - 0.72 * k, 1 - 0.5 * k, 1);
      }
      if (a > ENTREE + LECTURE * 0.75) {
        // Un trait relie le lecteur au bon bocal
        const k = doux((a - ENTREE - LECTURE * 0.75) / 0.4);
        const b = bocaux[bocal];
        const x = b.x + b.l / 2;
        c.strokeStyle = COULEURS[bocal];
        c.globalAlpha = 0.8 * k * (1 - doux((a - TOTAL + 0.25) / 0.25));
        c.lineWidth = 2.5;
        c.setLineDash([2, 9]);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx, cy + 56);
        c.bezierCurveTo(cx, cy + 92, x, b.y - 74, x, b.y - 16);
        c.stroke();
        c.setLineDash([]);
        c.lineCap = 'butt';
        c.globalAlpha = 1;
      }
    };

    const boucle = (ms: number) => {
      const h = ms / 1000;
      const dt = avant ? Math.min(0.05, h - avant) : 0;
      if (avant && h - avant > 0.05) t0 += h - avant - dt; // onglet resté en arrière-plan
      avant = h;
      if (vidange > 0) {
        vidange -= dt;
        if (vidange <= 0) {
          pieces = pieces.map(() => []);
          totaux = totaux.map(() => 0);
          mois++;
        }
      } else if (!courante) {
        courante = operation(numero++, langue);
        t0 = h;
      } else if (h - t0 > TOTAL) {
        ranger(courante);
        courante = null;
        if (numero > 0 && numero % PAR_MOIS === 0) {
          vidange = 3; // une seconde pour laisser tomber les dernières pièces, puis on ouvre
        }
      }
      reste += dt;
      while (reste > 1 / 120) {
        pieces = pieces.map((p, i) => bouger(p, sc.bocaux[i], ouvert()));
        reste -= 1 / 120;
      }
      dessiner(h);
      image = requestAnimationFrame(boucle);
    };

    // Quelques dépenses déjà rangées : les bocaux ne sont jamais vides à l'arrivée.
    const amorcer = () => {
      for (; numero < 6; numero++) ranger(operation(numero, langue));
      simuler(700);
    };
    let pret = false;
    const taille = new ResizeObserver(() => {
      const L = el.clientWidth;
      const H = el.clientHeight;
      if (pret && L === sc.L && H === sc.H) return;
      const d = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(L * d);
      el.height = Math.round(H * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      sc = disposer(L, H);
      if (pret) reposer();
      else amorcer();
      pret = true;
      dessiner(avant);
    });
    const ecran = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(image);
      if (avant && courante) t0 -= avant; // garde l'âge du ticket pendant la pause
      if (e.isIntersecting && !calme.matches) {
        const reprise = performance.now() / 1000;
        if (avant && courante) t0 += reprise;
        avant = 0;
        image = requestAnimationFrame(boucle);
      } else {
        courante = null;
        avant = 0;
      }
    });
    taille.observe(el);
    ecran.observe(el);
    return () => {
      cancelAnimationFrame(image);
      taille.disconnect();
      ecran.disconnect();
    };
  }, [langue, t]);

  return (
    <section className="cadre trieuse" aria-labelledby="trieuse-titre">
      <h2 id="trieuse-titre">{t.titre}</h2>
      <p>{t.intro}</p>
      <div className="trieuse-boite">
        <canvas ref={toile} aria-hidden="true" />
      </div>
      <p className="demo-source">{t.note}</p>
    </section>
  );
}
