import type { Projet } from './types';

const projet: Projet = {
  slug: 'groundlink',
  nom: { fr: 'GroundLink', en: 'GroundLink' },
  etat: 'en-ligne',
  cadre: 'perso',
  technos: ['React', 'TypeScript', 'Three.js', 'Python', 'FastAPI', 'PostgreSQL'],
  illustration: 'orbite',
  photo: '/photos/groundlink-nuee.webp',
  lien: 'https://groundlink1.vercel.app',
  photosTitre: { fr: 'Ce qu’on peut y faire', en: 'What you can do with it' },
  photos: [
    {
      src: '/photos/groundlink-bord.webp',
      largeur: 1568,
      hauteur: 769,
      legende: {
        fr: 'Monter à bord de la Station spatiale : la Terre défile dessous, avec le nom de l’endroit survolé.',
        en: 'Climb aboard the Space Station: the Earth rolls by below, with the name of the place you are flying over.',
      },
    },
    {
      src: '/photos/groundlink-iss.webp',
      largeur: 812,
      hauteur: 590,
      legende: {
        fr: 'S’approcher d’un satellite : son orbite, son altitude, sa vitesse et ses fréquences radio.',
        en: 'Get close to a satellite: its orbit, altitude, speed and radio frequencies.',
      },
    },
    {
      src: '/photos/groundlink-soir.webp',
      largeur: 824,
      hauteur: 895,
      legende: {
        fr: 'Savoir quoi regarder ce soir : l’heure, la direction et les nuages annoncés.',
        en: 'Know what to look for tonight: the time, the direction and the expected clouds.',
      },
    },
  ],
  fr: {
    resume: 'Le suivi de satellites en temps réel, sur un globe en 3D.',
    but: [
      'GroundLink montre plus de 1 400 satellites en temps réel autour d’un globe en 3D, et annonce leurs prochains passages au-dessus de chez vous.',
      'Sur téléphone, une vue de terrain aide à viser le satellite dans le ciel pendant son passage, avec la boussole et la caméra.',
    ],
    lien: 'Ouvrir GroundLink',
    noteLien: 'Pas besoin de compte : choisissez « Continue as guest ».',
    difficultes: [
      {
        titre: 'Un globe qui ne doit pas attendre le serveur',
        probleme: 'Dans la première version, le serveur calculait les positions et les envoyait au site chaque seconde. Mais son hébergement est gratuit : il s’endort quand personne ne l’utilise.',
        solution: 'Le calcul est passé dans le navigateur du visiteur. Le serveur ne fournit plus que les orbites, et la dernière liste reçue est gardée sur l’appareil.',
        resultat: 'Le globe bouge en continu, même quand le serveur dort. Les gros calculs tournent à part (dans des « workers ») pour que l’affichage reste fluide.',
      },
    ],
  },
  en: {
    resume: 'Real-time satellite tracking on a 3D globe.',
    but: [
      'GroundLink shows more than 1,400 satellites in real time around a 3D globe, and announces when they will next pass over your home.',
      'On a phone, a field view helps you aim at the satellite in the sky during its pass, using the compass and the camera.',
    ],
    lien: 'Open GroundLink',
    noteLien: 'No account needed: choose “Continue as guest”.',
    difficultes: [
      {
        titre: 'A globe that must not wait for the server',
        probleme: 'In the first version, the server worked out the positions and sent them to the site every second. But its hosting is free: it falls asleep when nobody is using it.',
        solution: 'The maths moved into the visitor’s browser. The server now only provides the orbits, and the last list received is kept on the device.',
        resultat: 'The globe keeps moving, even while the server sleeps. Heavy maths runs separately (in “workers”) so that the display stays smooth.',
      },
    ],
  },
};

export default projet;
