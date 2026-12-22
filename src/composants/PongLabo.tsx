import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { GAGNE, H, L, avancer, bornerRaquette, dessiner, nouvellePartie } from '../lib/pong';
import type { Evenement, Vitesse } from '../lib/pong';
import { chemins } from '../i18n';
import type { Langue } from '../projets/types';

type Ecran = 'menu' | 'reglages' | 'jeu' | 'pause' | 'fin';

const textes = {
  fr: {
    titre: 'Appuyez sur START',
    intro: 'Voici le vrai menu de mon jeu. Ici, ses boutons marchent.',
    menu: 'Menu du Pong : un titre néon, deux raquettes, une balle et trois boutons',
    reglages: 'Paramètres',
    retour: 'Retourner au menu : la liste des projets',
    adversaire: 'Adversaire',
    ordi: 'Ordinateur',
    deux: '2 joueurs',
    balle: 'Balle',
    vitesses: { lente: 'Lente', normale: 'Normale', rapide: 'Rapide' },
    fermer: 'Retour',
    pause: 'Pause',
    reprendre: 'Reprendre',
    rejouer: 'Rejouer',
    quitter: 'Menu',
    gagne: 'Gagné !',
    perdu: 'Perdu. L’ordinateur ne fêtera même pas ça.',
    joueur: (n: number) => `Le joueur ${n} gagne !`,
    solo: 'Bougez la souris ou le doigt sur le terrain, ou utilisez les flèches. Premier à 5.',
    duo: 'À gauche : Z et S. À droite : les flèches. Sur un écran tactile, chacun son côté. Premier à 5.',
    capot: 'Voir sous le capot',
    capotAide: 'Le jeu ralentit et montre ses calculs : les rectangles qui servent à détecter les contacts, la vitesse de la balle et le trajet prévu.',
    position: 'Position',
    vitesse: 'Vitesse',
    evenements: {
      service: 'Service : la balle reçoit une vitesse de départ.',
      mur: 'Mur touché : vy change de signe, la balle repart de l’autre côté.',
      raquette: 'Raquette touchée : vx change de signe, et l’endroit du contact décide de l’angle.',
      point: 'La balle est sortie : un point, et on la remet au centre.',
    } as Record<Evenement, string>,
    rien: 'Lancez une partie pour voir les valeurs bouger.',
    origineTitre: 'Le jeu d’origine',
    origine: [
      'Le vrai Pong est écrit en C avec raylib, une bibliothèque qui sert à dessiner à l’écran et à lire le clavier.',
      'La version jouable au-dessus a été refaite pour le web, pour l’essayer sans rien installer.',
    ],
    partie: 'Capture du jeu en C : terrain néon, une raquette rose, une raquette verte et une balle blanche',
  },
  en: {
    titre: 'Press START',
    intro: 'This is the real menu of my game. Here, its buttons work.',
    menu: 'Pong menu: a neon title, two paddles, a ball and three buttons',
    reglages: 'Settings',
    retour: 'Back to the menu: the project list',
    adversaire: 'Opponent',
    ordi: 'Computer',
    deux: '2 players',
    balle: 'Ball',
    vitesses: { lente: 'Slow', normale: 'Normal', rapide: 'Fast' },
    fermer: 'Back',
    pause: 'Pause',
    reprendre: 'Resume',
    rejouer: 'Play again',
    quitter: 'Menu',
    gagne: 'You win!',
    perdu: 'You lose. The computer will not even celebrate.',
    joueur: (n: number) => `Player ${n} wins!`,
    solo: 'Move your mouse or finger over the field, or use the arrow keys. First to 5.',
    duo: 'Left: W and S. Right: the arrow keys. On a touch screen, one side each. First to 5.',
    capot: 'Look under the hood',
    capotAide: 'The game slows down and shows its maths: the rectangles used to detect contacts, the speed of the ball and its expected path.',
    position: 'Position',
    vitesse: 'Speed',
    evenements: {
      service: 'Serve: the ball gets a starting speed.',
      mur: 'Wall hit: vy changes sign, so the ball goes back the other way.',
      raquette: 'Paddle hit: vx changes sign, and the point of contact sets the angle.',
      point: 'The ball went out: one point, and it goes back to the centre.',
    } as Record<Evenement, string>,
    rien: 'Start a game to see the values move.',
    origineTitre: 'The original game',
    origine: [
      'The real Pong is written in C with raylib, a library used to draw on the screen and read the keyboard.',
      'The playable version above was rebuilt for the web, so you can try it without installing anything.',
    ],
    partie: 'Screenshot of the game in C: neon field, a pink paddle, a green paddle and a white ball',
  },
};

