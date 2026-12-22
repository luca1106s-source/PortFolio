import { useEffect, useRef, useState } from 'react';
import { chargerThree, creerMaquette } from '../lib/guily3d';
import type { Maquette } from '../lib/guily3d';
import { avancerPendule, nouveauPendule, pousser } from '../lib/pendule';
import type { Langue, Projet } from '../projets/types';
import Visuel from './Visuel';

const textes = {
  fr: { robot: 'Le robot Le Guily en 3D, en train de s’équilibrer', aide: 'Glissez pour tourner, cliquez pour le pousser.' },
  en: { robot: 'The Le Guily robot in 3D, balancing', aide: 'Drag to turn, click to push it.' },
};

/** Le robot en 3D, en haut de la page. Le dessin reste si la 3D ne se charge pas. */
export default function RobotEntete({ langue, projet }: { langue: Langue; projet: Projet }) {
  const t = textes[langue];
  const toile = useRef<HTMLCanvasElement>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    const cv = toile.current;
    if (!cv) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = nouveauPendule();
    let maquette: Maquette | null = null;
    let image = 0;
    let avant = 0;
    let ferme = false;
    let sens = 1;
    const boucle = (ms: number) => {
      const dt = avant ? Math.min(0.05, (ms - avant) / 1000) : 0;
      avant = ms;
      if (!calme) avancerPendule(p, dt);
      const cycle = (ms / 1000) % 22;
      maquette?.dessiner(ms / 1000, { angle: calme ? 0 : (p.angle * 180) / Math.PI, x: calme ? 0 : p.x * 1000, bras: !calme && cycle > 6 && cycle < 10 ? 1 : 0 });
      image = requestAnimationFrame(boucle);
    };
    const ecran = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(image);
      avant = 0;
      if (e.isIntersecting) image = requestAnimationFrame(boucle);
    });
    const taille = new ResizeObserver(() => maquette?.taille());
    chargerThree()
      .then(() => {
        if (ferme) return;
        maquette = creerMaquette(cv, calme, () => pousser(p, (sens = -sens)));
        taille.observe(cv);
        ecran.observe(cv);
        setPret(true);
      })
      .catch(() => {}); // pas de réseau ou pas de WebGL : le dessin suffit
    return () => {
      ferme = true;
      cancelAnimationFrame(image);
      ecran.disconnect();
      taille.disconnect();
      maquette?.fermer();
    };
  }, []);

  return (
    <div className="robot-entete">
      {!pret && <Visuel projet={projet} dessin />}
      <canvas ref={toile} role="img" aria-label={t.robot} style={{ visibility: pret ? 'visible' : 'hidden' }} />
      <p>{pret && t.aide}</p>
    </div>
  );
}
