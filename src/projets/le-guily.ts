import type { Projet } from './types';

const projet: Projet = {
  slug: 'le-guily',
  nom: { fr: 'Le Guily', en: 'Le Guily' },
  etat: 'en-cours',
  cadre: 'ecole',
  technos: ['C', 'STM32WB55', 'Zephyr RTOS', 'UART', 'Bluetooth LE', 'ESP32', 'KiCad'],
  illustration: 'robot',
  lien: 'https://github.com/The-Guily/Le-Guily',
  fr: {
    resume: 'Un robot à deux roues conçu pour tenir en équilibre tout seul.',
    but: [
      "Le Guily est un projet d’équipe du CESI : un robot auto-équilibré à deux roues, avec une limite de 2 kg et de 200 €.",
      "Il est modulaire. La base doit fonctionner seule ; des modules comme un LiDAR ou un bras s’ajoutent ensuite par une passerelle ESP32, dont une panne ne doit pas arrêter le robot.",
    ],
    role: [
      'Responsable du logiciel embarqué et coordination du projet, dans une équipe de 4 personnes.',
      'Conception de l’architecture firmware temps réel en C sous Zephyr RTOS, découpée en threads : contrôle, sécurité, gestion des modules et télémétrie.',
      'Boucle d’équilibrage isolée : la panne d’un module ne doit pas déstabiliser le robot.',
      'Définition d’un protocole de communication UART entre le STM32 et une passerelle ESP32, avec détection d’erreurs par CRC, pour ajouter des modules sans modifier le firmware de base.',
      'Workflow Git avec revue des Pull Requests, clang-format et documentation Doxygen.',
    ],
    schema: {
      titre: "Architecture prévue de la base",
      entrees: ["Centrale inertielle (inclinaison)", 'Encodeurs des roues', 'Batterie LiPo 3S'],
      coeur: ['STM32WB55', 'Zephyr RTOS'],
      sorties: ['Deux moteurs', 'Bluetooth LE et télémétrie', "Passerelle d’extension ESP32"],
    },
    lien: 'Voir le code sur GitHub',
  },
  en: {
    resume: 'A two-wheeled robot designed to balance on its own.',
    but: [
      'Le Guily is a team project at CESI: a self-balancing two-wheeled robot, limited to 2 kg and €200.',
      'It is modular. The base has to work by itself; modules such as a LiDAR or an arm are then added through an ESP32 gateway, and a gateway failure must not stop the robot.',
    ],
    role: [
      'Embedded software lead and project coordination, in a team of 4.',
      'Designed the real-time firmware architecture in C on Zephyr RTOS, split into threads: control, safety, module management and telemetry.',
      'Isolated the balancing loop: a module failure must not destabilise the robot.',
      'Defined a UART communication protocol between the STM32 and an ESP32 gateway, with CRC error detection, so that modules can be added without changing the base firmware.',
      'Set up a Git workflow with pull request reviews, clang-format and Doxygen documentation.',
    ],
    schema: {
      titre: 'Planned architecture of the base',
      entrees: ['Inertial sensor (tilt)', 'Wheel encoders', '3S LiPo battery'],
      coeur: ['STM32WB55', 'Zephyr RTOS'],
      sorties: ['Two motors', 'Bluetooth LE and telemetry', 'ESP32 extension gateway'],
    },
    lien: 'View the code on GitHub',
  },
  aCompleter: [
    "Ce qui marche aujourd’hui (moteurs, capteur, Bluetooth, équilibre).",
    'Une difficulté rencontrée et sa solution.',
    'Une photo, un rendu 3D de la carte (KiCad) ou de la mécanique.',
  ],
};

export default projet;
