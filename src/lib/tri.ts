// La trieuse de la page BudgetSheets. Tout est inventé pour la démonstration :
// les dépenses, les montants et les mots-clés. Rien ne vient du vrai projet.
import type { Langue } from '../projets/types';

export const NB_BOCAUX = 6;
export const A_CLASSER = 5;

export interface Operation {
  libelle: string;
  montant: number;
}

const REGLES: Record<Langue, string[][]> = {
  fr: [
    ['supermarche', 'boulangerie', 'courses', 'marche', 'epicerie', 'pain', 'fromage', 'primeur', 'pizza', 'resto', 'restaurant', 'cafe', 'kebab', 'sushi', 'burger'],
    ['loyer', 'electricite', 'assurance', 'eau', 'gaz', 'meuble', 'appartement', 'studio'],
    ['essence', 'train', 'metro', 'bus', 'peage', 'parking', 'garage', 'velo', 'avion', 'taxi'],
    ['cinema', 'concert', 'livre', 'jeu', 'jeux', 'sport', 'bowling', 'musee', 'vacances', 'cadeau', 'bar'],
    ['abonnement', 'abo', 'telephone', 'internet', 'musique', 'streaming', 'forfait'],
  ],
  en: [
    ['supermarket', 'bakery', 'groceries', 'market', 'bread', 'cheese', 'pizza', 'restaurant', 'coffee', 'sushi', 'burger', 'food'],
    ['rent', 'electricity', 'insurance', 'water', 'gas', 'furniture', 'flat', 'apartment'],
    ['fuel', 'train', 'metro', 'bus', 'toll', 'parking', 'garage', 'bike', 'plane', 'taxi'],
    ['cinema', 'concert', 'book', 'game', 'games', 'sport', 'bowling', 'museum', 'holiday', 'gift', 'bar'],
    ['subscription', 'phone', 'internet', 'music', 'streaming', 'plan'],
  ],
};

export const BOCAUX: Record<Langue, string[]> = {
  fr: ['Courses', 'Logement', 'Transports', 'Loisirs', 'Abonnements', 'À classer'],
  en: ['Food', 'Housing', 'Transport', 'Leisure', 'Subscriptions', 'To sort'],
};

const MOIS: Record<Langue, [string, number][]> = {
  fr: [
    ['LOYER STUDIO', 420], ['SUPERMARCHE DU COIN', 38.4], ['ABO MUSIQUE', 9.9], ['STATION ESSENCE', 52.1], ['BOULANGERIE', 4.2],
    ['CINEMA LUMIERE', 11.5], ['FORFAIT TELEPHONE', 14.9], ['SUPERMARCHE DU COIN', 61.7], ['ZZ PAIEMENT 0417', 23], ['BILLET TRAIN', 34],
    ['ASSURANCE LOGEMENT', 12.8], ['MARCHE DU SAMEDI', 27.3], ['SALLE DE CONCERT', 32], ['PARKING CENTRE', 6.4], ['ELECTRICITE', 45.6], ['PIZZA DU VENDREDI', 13.5],
  ],
  en: [
    ['STUDIO RENT', 420], ['CORNER SUPERMARKET', 38.4], ['MUSIC STREAMING', 9.9], ['FUEL STATION', 52.1], ['BAKERY', 4.2],
    ['CINEMA LUMIERE', 11.5], ['PHONE PLAN', 14.9], ['CORNER SUPERMARKET', 61.7], ['ZZ PAYMENT 0417', 23], ['TRAIN TICKET', 34],
    ['HOME INSURANCE', 12.8], ['SATURDAY MARKET', 27.3], ['CONCERT HALL', 32], ['CITY PARKING', 6.4], ['ELECTRICITY', 45.6], ['FRIDAY PIZZA', 13.5],
  ],
};
export const PAR_MOIS = MOIS.fr.length;

export function operation(i: number, langue: Langue): Operation {
  const [libelle, montant] = MOIS[langue][i % PAR_MOIS];
  return { libelle, montant };
}

/** Une lettre donne une lettre : les positions restent justes pour surligner le mot. */
const simplifier = (t: string) => [...t].map((c) => c.normalize('NFD')[0].toLowerCase()).join('');

/** Cherche le premier mot connu. `mot` donne sa place dans le texte. */
export function classer(texte: string, langue: Langue): { bocal: number; mot: [number, number] | null } {
  for (const m of simplifier(texte).matchAll(/[a-z]+/g)) {
    const nu = m[0].replace(/s$/, '');
    const bocal = REGLES[langue].findIndex((mots) => mots.includes(m[0]) || mots.includes(nu));
    if (bocal >= 0) return { bocal, mot: [m.index, m.index + m[0].length] };
  }
  return { bocal: A_CLASSER, mot: null };
}

export const euros = (v: number, langue: Langue) =>
  langue === 'fr' ? `${v.toFixed(2).replace('.', ',')} €` : `€${v.toFixed(2)}`;

// --- Les pièces : une petite physique de ronds qui s'empilent ---

export interface Piece {
  x: number;
  y: number;
  ax: number; // position au pas d'avant
  ay: number;
  r: number;
}
export interface Bocal {
  x: number;
  y: number;
  l: number;
  h: number;
}

export function lacher(b: Bocal, combien: number): Piece[] {
  const r = b.l * 0.092;
  return Array.from({ length: combien }, (_, i) => {
    const x = b.x + b.l / 2 + (Math.random() - 0.5) * b.l * 0.42;
    const y = b.y - r - i * r * 1.5;
    return { x, y, ax: x - (Math.random() - 0.5) * 1.6, ay: y, r: r * (0.92 + Math.random() * 0.16) };
  });
}

/** Un pas de calcul (1/120 s). Quand le fond est ouvert, les pièces tombent et disparaissent. */
export function bouger(pieces: Piece[], b: Bocal, ouvert: boolean): Piece[] {
  const g = b.h * 0.00075;
  for (const p of pieces) {
    const vx = (p.x - p.ax) * 0.985;
    const vy = Math.min(p.r * 0.8, (p.y - p.ay) * 0.995 + g);
    p.ax = p.x;
    p.ay = p.y;
    p.x += vx;
    p.y += vy;
  }
  const bas = b.y + b.h;
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      for (let j = i + 1; j < pieces.length; j++) {
        const q = pieces[j];
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const m = p.r + q.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const c = (m - d) / d / 2;
        p.x -= dx * c;
        p.y -= dy * c;
        q.x += dx * c;
        q.y += dy * c;
      }
      p.x = Math.min(b.x + b.l - p.r, Math.max(b.x + p.r, p.x));
      if (!ouvert && p.y > bas - p.r) {
        p.y = bas - p.r;
        p.ax += (p.x - p.ax) * 0.3; // frottement sur le fond
      }
    }
  }
  return ouvert ? pieces.filter((p) => p.y < bas + b.h) : pieces;
}

/** Combien de pièces pour un montant : assez pour voir la différence, sans déborder. */
export const nbPieces = (montant: number) => Math.max(1, Math.min(30, Math.round(montant / 4)));
