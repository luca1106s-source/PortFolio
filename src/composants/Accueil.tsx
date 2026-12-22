import { config } from '../config';
import { chemins, ui } from '../i18n';
import { projets } from '../projets';
import type { Langue } from '../projets/types';
import Visuel from './Visuel';

export function Intro({ langue }: { langue: Langue }) {
  const t = ui[langue];
  const cv = config.cv[langue];
  return (
    <div className="intro cadre">
      <h1>Lucas<br />Olivet</h1>
      <p>{t.accroche}</p>
      <div className="boutons">
        <div>
          <a className="bouton" href="#projets">{t.voirProjets}</a>
          {config.github && <a className="bouton bouton-contour large" href={config.github}>GitHub</a>}
        </div>
        <div>
          {cv && <a className="bouton bouton-contour" href={cv} download>{t.cv}</a>}
          {config.linkedin && <a className="bouton bouton-contour" href={config.linkedin}>LinkedIn</a>}
        </div>
      </div>
    </div>
  );
}

export function ListeProjets({ langue }: { langue: Langue }) {
  const t = ui[langue];
  return (
    <section className="cadre projets" id="projets">
      <h2>{t.projets}</h2>
      <ul className="grille">
        {projets.map((p) => (
          <li key={p.slug}>
            <a className="fiche" href={chemins.projet(langue, p.slug)}>
              <Visuel projet={p} dessin />
              <div className="fiche-titre">
                <h3>{p.nom[langue]}</h3>
                {p.etat && <span>{t.etats[p.etat]}</span>}
              </div>
              <p>{p[langue].resume}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Etape {
  dates: string;
  titre: string;
  lieu: string;
  points?: string[];
}

const experience: Record<Langue, Etape[]> = {
  fr: [
    {
      dates: 'Depuis septembre 2025',
      titre: 'Ingénieur R&D en alternance',
      lieu: 'Weepiez, Toulouse',
      points: [
        'Développement du firmware en C d’une vanne motorisée pour compteurs d’eau connectés.',
        'Pilotage du moteur, détection de la position de la vanne et communication I²C avec la carte principale.',
        'Migration du firmware bare-metal vers Zephyr RTOS.',
        'Prototypage de trois détections de position.',
        'Conception de la carte sous KiCad (composants, schéma, routage) et rédaction du cahier des charges.',
      ],
    },
    {
      dates: 'Août 2023 à août 2025',
      titre: 'Chargé de projet en alternance',
      lieu: 'Enedis',
      points: [
        'Gestion de projets et suivi de chantiers électriques : devis, budget, coordination des clients et prestataires.',
        'Conception d’ouvrages et de schémas électriques. Habilitations B0, H0, B1V, H0V.',
      ],
    },
  ],
  en: [
    {
      dates: 'Since September 2025',
      titre: 'R&D engineer, work-study',
      lieu: 'Weepiez, Toulouse',
      points: [
        'Developed the C firmware of a motorised valve for smart water meters.',
        'Implemented motor control, valve position sensing and I²C communication with the main board.',
        'Migrated the firmware from bare-metal to Zephyr RTOS.',
        'Prototyped three position-sensing methods.',
        'Designed the board in KiCad (component selection, schematic, layout) and wrote the requirements specification.',
      ],
    },
    {
      dates: 'August 2023 to August 2025',
      titre: 'Project officer, work-study',
      lieu: 'Enedis, French electricity network operator',
      points: [
        'Managed electrical projects and site works: quotes, budgets, coordination of clients and contractors.',
        'Designed electrical installations and schematics. French electrical safety certifications: B0, H0, B1V, H0V.',
      ],
    },
  ],
};

const formation: Record<Langue, Etape[]> = {
  fr: [
    { dates: '2025 à 2028', titre: 'Diplôme d’ingénieur en systèmes électriques et électroniques embarqués', lieu: 'CESI Toulouse' },
    { dates: '2023 à 2025', titre: 'BTS Électrotechnique', lieu: 'CFAI de Beauzelle' },
  ],
  en: [
    { dates: '2025 to 2028', titre: 'Engineering degree in embedded electrical and electronic systems', lieu: 'CESI Toulouse' },
    { dates: '2023 to 2025', titre: 'BTS, two-year technical degree in electrical engineering', lieu: 'CFAI de Beauzelle' },
  ],
};

function Etapes({ titre, etapes }: { titre: string; etapes: Etape[] }) {
  return (
    <section className="cadre section deux-colonnes">
      <h2>{titre}</h2>
      <ul className="etapes">
        {etapes.map((e) => (
          <li key={e.titre}>
            <p className="discret">{e.dates}</p>
            <div>
              <h3>{e.titre}</h3>
              <p className="lieu">{e.lieu}</p>
              {e.points && <ul className="liste">{e.points.map((x) => <li key={x}>{x}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Parcours({ langue }: { langue: Langue }) {
  return (
    <>
      <Etapes titre={ui[langue].experience} etapes={experience[langue]} />
      <Etapes titre={ui[langue].formation} etapes={formation[langue]} />
    </>
  );
}

const competences: Record<Langue, [string, string][]> = {
  fr: [
    ['Langages', 'C, Python, notions de TypeScript'],
    ['Microcontrôleurs', 'STM32, Renesas RA0, ESP32, Silicon Labs'],
    ['Firmware', 'Zephyr RTOS, bare-metal, I²C, SPI, UART, Bluetooth LE'],
    ['Mise au point', 'Débogage embarqué, oscilloscope, analyseur logique'],
    ['Électronique', 'Schéma et routage sous KiCad, lecture de datasheets'],
    ['Outils', 'Git, CMake, Makefile, west, ST-Link, Doxygen, clang-format'],
    ['Langues', 'Français (langue maternelle), anglais (niveau B1)'],
  ],
  en: [
    ['Languages', 'C, Python, basic TypeScript'],
    ['Microcontrollers', 'STM32, Renesas RA0, ESP32, Silicon Labs'],
    ['Firmware', 'Zephyr RTOS, bare-metal, I²C, SPI, UART, Bluetooth LE'],
    ['Debugging', 'Embedded debugging, oscilloscope, logic analyser'],
    ['Electronics', 'Schematic design and PCB layout in KiCad, datasheet reading'],
    ['Tools', 'Git, CMake, Makefile, west, ST-Link, Doxygen, clang-format'],
    ['Spoken languages', 'French (native), English (B1, intermediate)'],
  ],
};

export function Competences({ langue }: { langue: Langue }) {
  return (
    <section className="cadre section deux-colonnes">
      <h2>{ui[langue].competences}</h2>
      <dl className="releve">
        {competences[langue].map(([nom, detail]) => (
          <div key={nom}>
            <dt>{nom}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
