import type { Projet } from './types';

const projet: Projet = {
  slug: 'labo',
  nom: { fr: 'Labo', en: 'Labo' },
  etat: 'en-cours',
  cadre: 'perso',
  technos: ['C', 'raylib', 'Makefile'],
  illustration: 'pong',
  fr: {
    resume: "Un bac à sable en C pour apprendre en fabriquant, avec un Pong pour commencer.",
    but: [
      "Labo me sert à progresser en C hors du microcontrôleur, avec la bibliothèque graphique raylib. Il contient un Pong pour l’instant.",
      "L’idée est d’y regrouper d’autres petits projets, accessibles depuis un écran de choix.",
    ],
  },
  en: {
    resume: 'A sandbox in C for learning by making, starting with a Pong game.',
    but: [
      'I use Labo to improve my C away from microcontrollers, with the raylib graphics library. It holds a Pong game for now.',
      'The idea is to gather other small projects there, all reachable from a selection screen.',
    ],
  },
  aCompleter: ['Une capture ou une courte vidéo du Pong.'],
};

export default projet;
