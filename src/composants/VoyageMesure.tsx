import { useCallback, useEffect, useRef, useState } from 'react';
import { MOUILLE, SEC, pourcentage } from '../lib/serre';
import { NB_ETAPES, dessinerVoyage } from '../lib/voyage';
import type { Langue } from '../projets/types';

const SEUIL = 40;
const TRAJET_S = 1.3;
const ARRET_S = 3.5;

interface Etape {
  lieu: string;
  moi: string;
  texte: string;
  code: string;
}

function mesure(terreSeche: boolean) {
  const brut = terreSeche ? 2460 : 1740;
  return { brut, volts: (brut * 3.3) / 4095, pour: pourcentage(brut, SEC, MOUILLE) };
}

function etapes(langue: Langue, seche: boolean): Etape[] {
  const { brut, volts, pour } = mesure(seche);
  const fr = langue === 'fr';
  const v = `${fr ? volts.toFixed(2).replace('.', ',') : volts.toFixed(2)} V`;
  const p = `${pour} %`;
  if (fr)
    return [
      { lieu: 'La terre', moi: seche ? 'terre sèche' : 'terre humide', texte: `Je nais ici, entre deux grains de terre${seche ? '. Il n’y a presque plus d’eau' : ', et il y a de l’eau partout'}. Devant moi, le capteur sent cette humidité et me transforme en tension.`, code: 'broche PA1, ADC1 canal 1' },
      { lieu: 'Le fil', moi: v, texte: 'Je suis une tension et je file vers le microcontrôleur. Plus la terre est mouillée, plus je suis petite. Je tremble un peu : les moteurs font des parasites.', code: 'HAL_ADC_Start(&hadc1);' },
      { lieu: 'L’ADC', moi: String(brut), texte: 'Le convertisseur me mesure et me range sur une marche, entre 0 et 4095. Je ne suis plus une tension, je suis un nombre de 12 bits.', code: 'uint32_t measure = HAL_ADC_GetValue(&hadc1);' },
      { lieu: 'La moyenne', moi: String(brut), texte: 'Je rejoins les 31 mesures d’avant moi. Ensemble, nous faisons la moyenne : si un parasite a déformé l’une de nous, il ne se voit presque plus.', code: 'sum += new_meas;  return sum / number;' },
      { lieu: 'Le pourcentage', moi: p, texte: `On me place entre deux repères : ${SEC} pour un sol sec, ${MOUILLE} pour un sol mouillé. J’ai enfin un sens pour un humain.`, code: 'humidity = humidity_percent(humidity_raw, dry_calibration, wet_calibration);' },
      { lieu: 'Le seuil', moi: `${p} ${seche ? '<' : '>'} ${SEUIL} %`, texte: seche ? 'Le moment de vérité. Je suis sous le seuil : la plante a soif. Je prends à gauche.' : 'Le moment de vérité. Je suis bien au-dessus du seuil : la plante n’a besoin de rien. Je prends à droite.', code: seche ? 'if (humidity < humidity_threshold) need_water = true;' : 'else if (humidity > humidity_threshold + HUMIDITY_HYSTERESIS) need_water = false;' },
      { lieu: 'La machine à états', moi: seche ? 'Arrosage' : 'Repos', texte: seche ? 'Je suis devenue une décision : arroser 3 secondes, puis attendre 30 secondes que la terre boive. Sans cette pause, on noierait la plante.' : 'Je suis devenue une décision : ne rien faire. La machine reste au repos, prête pour la prochaine mesure.', code: seche ? 'motor_pump_speed = MOTOR_SPEED_MAX;' : 'motor_pump_speed = MOTOR_STOP;' },
      { lieu: 'Le PWM', moi: seche ? '40 → 100 %' : '0 %', texte: seche ? 'Je redeviens électrique, en impulsions : mille par seconde. Je démarre à 40 % et je monte à 100 % en 0,3 seconde, pour ménager les piles.' : 'Le tunnel reste éteint. Aucune impulsion ne part vers le moteur.', code: 'motor_tick();  // TIM1, 1 kHz' },
      { lieu: 'La pompe', moi: seche ? 'de l’eau !' : 'silence', texte: seche ? 'La pompe tourne et je finis en eau, de retour vers la terre où je suis née. La prochaine mesure sera un peu plus humide que moi.' : 'La pompe ne bouge pas, et c’est exactement ce qu’il fallait. Une autre mesure part déjà derrière moi.', code: 'broche PA8 → pont en H → pompe' },
    ];
  return [
    { lieu: 'The soil', moi: seche ? 'dry soil' : 'moist soil', texte: `I am born here, between two grains of soil${seche ? '. There is hardly any water left' : ', with water all around'}. Ahead of me, the sensor feels this moisture and turns me into a voltage.`, code: 'pin PA1, ADC1 channel 1' },
    { lieu: 'The wire', moi: v, texte: 'I am a voltage, racing towards the microcontroller. The wetter the soil, the smaller I am. I shake a little: the motors make noise.', code: 'HAL_ADC_Start(&hadc1);' },
    { lieu: 'The ADC', moi: String(brut), texte: 'The converter measures me and puts me on a step, between 0 and 4095. I am no longer a voltage, I am a 12-bit number.', code: 'uint32_t measure = HAL_ADC_GetValue(&hadc1);' },
    { lieu: 'The average', moi: String(brut), texte: 'I join the 31 measurements before me. Together we form an average: if noise distorted one of us, it barely shows.', code: 'sum += new_meas;  return sum / number;' },
    { lieu: 'The percentage', moi: p, texte: `I am placed between two marks: ${SEC} for dry soil, ${MOUILLE} for wet soil. At last I mean something to a human.`, code: 'humidity = humidity_percent(humidity_raw, dry_calibration, wet_calibration);' },
    { lieu: 'The threshold', moi: `${p} ${seche ? '<' : '>'} ${SEUIL} %`, texte: seche ? 'The moment of truth. I am below the threshold: the plant is thirsty. I go left.' : 'The moment of truth. I am well above the threshold: the plant needs nothing. I go right.', code: seche ? 'if (humidity < humidity_threshold) need_water = true;' : 'else if (humidity > humidity_threshold + HUMIDITY_HYSTERESIS) need_water = false;' },
    { lieu: 'The state machine', moi: seche ? 'Watering' : 'Idle', texte: seche ? 'I have become a decision: water for 3 seconds, then wait 30 seconds while the soil drinks. Without that pause, the plant would drown.' : 'I have become a decision: do nothing. The machine stays idle, ready for the next measurement.', code: seche ? 'motor_pump_speed = MOTOR_SPEED_MAX;' : 'motor_pump_speed = MOTOR_STOP;' },
    { lieu: 'The PWM', moi: seche ? '40 → 100 %' : '0 %', texte: seche ? 'I am electric again, in pulses: a thousand per second. I start at 40% and climb to 100% in 0.3 seconds, to spare the batteries.' : 'The tunnel stays dark. No pulse leaves for the motor.', code: 'motor_tick();  // TIM1, 1 kHz' },
    { lieu: 'The pump', moi: seche ? 'water!' : 'silence', texte: seche ? 'The pump spins and I end up as water, heading back to the soil where I was born. The next measurement will be a little wetter than me.' : 'The pump does not move, and that is exactly right. Another measurement is already on its way behind me.', code: 'pin PA8 → H-bridge → pump' },
  ];
}

