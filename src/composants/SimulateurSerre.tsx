import { useEffect, useRef, useState } from 'react';
import { colonnes } from '../lib/policeLcd';
import { APPUI_LONG_MS, appuiCourt, appuiLong, appuiMaintenu, avancer, lignes, nouvelleSerre } from '../lib/serre';
import type { Bouton, Serre } from '../lib/serre';
import type { Langue } from '../projets/types';

const ACCELERATION = 3;
const PAS_MS = 100;
const DEFILEMENT_MS = 3500; // changement d'écran automatique
const REPRISE_MS = 20000; // il reprend si personne n'appuie

const textes = {
  fr: {
    titre: 'La serre en direct',
    intro:
      'Une simulation qui suit la logique de mon firmware : mêmes écrans, mêmes seuils, mêmes cycles d’arrosage. Les écrans défilent tout seuls. Appuyez sur un bouton pour prendre la main.',
    note: 'Simulation accélérée 3 fois. La terre, l’air et la lumière sont inventés.',
    ecrans: ['Accueil', 'Pilotage', 'Seuil d’humidité', 'Étalonnage', 'Seuil de température', 'Seuil de luminosité'],
    aides: [
      'Bleu : écran suivant. Vert : écran précédent.',
      'Gardez le bouton bleu enfoncé 1 seconde pour passer en manuel. Rouge et blanc commandent alors la pompe et le ventilateur.',
      'Rouge : plus. Blanc : moins. Montez le seuil et la pompe démarre.',
      'En manuel, blanc enregistre le sol sec et rouge le sol mouillé.',
      'Rouge : plus. Blanc : moins. Baissez le seuil et le ventilateur démarre.',
      'Rouge : plus. Blanc : moins. L’éclairage suit l’écart avec la lumière.',
    ],
    boutons: { mode: 'Mode', led: 'LED', ventilateur: 'Ventilateur', pompe: 'Pompe' } as Record<Bouton, string>,
    etats: { pompe: 'Pompe', ventilateur: 'Ventilateur', led: 'Éclairage' },
    lcd: 'Écran LCD simulé',
  },
  en: {
    titre: 'The greenhouse, live',
    intro:
      'A simulation that follows my firmware’s logic: same screens, same thresholds, same watering cycles. The screens scroll by themselves. Press a button to take over. The display is in French, like the real one.',
    note: 'Simulation running 3 times faster. Soil, air and light are made up.',
    ecrans: ['Home', 'Control', 'Moisture threshold', 'Calibration', 'Temperature threshold', 'Light threshold'],
    aides: [
      'Blue: next screen. Green: previous screen.',
      'Hold the blue button for 1 second to switch to manual. Red and white then control the pump and the fan.',
      'Red: up. White: down. Raise the threshold and the pump starts.',
      'In manual mode, white saves dry soil and red saves wet soil.',
      'Red: up. White: down. Lower the threshold and the fan starts.',
      'Red: up. White: down. The lighting follows the gap with the daylight.',
    ],
    boutons: { mode: 'Mode', led: 'LED', ventilateur: 'Fan', pompe: 'Pump' } as Record<Bouton, string>,
    etats: { pompe: 'Pump', ventilateur: 'Fan', led: 'Lighting' },
    lcd: 'Simulated LCD screen',
  },
};

// Dessin de l'écran : 16 x 2 caractères de 5 x 8 points, séparés par un point vide.
const POINT = 5;
const LARGEUR = (16 * 6 + 3) * POINT;
const HAUTEUR = (2 * 9 + 3) * POINT;

function Lcd({ texte, titre }: { texte: string; titre: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.fillStyle = '#2340d8';
    c.fillRect(0, 0, LARGEUR, HAUTEUR);
    for (let i = 0; i < 32; i++) {
      const x0 = (2 + (i % 16) * 6) * POINT;
      const y0 = (2 + Math.floor(i / 16) * 9) * POINT;
      const cols = colonnes(texte[i]);
      for (let x = 0; x < 5; x++)
        for (let y = 0; y < 8; y++) {
          c.fillStyle = (cols[x] >> y) & 1 ? '#eaf1ff' : '#1f39c4';
          c.fillRect(x0 + x * POINT, y0 + y * POINT, POINT - 0.8, POINT - 0.8);
        }
    }
  }, [texte]);
  return <canvas ref={ref} width={LARGEUR} height={HAUTEUR} role="img" aria-label={`${titre} : ${texte}`} />;
}