const GAUCHE_HAUT = ['KeyW']; // la touche Z d'un clavier français
const GAUCHE_BAS = ['KeyS'];

export default function PongLabo({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const [ecran, setEcran] = useState<Ecran>('menu');
  const [duo, setDuo] = useState(false);
  const [vitesse, setVitesse] = useState<Vitesse>('normale');
  const [capot, setCapot] = useState(false);
  const [dernier, setDernier] = useState<Evenement | null>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const partie = useRef(nouvellePartie());
  const touches = useRef(new Set<string>());
  const trace = useRef<[number, number][]>([]);
  const valeurs = useRef<HTMLSpanElement[]>([]);
  const [points, setPoints] = useState<[number, number]>([0, 0]);

  const surTerrain = ecran === 'jeu' || ecran === 'pause' || ecran === 'fin';

  const lancer = () => {
    partie.current = nouvellePartie();
    trace.current = [];
    setPoints([0, 0]);
    setDernier(null);
    setEcran('jeu');
  };

  // Un seul dessin, partagé par le jeu en marche et par les pauses
  const peindre = () => {
    const el = toile.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const large = Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    if (large && el.width !== large) {
      el.width = large;
      el.height = Math.round((large * H) / L);
    }
    c.setTransform(el.width / L, 0, 0, el.width / L, 0, 0);
    dessiner(c, partie.current, capot, trace.current);
    const p = partie.current;
    [p.x, p.y, p.vx, p.vy].forEach((v, i) => {
      if (valeurs.current[i]) valeurs.current[i].textContent = String(Math.round(v));
    });
  };

  useEffect(() => {
    if (surTerrain && ecran !== 'jeu') peindre();
  });

  useEffect(() => {
    if (ecran !== 'jeu') return;
    let image = 0;
    let avant = 0;
    let reste = 0;
    const pas = 1 / 240;
    const boucle = (ms: number) => {
      const p = partie.current;
      const dt = avant ? Math.min(0.05, (ms - avant) / 1000) : 0;
      avant = ms;
      reste += dt * (capot ? 0.4 : 1);
      const k = touches.current;
      const sens = (haut: string[], bas: string[]) => Number(bas.some((x) => k.has(x))) - Number(haut.some((x) => k.has(x)));
      const fleches = sens(['ArrowUp'], ['ArrowDown']);
      const lettres = sens(GAUCHE_HAUT, GAUCHE_BAS);
      p.gauche = bornerRaquette(p.gauche + (duo ? lettres : lettres || fleches) * 620 * dt);
      if (duo) p.droite = bornerRaquette(p.droite + fleches * 620 * dt);
      while (reste > pas) {
        reste -= pas;
        const e = avancer(p, pas, vitesse, !duo);
        if (!e) continue;
        setDernier(e);
        if (e === 'point') {
          trace.current = [];
          setPoints([...p.points]);
          if (Math.max(...p.points) >= GAGNE) {
            setEcran('fin');
            break;
          }
        }
      }
      if (p.vx) trace.current = [...trace.current.slice(-13), [p.x, p.y]];
      peindre();
      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);

    const pause = () => setEcran((e) => (e === 'jeu' ? 'pause' : e));
    const appui = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') pause();
      if (!['ArrowUp', 'ArrowDown', ...GAUCHE_HAUT, ...GAUCHE_BAS].includes(e.code)) return;
      e.preventDefault(); // la page ne défile pas pendant la partie
      touches.current.add(e.code);
    };
    const relache = (e: KeyboardEvent) => touches.current.delete(e.code);
    const vue = new IntersectionObserver(([e]) => !e.isIntersecting && pause(), { threshold: 0.25 });
    if (cadre.current) vue.observe(cadre.current);
    window.addEventListener('keydown', appui);
    window.addEventListener('keyup', relache);
    window.addEventListener('blur', pause);
    return () => {
      cancelAnimationFrame(image);
      vue.disconnect();
      touches.current.clear();
      window.removeEventListener('keydown', appui);
      window.removeEventListener('keyup', relache);
      window.removeEventListener('blur', pause);
    };
  }, [ecran, duo, vitesse, capot]);

  const viser = (e: PointerEvent<HTMLCanvasElement>) => {
    if (ecran !== 'jeu') return;
    const b = e.currentTarget.getBoundingClientRect();
    const y = bornerRaquette(((e.clientY - b.top) / b.height) * H);
    if (duo && e.clientX - b.left > b.width / 2) partie.current.droite = y;
    else partie.current.gauche = y;
  };

  const fin = duo ? t.joueur(points[0] > points[1] ? 1 : 2) : points[0] > points[1] ? t.gagne : t.perdu;

  return (
    <section className="cadre pong" aria-labelledby="pong-titre">
      <h2 id="pong-titre">{t.titre}</h2>
      <p>{t.intro}</p>

      <div className="pong-ecran" ref={cadre}>
        {surTerrain ? (
          <canvas
            ref={toile}
            className="pong-terrain"
            role="img"
            aria-label={`Pong, ${points[0]} - ${points[1]}`}
            style={{ touchAction: ecran === 'jeu' ? 'none' : 'auto' }}
            onPointerDown={viser}
            onPointerMove={viser}
          />
        ) : (
          <img src="/photos/labo-menu.webp" width={1600} height={948} alt={t.menu} />
        )}

        {ecran === 'menu' && (
          <>
            <button type="button" className="zone zone-start" aria-label="Start" onClick={lancer} />
            <button type="button" className="zone zone-reglages" aria-label={t.reglages} onClick={() => setEcran('reglages')} />
            <a className="zone zone-retour" aria-label={t.retour} title={t.retour} href={`${chemins.accueil(langue)}#projets`} />
          </>
        )}

        {ecran === 'jeu' && (
          <button type="button" className="pong-pause" aria-label={t.pause} onClick={() => setEcran('pause')}>
            <span /><span />
          </button>
        )}

        {ecran === 'reglages' && (
          <div className="pong-panneau">
            <fieldset>
              <legend>{t.adversaire}</legend>
              <button type="button" aria-pressed={!duo} onClick={() => setDuo(false)}>{t.ordi}</button>
              <button type="button" aria-pressed={duo} onClick={() => setDuo(true)}>{t.deux}</button>
            </fieldset>
            <fieldset>
              <legend>{t.balle}</legend>
              {(['lente', 'normale', 'rapide'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={vitesse === v} onClick={() => setVitesse(v)}>{t.vitesses[v]}</button>
              ))}
            </fieldset>
            <button type="button" className="rose" onClick={() => setEcran('menu')}>{t.fermer}</button>
          </div>
        )}

        {(ecran === 'pause' || ecran === 'fin') && (
          <div className="pong-panneau">
            <p role="status">{ecran === 'pause' ? t.pause : fin}</p>
            <button type="button" autoFocus onClick={ecran === 'pause' ? () => setEcran('jeu') : lancer}>
              {ecran === 'pause' ? t.reprendre : t.rejouer}
            </button>
            <button type="button" className="rose" onClick={() => setEcran('menu')}>{t.quitter}</button>
          </div>
        )}
      </div>

      <p className="pong-aide">{duo ? t.duo : t.solo}</p>

      <div className="capot">
        <button type="button" className={capot ? 'bouton' : 'bouton bouton-contour'} aria-pressed={capot} onClick={() => setCapot(!capot)}>
          {t.capot}
        </button>
        {capot && (
          <div>
            <p>{t.capotAide}</p>
            <dl>
              {[[t.position, 'x', 'y'], [t.vitesse, 'vx', 'vy']].map(([nom, a, b], i) => (
                <div key={a}>
                  <dt>{nom}</dt>
                  {[a, b].map((v, j) => (
                    <dd key={v}>{v} = <span ref={(el) => { if (el) valeurs.current[i * 2 + j] = el; }}>0</span></dd>
                  ))}
                </div>
              ))}
            </dl>
            <p className="capot-evenement">{dernier ? t.evenements[dernier] : t.rien}</p>
          </div>
        )}
      </div>

      <div className="origine">
        <div>
          <h2>{t.origineTitre}</h2>
          {t.origine.map((p) => <p key={p}>{p}</p>)}
        </div>
        <img src="/photos/labo-partie.webp" width={1600} height={941} alt={t.partie} loading="lazy" />
      </div>
    </section>
  );
}
