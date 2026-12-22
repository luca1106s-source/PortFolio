import { useMemo, useState } from 'react';
import { DUREE, compterAppuis, filtrer, signalBrut } from '../lib/antirebond';
import type { Langue } from '../projets/types';

const textes = {
  fr: {
    titre: 'Essayez le filtre',
    intro:
      "Un seul vrai appui se cache dans ce signal, au milieu des parasites. Réglez la durée pendant laquelle un changement doit tenir avant d’être accepté.",
    brut: 'Signal brut',
    filtre: 'Après le filtre',
    reglage: 'Durée du filtre',
    temps: 'Temps, en millisecondes',
    source: "Signal inventé pour la démonstration, ce n’est pas une mesure de la serre.",
    bilan: (n: number) => (n === 0 ? 'Aucun appui détecté' : n === 1 ? '1 appui détecté' : `${n} appuis détectés`),
    avis: (n: number) =>
      n > 1 ? 'Filtre trop court : des parasites passent.' : n === 1 ? 'Le bon compte.' : 'Filtre trop long : le vrai appui est perdu.',
  },
  en: {
    titre: 'Try the filter',
    intro:
      'This signal hides a single real press among the noise. Set how long a change has to hold before it is accepted.',
    brut: 'Raw signal',
    filtre: 'After the filter',
    reglage: 'Filter duration',
    temps: 'Time, in milliseconds',
    source: 'Signal made up for this demo, not a measurement from the greenhouse.',
    bilan: (n: number) => (n === 0 ? 'No press detected' : n === 1 ? '1 press detected' : `${n} presses detected`),
    avis: (n: number) =>
      n > 1 ? 'Filter too short: noise gets through.' : n === 1 ? 'The right count.' : 'Filter too long: the real press is lost.',
  },
};

const L = 660;
const px = (ms: number) => (ms / DUREE) * L;

function trace(signal: number[], haut: number, bas: number) {
  let d = `M0 ${signal[0] ? haut : bas}`;
  signal.forEach((s, i) => {
    if (i && s !== signal[i - 1]) d += `H${px(i).toFixed(1)}V${s ? haut : bas}`;
  });
  return `${d}H${L}`;
}

export default function DemoAntiRebond({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const [seuil, setSeuil] = useState(3);
  const brut = useMemo(signalBrut, []);
  const filtre = useMemo(() => filtrer(brut, seuil), [brut, seuil]);
  const n = compterAppuis(filtre);

  return (
    <section className="cadre demo" aria-labelledby="demo-titre">
      <h2 id="demo-titre">{t.titre}</h2>
      <p>{t.intro}</p>
      <div className="demo-oscillo">
        {[
          { nom: t.brut, signal: brut, classe: 'trace-brute' },
          { nom: t.filtre, signal: filtre, classe: 'trace-filtree' },
        ].map((v) => (
          <div key={v.classe}>
            <span>{v.nom}</span>
            <svg viewBox={`0 0 ${L} 70`} preserveAspectRatio="none" aria-hidden="true">
              {[50, 100, 150, 200].map((ms) => (
                <line key={ms} x1={px(ms)} x2={px(ms)} y1={0} y2={70} className="repere" />
              ))}
              <path d={trace(v.signal, 10, 60)} className={v.classe} />
            </svg>
          </div>
        ))}
        <div className="demo-axe" aria-hidden="true">
          {[0, 50, 100, 150, 200].map((ms) => (
            <span key={ms} style={{ left: `${(ms / DUREE) * 100}%` }}>{ms}</span>
          ))}
        </div>
        <p className="demo-legende">{t.temps}</p>
      </div>
      <div className="demo-reglage">
        <label htmlFor="seuil">
          {t.reglage} <output htmlFor="seuil">{seuil} ms</output>
        </label>
        <input id="seuil" type="range" min={1} max={70} value={seuil} onChange={(e) => setSeuil(Number(e.target.value))} />
        <p className={n === 1 ? 'demo-bilan juste' : 'demo-bilan'} aria-live="polite">
          <strong>{t.bilan(n)}</strong> {t.avis(n)}
        </p>
      </div>
      <p className="demo-source">{t.source}</p>
    </section>
  );
}