function Maquette({ s }: { s: Serre }) {
  const eau = Math.min(1, s.eau / 80);
  return (
    <svg className="maquette" viewBox="0 0 320 236" aria-hidden="true">
      <path d="M40 206V88L160 22l120 66v118z" fill="#ffd9a0" opacity={(s.lumiere / 100) * 0.3} />
      <path d="M112 92 L208 92 L250 206 L70 206z" fill="#d9c8ff" opacity={(s.led / 100) * 0.75} />
      <g fill="none" stroke="currentColor" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
        <path d="M14 206H306M40 206V88L160 22l120 66v118M40 88H280" />
        <path d="M160 170v-46" />
        <path d="M286 190H262V140H186" opacity={0.6} />
      </g>
      <rect x={138} y={84} width={44} height={9} rx={3} fill="currentColor" />
      <path d="M160 144c-26 2-36-11-38-28 22-2 36 8 38 28z" fill="currentColor" />
      <path d="M160 136c0-20 13-30 34-28 0 18-11 29-34 28z" fill="currentColor" opacity={0.65} />
      <path d="M130 168h60l-8 38h-44z" fill="#38294b" stroke="currentColor" strokeWidth={4} strokeLinejoin="round" />
      <path d="M133 172h54l-2 9h-50z" fill="#8fc7ff" opacity={eau} />
      <g transform="translate(74 124)">
        <circle r={23} fill="#38294b" stroke="currentColor" strokeWidth={4} />
        <g className={s.ventilateur ? 'pales tourne' : 'pales'}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M0 0c-3-8 0-17 8-17 4 8 0 14-8 17z" fill="currentColor" transform={`rotate(${a})`} />
          ))}
        </g>
      </g>
      <rect x={284} y={180} width={24} height={26} rx={4} fill={s.pompe ? '#8fc7ff' : 'currentColor'} />
      {s.pompe > 0 && [0, 1, 2].map((i) => <circle key={i} className="goutte" cx={184 - i * 3} cy={142} r={3.4} fill="#8fc7ff" style={{ animationDelay: `${i * 0.22}s` }} />)}
    </svg>
  );
}

const ORDRE: Bouton[] = ['mode', 'led', 'ventilateur', 'pompe'];

export default function SimulateurSerre({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const serre = useRef<Serre | null>(null);
  serre.current ??= nouvelleSerre();
  const s = serre.current;
  const cadre = useRef<HTMLElement>(null);
  const appui = useRef<{ bouton: Bouton; debut: number } | null>(null);
  const dernierAppui = useRef(-REPRISE_MS);
  const dernierEcran = useRef(0);
  const [, redessiner] = useState(0);
  const [enfonce, setEnfonce] = useState<Bouton | null>(null);

  useEffect(() => {
    let minuterie = 0;
    const pas = () => {
      const h = performance.now();
      avancer(s, PAS_MS * ACCELERATION);
      const a = appui.current;
      if (a && h - a.debut >= APPUI_LONG_MS) appuiMaintenu(s, a.bouton);
      if (!a && h - dernierAppui.current > REPRISE_MS && h - dernierEcran.current > DEFILEMENT_MS) {
        appuiCourt(s, 'mode');
        dernierEcran.current = h;
        setEnfonce('mode');
        window.setTimeout(() => !appui.current && setEnfonce(null), 220);
      }
      redessiner((x) => x + 1);
    };
    const ecran = new IntersectionObserver(([e]) => {
      clearInterval(minuterie);
      if (e.isIntersecting) {
        dernierEcran.current = performance.now();
        minuterie = window.setInterval(pas, PAS_MS);
      }
    });
    if (cadre.current) ecran.observe(cadre.current);
    return () => {
      clearInterval(minuterie);
      ecran.disconnect();
    };
  }, [s]);

  const presser = (bouton: Bouton) => {
    if (appui.current) return;
    appui.current = { bouton, debut: performance.now() };
    dernierAppui.current = performance.now();
    setEnfonce(bouton);
  };
  const relacher = () => {
    const a = appui.current;
    if (!a) return;
    appui.current = null;
    dernierAppui.current = performance.now();
    if (performance.now() - a.debut >= APPUI_LONG_MS) appuiLong(s, a.bouton);
    else appuiCourt(s, a.bouton);
    setEnfonce(null);
    redessiner((x) => x + 1);
  };

  return (
    <section className="cadre simu" ref={cadre} aria-labelledby="simu-titre">
      <h2 id="simu-titre">{t.titre}</h2>
      <p>{t.intro}</p>
      <div className="simu-plan">
        <div className="simu-boitier">
          <div className="lcd">
            <Lcd texte={lignes(s).join('')} titre={t.lcd} />
          </div>
          <div className="simu-boutons">
            {ORDRE.map((b) => (
              <button
                key={b}
                type="button"
                className={`poussoir poussoir-${b}${enfonce === b ? ' enfonce' : ''}`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  presser(b);
                }}
                onPointerUp={relacher}
                onPointerCancel={relacher}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    e.preventDefault();
                    presser(b);
                  }
                }}
                onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && relacher()}
                onBlur={relacher}
                onContextMenu={(e) => e.preventDefault()}
              >
                <span aria-hidden="true" />
                {t.boutons[b]}
              </button>
            ))}
          </div>
          <p className="simu-aide">
            <strong>{t.ecrans[s.ecran]}</strong>
            {t.aides[s.ecran]}
          </p>
        </div>
        <div className="simu-scene">
          <Maquette s={s} />
          <ul>
            {(['pompe', 'ventilateur', 'led'] as const).map((k) => (
              <li key={k} className={s[k] ? 'actif' : ''}>
                {t.etats[k]} <span>{s[k]} %</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="demo-source">{t.note}</p>
    </section>
  );
}
