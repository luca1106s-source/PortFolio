import type { Projet } from './types';

const projet: Projet = {
  slug: 'serre-intelligente',
  nom: { fr: 'Serre intelligente', en: 'Smart greenhouse' },
  technos: ['C', 'STM32G031K8', 'ADC', 'UART', 'Node-RED'],
  illustration: 'serre',
  fr: {
    resume: "Une serre qui surveille ses plantes et pilote l’arrosage, l’air et la lumière.",
    but: [
      "La serre mesure la température, l’humidité du sol et la lumière, puis commande la pompe, le ventilateur et l’éclairage.",
      "Elle fonctionne en mode automatique ou en mode manuel, avec quatre boutons et un écran LCD.",
    ],
    role: [
      'Tout le firmware, en C bare-metal sur STM32G031K8.',
      'Machine à états non bloquante et acquisition ADC filtrée.',
      'Driver de l’écran LCD HD44780.',
      'Télémétrie JSON sur UART vers Node-RED.',
    ],
    equipe: "Axel Guilly a réalisé l’électronique et le tableau de bord.",
    schema: {
      titre: 'Ce que le firmware relie',
      entrees: ['Température', 'Humidité du sol', 'Lumière', 'Quatre boutons'],
      coeur: ['STM32G031K8', 'Firmware en C'],
      sorties: ['Pompe', 'Ventilateur', 'Éclairage', 'Écran LCD', 'Télémétrie vers Node-RED'],
    },
    difficulte: {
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
  },
  en: {
    resume: 'A greenhouse that watches its plants and controls watering, air and light.',
    but: [
      'The greenhouse measures temperature, soil moisture and light, then drives the pump, the fan and the lighting.',
      'It runs in automatic or manual mode, with four buttons and an LCD screen.',
    ],
    role: [
      'All of the firmware, in bare-metal C on an STM32G031K8.',
      'Non-blocking state machine and filtered ADC acquisition.',
      'HD44780 LCD driver.',
      'JSON telemetry over UART to Node-RED.',
    ],
    equipe: 'Axel Guilly built the electronics and the dashboard.',
    schema: {
      titre: 'What the firmware connects',
      entrees: ['Temperature', 'Soil moisture', 'Light', 'Four buttons'],
      coeur: ['STM32G031K8', 'Firmware in C'],
      sorties: ['Pump', 'Fan', 'Lighting', 'LCD screen', 'Telemetry to Node-RED'],
    },
    difficulte: {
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
  },
  aCompleter: [
    'Le cadre (école ou personnel) et la date.',
    "Une photo, ou une capture du tableau de bord si Axel est d’accord.",
    "L’accord d’Axel pour afficher son nom complet.",
  ],
};

export default projet;
