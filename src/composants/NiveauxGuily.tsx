import { useEffect, useRef, useState } from 'react';
import { chargerThree, creerMaquette } from '../lib/guily3d';
import type { Maquette } from '../lib/guily3d';
import { avancerPendule, nouveauPendule, pousser } from '../lib/pendule';
import type { Langue } from '../projets/types';

type Niveau = 'module' | 'base';

// Extraits du dépôt : exemple BasicSensor de la bibliothèque, et thread CONTROL.
const CODE: Record<Niveau, string> = {
  module: `LeGuilyModule robot;

void setup() {
  robot.begin(0x21, CLASS_SENSOR, "Capteur");
}

void loop() {
  robot.update();
  robot.sendValue(0, analogRead(A0));
}`,
  base: `while (1) {
  k_sem_take(&imu_ready, K_FOREVER);

  uint32_t now = k_cycle_get_32();
  uint32_t dt_us = k_cyc_to_us_floor32(now - last);
  last = now;

  wheel_update(&ws, dt_us / 1e6f);
}`,
};

const textes = {
  fr: {
    titre: 'Un robot, plusieurs niveaux',
    intro: 'Un débutant et un étudiant avancé peuvent travailler sur le même robot, chacun à son niveau.',
    choix: 'Choisir un niveau',
    niveaux: { module: 'Je débute', base: 'Je veux du temps réel' },
    robot: 'Le robot en 3D, qui réagit aux poussées',
    pousser: 'Pousser le robot',
    module: {
      titre: 'Ajouter un module avec Arduino',
      texte: [
        'Un capteur, une pince, un bras : l’étudiant branche son module et le programme en quelques lignes, grâce à une bibliothèque Arduino faite pour le robot.',
        'Il peut se tromper sans crainte : la base garde l’équilibre pour elle, et un module n’y a jamais accès.',
      ],
      legende: 'Un capteur qui envoie sa mesure au robot. Exemple simplifié de la bibliothèque.',
    },
    base: {
      titre: 'Travailler dans la base, en temps réel',
      texte: [
        'Ici, tout doit arriver à l’heure. L’étudiant programme en C sous Zephyr RTOS : tâches, priorités, capteurs, moteurs et régulation.',
        'C’est la partie qui fait tenir le robot debout. Une erreur se voit tout de suite.',
      ],
      legende: 'Extrait de la boucle principale : attendre le capteur, mesurer le temps écoulé, mettre à jour les roues.',
    },
    gardeTitre: 'Un module ne doit jamais faire tomber le robot',
    gardeIntro: 'C’est la règle de départ du projet. Les protections sont prévues des deux côtés, dans la bibliothèque et dans la base.',
    garde: [
      ['Le module demande, la base décide', 'Avant de bouger, un module demande l’autorisation. La base refuse si le robot est trop penché ou va trop vite.'],
      ['Une autorisation qui expire', 'Elle ne dure qu’un court instant. Si la liaison est coupée, le module s’arrête de lui-même.'],
      ['La base peut tout couper', 'Un module muet est ignoré. En dernier recours, la base coupe l’alimentation des modules.'],
    ],
    taches: 'Le travail du microcontrôleur, en direct',
    tachesIntro:
      'Le firmware est découpé en tâches (des « threads »). L’équilibre est la plus prioritaire : il passe toujours avant les modules. Chaque trait est un réveil de la tâche.',
    noms: ['Équilibre', 'Sécurité', 'Modules', 'Télémétrie'],
    note: 'Le robot 3D est une simulation : le vrai est en construction et ne tient pas encore debout. Les cadences des tâches sont celles du firmware.',
  },
  en: {
    titre: 'One robot, several levels',
    intro: 'A beginner and an advanced student can work on the same robot, each at their own level.',
    choix: 'Choose a level',
    niveaux: { module: 'I am a beginner', base: 'I want real time' },
    robot: 'The robot in 3D, reacting to pushes',
    pousser: 'Push the robot',
    module: {
      titre: 'Adding a module with Arduino',
      texte: [
        'A sensor, a gripper, an arm: students plug in their module and program it in a few lines, with an Arduino library made for the robot.',
        'Mistakes are welcome: the base keeps the balancing to itself, and a module never has access to it.',
      ],
      legende: 'A sensor sending its reading to the robot. Simplified example from the library.',
    },
    base: {
      titre: 'Working inside the base, in real time',
      texte: [
        'Here, everything has to happen on time. Students program in C on Zephyr RTOS: tasks, priorities, sensors, motors and control.',
        'This is the part that keeps the robot upright. A mistake shows right away.',
      ],
      legende: 'Excerpt from the main loop: wait for the sensor, measure the elapsed time, update the wheels.',
    },
    gardeTitre: 'A module must never bring the robot down',
    gardeIntro: 'This is the founding rule of the project. Protections are planned on both sides, in the library and in the base.',
    garde: [
      ['The module asks, the base decides', 'Before moving, a module asks for permission. The base refuses if the robot is tilting too much or going too fast.'],
      ['Permission that runs out', 'It only lasts a short moment. If the link is cut, the module stops by itself.'],
      ['The base can cut everything', 'A silent module is ignored. As a last resort, the base cuts the power to the modules.'],
    ],
    taches: 'What the microcontroller is doing, live',
    tachesIntro:
      'The firmware is split into tasks (“threads”). Balance has the highest priority: it always goes before the modules. Each line is one wake-up of the task.',
    noms: ['Balance', 'Safety', 'Modules', 'Telemetry'],
    note: 'The 3D robot is a simulation: the real one is being built and does not stand up yet. The task rates are the firmware’s.',
  },
};

