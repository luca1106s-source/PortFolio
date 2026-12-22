import { useEffect, useRef, useState } from 'react';
import { EXEMPLES, angleTerre, cadrer, dessinerOrbite, ecrire, lire, mesures, milieu } from '../lib/orbite';
import type { Orbite, V3 } from '../lib/orbite';
import type { Langue } from '../projets/types';

type Reglage = 'inclinaison' | 'excentricite' | 'tours';
const REGLAGES: Record<Reglage, { min: number; max: number; pas: number }> = {
  inclinaison: { min: 0, max: 180, pas: 0.1 },
  excentricite: { min: 0, max: 0.85, pas: 0.001 },
  tours: { min: 0.5, max: 16.4, pas: 0.01 },
};
const TOUR_S = 11; // durée d'un tour à l'écran

const textes = {
  fr: {
    titre: 'Un satellite tient en deux lignes',
    intro:
      'GroundLink ne reçoit pas la position des satellites. Il reçoit ces deux lignes de chiffres, le format « TLE », et calcule le reste. Changez les nombres colorés pour déformer l’orbite.',
    exemples: { iss: 'Station spatiale', poles: 'NOAA 15', fixe: 'QO-100', allongee: 'AMSAT-OSCAR 40' },
    notes: {
      iss: 'La Station spatiale internationale fait plus de 15 tours de la Terre par jour.',
      poles: 'Ce satellite météo passe près des pôles. La Terre tourne sous lui : tour après tour, il la survole presque en entier.',
      fixe: 'Il fait un tour en un jour, comme la Terre. Il reste donc au-dessus du même point.',
      allongee: 'Son orbite est très allongée : il file quand il est près de la Terre, et ralentit au loin.',
    },
    modifie: 'Orbite modifiée',
    remettre: 'Remettre les vrais chiffres',
    reglages: {
      inclinaison: ['L’inclinaison', 'L’angle entre l’orbite et l’équateur. À 0°, le satellite reste au-dessus de l’équateur ; à 90°, il passe par les pôles.'],
      excentricite: ['L’excentricité', 'La forme de l’orbite : 0 pour un cercle, et plus le nombre grandit, plus l’ellipse s’allonge. Dans la ligne, le « 0, » du début est sous-entendu.'],
      tours: ['Les tours par jour', 'Plus un satellite est bas, plus il fait vite le tour. Ce seul nombre donne donc aussi son altitude.'],
    },
    tour: 'Un tour',
    altitude: 'Altitude',
    vitesse: 'Vitesse en ce moment',
    de: (a: string, b: string) => `de ${a} à ${b} km`,
    chute: 'Cette orbite touche la Terre ou son atmosphère : le satellite retomberait.',
    canevas: 'La Terre et l’orbite du satellite choisi',
    aide: 'Faites glisser le globe pour tourner autour. Le trait bleu montre le point survolé.',
    note: 'Orbites publiques reçues par GroundLink le 22 décembre 2026. Dessin simplifié et accéléré.',
    exempleTitre: 'Choisir un satellite',
  },
  en: {
    titre: 'A satellite fits in two lines',
    intro:
      'GroundLink does not receive satellite positions. It receives these two lines of digits, the “TLE” format, and works out the rest. Change the coloured numbers to bend the orbit.',
    exemples: { iss: 'Space Station', poles: 'NOAA 15', fixe: 'QO-100', allongee: 'AMSAT-OSCAR 40' },
    notes: {
      iss: 'The International Space Station goes around the Earth more than 15 times a day.',
      poles: 'This weather satellite passes close to the poles. The Earth turns beneath it, so orbit after orbit it flies over almost all of it.',
      fixe: 'It goes around once a day, just like the Earth. So it stays above the same spot.',
      allongee: 'Its orbit is very stretched: it races when close to the Earth, and slows down far away.',
    },
    modifie: 'Modified orbit',
    remettre: 'Restore the real numbers',
    reglages: {
      inclinaison: ['Inclination', 'The angle between the orbit and the equator. At 0°, the satellite stays above the equator; at 90°, it passes over the poles.'],
      excentricite: ['Eccentricity', 'The shape of the orbit: 0 is a circle, and the bigger the number, the longer the ellipse. In the line, the leading “0.” is left out.'],
      tours: ['Orbits per day', 'The lower a satellite is, the faster it goes around. So this single number also gives its altitude.'],
    },
    tour: 'One orbit',
    altitude: 'Altitude',
    vitesse: 'Speed right now',
    de: (a: string, b: string) => `${a} to ${b} km`,
    chute: 'This orbit touches the Earth or its atmosphere: the satellite would fall back.',
    canevas: 'The Earth and the orbit of the chosen satellite',
    aide: 'Drag the globe to look around it. The blue line shows the point below the satellite.',
    note: 'Public orbits received by GroundLink on 22 December 2026. Simplified, sped-up drawing.',
    exempleTitre: 'Choose a satellite',
  },
};

