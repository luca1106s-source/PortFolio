import type { Projet } from './types';

const projet: Projet = {
  slug: 'groundlink',
  nom: { fr: 'GroundLink', en: 'GroundLink' },
  etat: 'en-ligne',
  cadre: 'perso',
  technos: ['React', 'TypeScript', 'Three.js', 'Python', 'FastAPI', 'PostgreSQL'],
  illustration: 'orbite',
  lien: 'https://groundlink1.vercel.app',
  fr: {
    resume: 'Le suivi de satellites en temps réel, sur un globe en 3D.',
    but: [
      "GroundLink affiche la position des satellites en temps réel sur un globe en 3D et prédit leurs prochains passages.",
    ],
    lien: 'Ouvrir GroundLink',
    noteLien: "Pas besoin de compte : choisissez « Continue as guest ».",
  },
  en: {
    resume: 'Real-time satellite tracking on a 3D globe.',
    but: ['GroundLink shows satellite positions in real time on a 3D globe and predicts their upcoming passes.'],
    lien: 'Open GroundLink',
    noteLien: 'No account needed: choose “Continue as guest”.',
  },
  aCompleter: [
    'Ce que tu as fait et ce que tu sais expliquer.',
    'Une difficulté rencontrée et sa solution.',
    'Une capture du globe.',
  ],
};

export default projet;