const textes = {
  fr: {
    titre: 'Dans la peau d’une mesure',
    intro: 'Vous êtes une mesure d’humidité. Suivez le chemin que vous prenez dans mon firmware, de la terre jusqu’à la pompe.',
    seche: 'Terre sèche', humide: 'Terre humide', choix: 'État de la terre',
    partir: 'Monter à bord', pause: 'Pause', reprendre: 'Reprendre', refaire: 'Refaire le voyage',
    avant: 'Étape précédente', apres: 'Étape suivante', suivi: 'Étapes du voyage',
    mots: { arroser: 'Arroser', repos: 'Repos', arrosage: 'Arrosage', pause: 'Pause', seuil: 'Seuil' },
  },
  en: {
    titre: 'Inside a measurement',
    intro: 'You are a moisture measurement. Follow the path you take through my firmware, from the soil to the pump.',
    seche: 'Dry soil', humide: 'Moist soil', choix: 'State of the soil',
    partir: 'Climb aboard', pause: 'Pause', reprendre: 'Resume', refaire: 'Travel again',
    avant: 'Previous step', apres: 'Next step', suivi: 'Steps of the journey',
    mots: { arroser: 'Water', repos: 'Idle', arrosage: 'Watering', pause: 'Pause', seuil: 'Threshold' },
  },
};

const adoucir = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

