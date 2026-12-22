import type { Projet } from './types';

const projet: Projet = {
  slug: 'sentinelle',
  nom: { fr: 'Sentinelle', en: 'Sentinelle' },
  etat: 'en-cours',
  cadre: 'perso',
  technos: ['STM32WB55', 'ESP32-S3', 'Fusion 360'],
  illustration: 'tourelle',
  fr: {
    resume: 'Une tourelle qui oriente une caméra sur deux axes.',
    but: [
      'Sentinelle est une tourelle de caméra « pan-tilt » : elle tourne de gauche à droite et de haut en bas. Deux cartes se partagent le travail, une STM32WB55 et une ESP32-S3.',
      "Le projet débute. Le firmware n’est pas encore commencé.",
    ],
    schema: {
      titre: 'Matériel prévu',
      entrees: ['Caméra', 'Joystick', 'Centrale inertielle', "Capteur d’humidité"],
      coeur: ['STM32WB55', 'ESP32-S3'],
      sorties: ['Moteurs des deux axes', 'Écran LCD', 'LED rouge et verte'],
    },
  },
  en: {
    resume: 'A turret that points a camera along two axes.',
    but: [
      'Sentinelle is a pan-tilt camera turret: it turns left and right, up and down. Two boards share the work, an STM32WB55 and an ESP32-S3.',
      'The project is just starting. The firmware has not been started yet.',
    ],
    schema: {
      titre: 'Planned hardware',
      entrees: ['Camera', 'Joystick', 'Inertial sensor', 'Humidity sensor'],
      coeur: ['STM32WB55', 'ESP32-S3'],
      sorties: ['Motors for both axes', 'LCD screen', 'Red and green LEDs'],
    },
  },
  aCompleter: ['Une image de la mécanique sous Fusion 360.'],
};

export default projet;
