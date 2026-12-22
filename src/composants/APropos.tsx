import { ui } from '../i18n';
import type { Langue } from '../projets/types';

const textes: Record<Langue, { paragraphes: string[]; site: string; siteTitre: string }> = {
  fr: {
    paragraphes: [
      'Je suis élève ingénieur au CESI, en systèmes électriques et électroniques embarqués, et en alternance chez Weepiez à Toulouse.',
      'Ce qui me plaît le plus est la programmation en C, surtout sur microcontrôleur. Je vise donc un poste en logiciel embarqué / firmware.',
      'En dehors du firmware, je touche aussi au web et à la robotique.',
    ],
    siteTitre: 'Ce site',
    site: 'J’en ai défini le contenu et l’organisation. Le code a été écrit avec Claude, l’IA d’Anthropic, en Astro, React et TypeScript.',
  },
  en: {
    paragraphes: [
      'I am an engineering student at CESI, in embedded electrical and electronic systems, on a work-study placement at Weepiez in Toulouse.',
      'What I enjoy most is programming in C, especially on microcontrollers. That is why I am aiming for an embedded software / firmware role.',
      'Beyond firmware, I also work on web and robotics projects.',
    ],
    siteTitre: 'This site',
    site: 'I defined its content and structure. The code was written with Claude, Anthropic’s AI, using Astro, React and TypeScript.',
  },
};

export default function APropos({ langue }: { langue: Langue }) {
  const x = textes[langue];
  return (
    <article className="cadre page">
      <h1>{ui[langue].aPropos}</h1>
      <div className="texte texte-grand">{x.paragraphes.map((p) => <p key={p}>{p}</p>)}</div>
      <section className="texte">
        <h2>{x.siteTitre}</h2>
        <p>{x.site}</p>
      </section>
    </article>
  );
}