export default function DeuxLignes({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const [choix, setChoix] = useState(0);
  const [orbite, setOrbite] = useState<Orbite>(() => lire(EXEMPLES[0].l2));
  const [reglage, setReglage] = useState<Reglage>('inclinaison');
  const toile = useRef<HTMLCanvasElement>(null);
  const vitesse = useRef<HTMLElement>(null);
  const redessiner = useRef<() => void>(() => {});
  const etat = useRef({ orbite, terre: angleTerre(EXEMPLES[0].l1), temps: 0 });
  etat.current.orbite = orbite;

  const exemple = EXEMPLES[choix];
  const ligne = ecrire(exemple.l2, orbite);
  const modifie = ligne.slice(0, 68) !== exemple.l2.slice(0, 68);
  const m = mesures(orbite);
  const nombre = (v: number) => Math.round(v).toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB');
  const rond = (v: number) => nombre(v >= 10000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10);
  const minutes = Math.round(m.periode / 60);
  const duree = minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
  const altitude = m.haut - m.bas < 60 ? `${rond((m.haut + m.bas) / 2)} km` : t.de(rond(Math.max(0, m.bas)), rond(m.haut));

  const choisir = (i: number) => {
    setChoix(i);
    setOrbite(lire(EXEMPLES[i].l2));
    etat.current.terre = angleTerre(EXEMPLES[i].l1);
    etat.current.temps = 0;
  };

  useEffect(() => {
    const el = toile.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    const vue = { tourne: 0, penche: 0.38, echelle: 0, centre: [0, 0, 0] as V3 };
    let image = 0;
    let avant = 0;
    let dernierTexte = 0;
    let geste: { x: number; y: number } | null = null;
    // Au départ, on regarde le satellite de face.
    const o0 = etat.current.orbite;
    vue.tourne = -((o0.noeud + o0.perigee + o0.anomalie) * Math.PI) / 180 + 0.6;

    const rendre = (h: number) => {
      const s = etat.current;
      const but = cadrer(s.orbite, el.clientWidth, el.clientHeight);
      const doux = vue.echelle && !calme.matches ? 0.09 : 1;
      const cible = milieu(s.orbite);
      vue.echelle += (but - vue.echelle) * doux;
      vue.centre = vue.centre.map((v, i) => v + (cible[i] - v) * doux) as V3;
      const r = dessinerOrbite(c, el.clientWidth, el.clientHeight, s.orbite, s.terre, s.temps, vue);
      if (vitesse.current && (h - dernierTexte > 150 || calme.matches)) {
        dernierTexte = h;
        vitesse.current.textContent = `${(Math.round(r.vitesse / 100) * 100).toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB')} km/h`;
      }
    };
    redessiner.current = () => {
      if (calme.matches) rendre(0);
    };
    const boucle = (h: number) => {
      const dt = avant ? Math.min(0.1, (h - avant) / 1000) : 0;
      avant = h;
      const s = etat.current;
      s.temps += (dt / TOUR_S) * mesures(s.orbite).periode;
      rendre(h);
      image = requestAnimationFrame(boucle);
    };
    const taille = new ResizeObserver(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * d);
      el.height = Math.round(el.clientHeight * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      vue.echelle = 0;
      rendre(0);
    });
    const ecran = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(image);
      avant = 0;
      if (e.isIntersecting && !calme.matches) image = requestAnimationFrame(boucle);
    });
    const prendre = (e: globalThis.PointerEvent) => {
      geste = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const bouger = (e: globalThis.PointerEvent) => {
      if (!geste) return;
      vue.tourne += (e.clientX - geste.x) * 0.008;
      vue.penche = Math.max(-1.4, Math.min(1.4, vue.penche + (e.clientY - geste.y) * 0.006));
      geste = { x: e.clientX, y: e.clientY };
      redessiner.current();
    };
    const lacher = () => (geste = null);
    taille.observe(el);
    ecran.observe(el);
    el.addEventListener('pointerdown', prendre);
    el.addEventListener('pointermove', bouger);
    el.addEventListener('pointerup', lacher);
    el.addEventListener('pointercancel', lacher);
    return () => {
      cancelAnimationFrame(image);
      taille.disconnect();
      ecran.disconnect();
      el.removeEventListener('pointerdown', prendre);
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerup', lacher);
      el.removeEventListener('pointercancel', lacher);
    };
  }, [langue]);

  useEffect(() => {
    redessiner.current();
  }, [orbite]);

  const champ = (cle: Reglage, texte: string) => (
    <button type="button" className={`tle-${cle}`} aria-pressed={reglage === cle} aria-label={`${t.reglages[cle][0]} : ${texte.trim()}`} onClick={() => setReglage(cle)}>
      {texte.trim()}
    </button>
  );
  const { min, max, pas } = REGLAGES[reglage];

  return (
    <section className="cadre deux-lignes" aria-labelledby="tle-titre">
      <h2 id="tle-titre">{t.titre}</h2>
      <p className="tle-intro">{t.intro}</p>

      <div className="tle-choix" role="group" aria-label={t.exempleTitre}>
        {EXEMPLES.map((e, i) => (
          <button key={e.id} type="button" aria-pressed={i === choix} onClick={() => choisir(i)}>{t.exemples[e.id]}</button>
        ))}
      </div>

      <div className="tle-lignes">
        <p>{exemple.l1.split(/\s+/).map((x, i) => <span key={i}>{x}</span>)}</p>
        <p>
          <span>2</span>
          <span>{ligne.slice(2, 7)}</span>
          {champ('inclinaison', ligne.slice(8, 16))}
          <span>{ligne.slice(17, 25).trim()}</span>
          {champ('excentricite', ligne.slice(26, 33))}
          <span>{ligne.slice(34, 42).trim()}</span>
          <span>{ligne.slice(43, 51).trim()}</span>
          {champ('tours', ligne.slice(52, 63))}
          <span>{ligne.slice(63).trim()}</span>
        </p>
      </div>

      <div className="tle-plan">
        <canvas ref={toile} role="img" aria-label={t.canevas} />
        <div>
          <div className={`tle-reglage tle-${reglage}`}>
            <h3><label htmlFor="tle-curseur">{t.reglages[reglage][0]}</label></h3>
            <p>{t.reglages[reglage][1]}</p>
            <input
              id="tle-curseur"
              type="range"
              min={min}
              max={max}
              step={pas}
              value={orbite[reglage]}
              onChange={(e) => setOrbite({ ...orbite, [reglage]: Number(e.target.value) })}
            />
          </div>
          <dl>
            <div><dt>{t.tour}</dt><dd>{duree}</dd></div>
            <div><dt>{t.altitude}</dt><dd>{altitude}</dd></div>
            <div><dt>{t.vitesse}</dt><dd ref={vitesse}>…</dd></div>
          </dl>
          <p className={m.bas < 100 ? 'tle-mot chute' : 'tle-mot'}>{m.bas < 100 ? t.chute : modifie ? t.modifie : t.notes[exemple.id]}</p>
          {modifie && <button type="button" className="bouton bouton-contour" onClick={() => setOrbite(lire(exemple.l2))}>{t.remettre}</button>}
        </div>
      </div>
      <p className="tle-note">{t.aide} {t.note}</p>
    </section>
  );
}
