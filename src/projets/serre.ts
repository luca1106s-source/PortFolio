import type { Projet } from './types';

const projet: Projet = {
  slug: 'serre-intelligente',
  nom: { fr: 'Serre intelligente', en: 'Smart greenhouse' },
  cadre: 'ecole',
  technos: ['C', 'STM32G031K8', 'HAL', 'ADC', 'PWM', 'UART', 'Node-RED'],
  illustration: 'serre',
  lien: 'https://github.com/luca1106s-source/serre-intelligente-stm32',
  photos: [
    {
      src: '/photos/serre-montage.webp',
      largeur: 990,
      hauteur: 1000,
      legende: { fr: 'Le montage : carte Nucleo, écran LCD, pompe, ventilateur et capteurs.', en: 'The setup: Nucleo board, LCD screen, pump, fan and sensors.' },
    },
    {
      src: '/photos/serre-tableau-de-bord.webp',
      largeur: 1400,
      hauteur: 1366,
      legende: { fr: 'Exemple du tableau de bord Node-RED, réalisé par mon binôme.', en: 'Example of the Node-RED dashboard, built by my teammate.' },
    },
  ],
  fr: {
    resume: "Une serre qui surveille ses plantes et pilote l’arrosage, l’air et la lumière.",
    but: [
      'La serre mesure la température, l’humidité du sol et la lumière, puis commande la pompe, le ventilateur et l’éclairage.',
      'Elle fonctionne seule, en mode automatique ou manuel, avec quatre boutons et un écran LCD. Un ordinateur peut aussi la surveiller et la commander.',
      'Projet du module Microcontrôleur au CESI, réalisé en binôme.',
    ],
    role: [
      'Tout le firmware, en C sans système d’exploitation, avec la bibliothèque HAL de ST.',
      'Arrosage par cycles, géré par une machine à états : 3 s d’eau, puis 30 s de pause pour laisser la terre l’absorber.',
      'Commande des moteurs en PWM, avec une rampe de démarrage qui limite le pic de courant.',
      'Mesures filtrées par moyenne glissante, et hystérésis pour éviter les mises en marche répétées.',
      'Réglages conservés en mémoire flash, avec somme de contrôle, et watchdog matériel.',
      'Pilote de l’écran LCD HD44780, et liaison série : mesures en JSON, commandes reçues par interruption.',
    ],
    equipe: 'Mon binôme a réalisé l’électronique et le tableau de bord Node-RED.',
    lien: 'Voir le code sur GitHub',
    difficultes: [
      {
        titre: 'Un écran brouillé par les moteurs',
        probleme: 'L’écran affichait des caractères erronés quand un moteur démarrait ou s’arrêtait. Il reçoit chaque caractère en deux moitiés de 4 bits : un seul parasite suffit à décaler toute la suite.',
        solution: 'Plutôt que de chercher à éviter chaque parasite, le firmware répare l’écran : il le resynchronise 300 ms après chaque changement d’état d’un moteur, puis toutes les 0,5 s tant qu’il tourne.',
      },
      {
        titre: 'Des appuis fantômes sur les boutons',
        probleme:
          "Chaque bouton déclenchait une interruption (EXTI) au moindre changement de tension. Les parasites électriques des moteurs étaient donc pris pour de vrais appuis, et la pompe et le ventilateur fonctionnaient mal.",
        solution:
          "J’ai remplacé ces interruptions par un anti-rebond logiciel : les quatre boutons sont lus toutes les millisecondes, au rythme de la SysTick, l’horloge interne du STM32.",
        etapes: [
          "Lire la broche. Avec la résistance de pull-up, un bouton enfoncé donne un état bas.",
          'Comparer avec le dernier état validé. Si rien ne change, le compteur revient à zéro.',
          "Compter les lectures différentes, une par milliseconde.",
          'Valider le changement après 20 lectures de suite, soit 20 ms.',
          "Au relâchement, classer l’appui : court ou long.",
        ],
        resultat: 'Depuis ce changement, les faux appuis ont complètement disparu.',
      },
    ],
  },
  en: {
    resume: 'A greenhouse that watches its plants and controls watering, air and light.',
    but: [
      'The greenhouse measures temperature, soil moisture and light, then drives the pump, the fan and the lighting.',
      'It runs on its own, in automatic or manual mode, with four buttons and an LCD screen. A computer can also monitor and control it.',
      'Two-person project for the microcontroller course at CESI.',
    ],
    role: [
      'All of the firmware, in C with no operating system, using ST’s HAL library.',
      'Watering in cycles, driven by a state machine: 3 s of water, then a 30 s pause to let the soil absorb it.',
      'PWM motor control, with a start-up ramp that limits the current peak.',
      'Measurements filtered with a moving average, and hysteresis to avoid repeated switching.',
      'Settings kept in flash memory with a checksum, and a hardware watchdog.',
      'HD44780 LCD driver, and a serial link: measurements in JSON, commands received by interrupt.',
    ],
    equipe: 'My teammate built the electronics and the Node-RED dashboard.',
    lien: 'View the code on GitHub',
    difficultes: [
      {
        titre: 'A screen scrambled by the motors',
        probleme: 'The screen showed wrong characters whenever a motor started or stopped. It receives each character as two 4-bit halves, so a single glitch is enough to shift everything that follows.',
        solution: 'Rather than trying to prevent every glitch, the firmware repairs the screen: it resynchronises it 300 ms after each motor change, then every 0.5 s while a motor is running.',
      },
      {
        titre: 'Phantom button presses',
        probleme:
          'Each button triggered an interrupt (EXTI) on the slightest voltage change. Electrical noise from the motors was read as real presses, so the pump and the fan misbehaved.',
        solution:
          "I replaced those interrupts with a software debounce: all four buttons are read every millisecond, timed by SysTick, the STM32's internal clock.",
        etapes: [
          'Read the pin. With the pull-up resistor, a pressed button reads low.',
          'Compare with the last validated state. If nothing changed, reset the counter.',
          'Count the readings that differ, one per millisecond.',
          'Validate the change after 20 readings in a row, or 20 ms.',
          'On release, classify the press as short or long.',
        ],
        resultat: 'Since this change, the false presses have completely disappeared.',
      },
    ],
  },
};

export default projet;
