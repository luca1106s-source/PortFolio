export type Langue = 'fr' | 'en';

// Dessin affiché tant que le projet n’a pas de photo.
export type Illustration = 'robot' | 'serre' | 'orbite' | 'budget' | 'tourelle' | 'pong';

export interface Difficulte {
  titre: string;
  probleme: string;
  solution: string;
  etapes?: string[];
  resultat?: string;
}

export interface Photo {
  /** Fichier déposé dans public/photos/. */
  src: string;
  largeur: number;
  hauteur: number;
  legende: Record<Langue, string>;
}

export interface Textes {
  /** Une phrase, affichée sur la carte du projet. */
  resume: string;
  /** Le but du projet : un élément par paragraphe. */
  but: string[];
  /** Ce que Lucas a fait. */
  role?: string[];
  /** Ce que les autres ont fait. */
  equipe?: string;
  difficultes?: Difficulte[];
  schema?: { titre: string; entrees: string[]; coeur: string[]; sorties: string[] };
  /** Texte du bouton vers le projet en ligne ou le code. */
  lien?: string;
  noteLien?: string;
  /** Ce qui marche déjà et ce qu'il reste à faire. */
  avancement?: { titre: string; fait: string[]; reste: string[] };
}

export interface Projet {
  /** Fin de l’adresse de la page : /projets/<slug> */
  slug: string;
  nom: Record<Langue, string>;
  etat?: 'en-cours' | 'en-ligne';
  cadre?: 'perso' | 'ecole';
  technos: string[];
  illustration: Illustration;
  /** Photo déposée dans public/photos/, par exemple '/photos/serre.jpg'. Elle remplace le dessin. */
  photo?: string;
  /** Photos et captures montrées dans la page du projet. */
  photos?: Photo[];
  photosTitre?: Record<Langue, string>;
  lien?: string;
  /** Plusieurs boutons au lieu d'un seul. Le premier est mis en avant. */
  liens?: { url: string; texte: Record<Langue, string> }[];
  fr: Textes;
  en: Textes;
  /** Pense-bête : visible seulement sur ton Mac (npm run dev), jamais en ligne. */
  aCompleter?: string[];
}