export default function VoyageMesure({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const toile = useRef<HTMLCanvasElement>(null);
  const [seche, setSeche] = useState(true);
  const [etape, setEtape] = useState(0);
  const [lance, setLance] = useState(false);
  const [parti, setParti] = useState(false);
  // Ce que lit la boucle de dessin, sans relancer React à chaque image.
  const vol = useRef({ s: 0, de: 0, vers: 0, trajet: 1, duree: TRAJET_S, arret: 0, temps: 0 });
  const reglages = useRef({ seche, lance, mots: t.mots });
  reglages.current = { seche, lance, mots: t.mots };

  const aller = useCallback((vers: number) => {
    const v = vol.current;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.de = calme ? vers : v.s;
    v.vers = vers;
    v.trajet = calme ? 1 : 0;
    v.duree = Math.min(2.25, TRAJET_S * Math.max(0.6, Math.abs(vers - v.s)));
    v.arret = 0;
    if (calme) v.s = vers;
    setEtape(vers);
  }, []);

  useEffect(() => {
    const c = toile.current?.getContext('2d');
    const el = toile.current;
    if (!c || !el) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
    let image = 0;
    let avant = 0;
    let visible = false;

    const boucle = (h: number) => {
      const dt = avant ? Math.min(0.1, (h - avant) / 1000) : 0;
      avant = h;
      const v = vol.current;
      const g = reglages.current;
      if (!calme.matches) v.temps += dt;
      if (v.trajet < 1) {
        v.trajet = Math.min(1, v.trajet + dt / v.duree);
        v.s = v.de + (v.vers - v.de) * adoucir(v.trajet);
      } else if (g.lance) {
        v.arret += dt;
        // On ne s'arrête jamais tout à fait : la caméra avance encore un peu.
        if (v.vers < NB_ETAPES - 1) v.s = v.vers + 0.07 * adoucir(Math.min(1, v.arret / ARRET_S));
        if (v.arret > ARRET_S) {
          if (v.vers < NB_ETAPES - 1) aller(v.vers + 1);
          else setLance(false);
        }
      }
      const m = mesure(g.seche);
      dessinerVoyage(c, el.clientWidth, el.clientHeight, { s: v.s, temps: v.temps, sec: g.seche, pour: m.pour, brut: m.brut, seuil: SEUIL, mots: g.mots });
      image = requestAnimationFrame(boucle);
    };
    const taille = new ResizeObserver(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * d);
      el.height = Math.round(el.clientHeight * d);
      c.setTransform(d, 0, 0, d, 0, 0);
    });
    const ecran = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(image);
      visible = e.isIntersecting;
      avant = 0;
      if (visible) image = requestAnimationFrame(boucle);
    });
    taille.observe(el);
    ecran.observe(el);
    return () => {
      cancelAnimationFrame(image);
      taille.disconnect();
      ecran.disconnect();
    };
  }, [aller]);

  const fini = etape === NB_ETAPES - 1 && !lance;
  const lecture = () => {
    if (lance) return setLance(false);
    if (!parti) {
      setParti(true);
      aller(1);
    } else if (fini) {
      vol.current.s = 0;
      aller(0);
    } else vol.current.arret = ARRET_S;
    setLance(true);
  };
  const choisir = (s: boolean) => {
    if (s === seche) return;
    setSeche(s);
    vol.current.s = 0;
    aller(0);
  };
  const sauter = (k: number) => {
    setParti(true);
    setLance(false);
    aller(k);
  };

  const liste = etapes(langue, seche);
  const e = liste[etape];

  return (
    <section className="cadre voyage" aria-labelledby="voyage-titre">
      <div className="voyage-tete">
        <div>
          <h2 id="voyage-titre">{t.titre}</h2>
          <p>{t.intro}</p>
        </div>
        <div className="voyage-choix" role="group" aria-label={t.choix}>
          <button type="button" aria-pressed={seche} onClick={() => choisir(true)}>{t.seche}</button>
          <button type="button" aria-pressed={!seche} onClick={() => choisir(false)}>{t.humide}</button>
        </div>
      </div>

      <div className="voyage-ecran">
        <canvas ref={toile} aria-hidden="true" />
        <p className="voyage-moi" aria-hidden="true">{e.moi}</p>
        {!parti && <button type="button" className="bouton voyage-partir" onClick={lecture}>{t.partir}</button>}
      </div>

      <ol className="voyage-suivi" aria-label={t.suivi}>
        {liste.map((x, i) => (
          <li key={x.lieu}>
            <button type="button" aria-current={i === etape ? 'step' : undefined} className={i < etape ? 'passee' : ''} onClick={() => sauter(i)}>
              <span aria-hidden="true" />
              {x.lieu}
            </button>
          </li>
        ))}
      </ol>

      <div className="voyage-recit">
        <div aria-live="polite">
          <h3>{e.lieu}</h3>
          <p>{e.texte}</p>
          <code>{e.code}</code>
        </div>
        <div className="voyage-commandes">
          <button type="button" className="rond" aria-label={t.avant} disabled={etape === 0} onClick={() => sauter(etape - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          {parti && (
            <button type="button" className="bouton" onClick={lecture}>
              {lance ? t.pause : fini ? t.refaire : t.reprendre}
            </button>
          )}
          <button type="button" className="rond" aria-label={t.apres} disabled={etape === NB_ETAPES - 1} onClick={() => sauter(etape + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