const PERIODES = [5, 50, 100, 150]; // réveil de chaque tâche, en millisecondes
const TEINTES = ['#ffc3a6', '#ffe08a', '#b9a4ff', '#8fc7ff'];

function dessinerTaches(c: CanvasRenderingContext2D, L: number, H: number, t: number) {
  c.clearRect(0, 0, L, H);
  const rang = H / PERIODES.length;
  const fenetre = L < 320 ? 0.4 : 1; // secondes visibles
  PERIODES.forEach((ms, i) => {
    const y = i * rang;
    const pas = ms / 1000;
    c.fillStyle = '#4d3d61';
    c.fillRect(0, y + rang - 5, L, 1);
    c.fillStyle = TEINTES[i];
    const trait = i ? 2.4 : L < 320 ? 0.8 : 1.2;
    for (let k = Math.ceil((t - fenetre) / pas); k * pas <= t; k++) {
      c.fillRect(L * (1 - (t - k * pas) / fenetre) - trait / 2, y + rang * 0.22, trait, rang * 0.78 - 5);
    }
  });
}

export default function NiveauxGuily({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const [niveau, setNiveau] = useState<Niveau>('module');
  const zone = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const bande = useRef<HTMLCanvasElement>(null);
  const p = useRef(nouveauPendule());
  const sens = useRef(1);
  const suivi = useRef<Niveau>('module');
  suivi.current = niveau;

  const donnerUnCoup = () => pousser(p.current, (sens.current = -sens.current));

  useEffect(() => {
    const cv = toile.current;
    const b = bande.current;
    const c = b?.getContext('2d');
    if (!cv || !b || !c || !zone.current) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let maquette: Maquette | null = null;
    let image = 0;
    let avant = 0;
    let temps = 0;
    let ferme = false;

    const boucle = (ms: number) => {
      const dt = avant ? Math.min(0.05, (ms - avant) / 1000) : 0;
      avant = ms;
      const q = p.current;
      avancerPendule(q, dt);
      if (!calme || !temps) {
        temps += dt;
        dessinerTaches(c, b.clientWidth, b.clientHeight, temps + 1);
      }
      // Au niveau « module », c'est le bras qui travaille
      const bras = suivi.current === 'module' && !q.tombe && !calme && temps % 6 > 1 && temps % 6 < 4.5 ? 1 : 0;
      maquette?.dessiner(ms / 1000, { angle: (q.angle * 180) / Math.PI, x: q.x * 1000, bras });
      image = requestAnimationFrame(boucle);
    };
    const taille = new ResizeObserver(() => {
      maquette?.taille();
      const d = Math.min(2, window.devicePixelRatio || 1);
      b.width = Math.round(b.clientWidth * d);
      b.height = Math.round(b.clientHeight * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      dessinerTaches(c, b.clientWidth, b.clientHeight, temps + 1);
    });
    const ecran = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(image);
      avant = 0;
      if (e.isIntersecting) image = requestAnimationFrame(boucle);
    });
    taille.observe(b);
    taille.observe(cv);
    ecran.observe(zone.current);
    chargerThree()
      .then(() => {
        if (!ferme) maquette = creerMaquette(cv, calme, donnerUnCoup);
      })
      .catch(() => {}); // sans 3D, le texte suffit
    return () => {
      ferme = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      ecran.disconnect();
      maquette?.fermer();
    };
  }, []);

  const x = t[niveau];
  return (
    <section className="cadre niveaux" aria-labelledby="niveaux-titre" ref={zone}>
      <h2 id="niveaux-titre">{t.titre}</h2>
      <p className="niveaux-intro">{t.intro}</p>
      <div className="niveaux-choix" role="group" aria-label={t.choix}>
        {(['module', 'base'] as const).map((n) => (
          <button key={n} type="button" aria-pressed={n === niveau} onClick={() => setNiveau(n)}>{t.niveaux[n]}</button>
        ))}
      </div>

      <div className="niveaux-plan">
        <div className="niveaux-robot">
          <canvas ref={toile} role="img" aria-label={t.robot} />
          <button type="button" className="bouton" onClick={donnerUnCoup}>{t.pousser}</button>
        </div>
        <div className="niveaux-texte" aria-live="polite">
          <h3>{x.titre}</h3>
          {x.texte.map((l) => <p key={l}>{l}</p>)}
          <pre tabIndex={0}><code>{CODE[niveau]}</code></pre>
          <p>{x.legende}</p>
        </div>
      </div>

      <div className="garde-fous">
        <h3>{t.gardeTitre}</h3>
        <p>{t.gardeIntro}</p>
        <ul>{t.garde.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}</ul>
      </div>

      <div className="taches">
        <h3>{t.taches}</h3>
        <p>{t.tachesIntro}</p>
        <div>
          <ul>
            {t.noms.map((nom, i) => (
              <li key={nom} style={{ color: TEINTES[i] }}>{nom}<span>{PERIODES[i]} ms</span></li>
            ))}
          </ul>
          <canvas ref={bande} aria-hidden="true" />
        </div>
      </div>
      <p className="demo-source">{t.note}</p>
    </section>
  );
}
