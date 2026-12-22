import type { Projet } from './types';

const projet: Projet = {
  slug: 'le-guily',
  nom: { fr: 'Le Guily', en: 'Le Guily' },
  etat: 'en-cours',
  cadre: 'ecole',
  technos: ['C', 'STM32WB55', 'Zephyr RTOS', 'UART', 'Bluetooth LE', 'ESP32', 'KiCad'],
  illustration: 'robot',
  liens: [
    { url: 'https://the-guily.github.io/Le-Guily/tableau-de-bord/', texte: { fr: 'Piloter le robot', en: 'Drive the robot' } },
    { url: 'https://the-guily.github.io/Le-Guily/doc/', texte: { fr: 'Documentation Doxygen', en: 'Doxygen docs' } },
    { url: 'https://github.com/The-Guily/Le-Guily', texte: { fr: 'Code sur GitHub', en: 'Code on GitHub' } },
  ],
  fr: {
    resume: 'Un robot à deux roues pour apprendre l’embarqué, du premier module Arduino au temps réel.',
    noteLien: 'Pas de robot sous la main ? Choisissez « Mode démo » dans le tableau de bord (en français).',
    but: [
      'Le Guily est avant tout une plateforme pédagogique : un robot auto-équilibré à deux roues, le plus modulaire possible, sur lequel des étudiants de tous niveaux pourront travailler.',
      'L’idée est d’apprendre sur un projet concret et ludique. Chacun choisit sa porte d’entrée : le temps réel dans la base du robot, ou l’ajout d’un module avec Arduino.',
      'C’est un projet d’équipe du CESI, avec une limite de 2 kg et de 200 €.',
    ],
    role: [
      'Responsable du logiciel embarqué et coordination du projet, dans une équipe de 4 personnes.',
      'Architecture du firmware temps réel en C sous Zephyr RTOS, un petit système d’exploitation pour microcontrôleurs.',
      'Protocole de communication entre le STM32 et une passerelle ESP32, avec détection d’erreurs (CRC), pour ajouter des modules sans modifier le firmware de base.',
      'Organisation du travail sous Git : relecture des Pull Requests, mise en forme du code (clang-format) et documentation Doxygen publiée automatiquement.',
    ],
    equipe: 'Deux coéquipiers s’occupent de l’électronique et un troisième de la mécanique.',
    avancement: {
      titre: 'Où en est le robot',
      fait: [
        'La boucle principale tourne 200 fois par seconde et mesure sa propre régularité.',
        'Les encodeurs donnent la position et la vitesse des roues.',
        'La tension de la batterie est mesurée, puis envoyée en Bluetooth.',
        'La carte électronique est dessinée, avec ses fichiers de fabrication.',
        'Une première version de la bibliothèque Arduino pour les modules est écrite.',
        'Le tableau de bord fonctionne en mode démo.',
      ],
      reste: ['Commander les moteurs.', 'Écrire et régler la correction d’équilibre (PID ou LQR).', 'Intégrer les modules à la base.', 'Assembler le robot et le faire tenir debout.'],
    },
  },
  en: {
    resume: 'A two-wheeled robot for learning embedded systems, from a first Arduino module to real time.',
    noteLien: 'No robot at hand? Choose “Mode démo” in the dashboard (in French).',
    but: [
      'Le Guily is first of all a teaching platform: a self-balancing two-wheeled robot, as modular as possible, that students of all levels will be able to work on.',
      'The idea is to learn on a project that is concrete and fun. Everyone picks their way in: real time in the base of the robot, or adding a module with Arduino.',
      'It is a team project at CESI, limited to 2 kg and €200.',
    ],
    role: [
      'Embedded software lead and project coordination, in a team of 4.',
      'Real-time firmware architecture in C on Zephyr RTOS, a small operating system for microcontrollers.',
      'Communication protocol between the STM32 and an ESP32 gateway, with error detection (CRC), so that modules can be added without changing the base firmware.',
      'Git workflow: pull request reviews, code formatting (clang-format) and Doxygen documentation published automatically.',
    ],
    equipe: 'Two teammates handle the electronics and a third one the mechanics.',
    avancement: {
      titre: 'Where the robot stands',
      fait: [
        'The main loop runs 200 times a second and measures how regular it is.',
        'The encoders give the position and speed of the wheels.',
        'The battery voltage is measured, then sent over Bluetooth.',
        'The circuit board is designed, with its manufacturing files.',
        'A first version of the Arduino library for modules is written.',
        'The dashboard works in demo mode.',
      ],
      reste: ['Drive the motors.', 'Write and tune the balance correction (PID or LQR).', 'Integrate the modules with the base.', 'Assemble the robot and make it stand.'],
    },
  },
};

export default projet;
