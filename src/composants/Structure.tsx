import { config } from '../config';
import { chemins, ui } from '../i18n';
import type { Langue } from '../projets/types';
import Note from './Note';

export function Entete({ langue, autreLangue }: { langue: Langue; autreLangue: string }) {
  const t = ui[langue];
  return (
    <header className="entete cadre">
      <a className="saut" href="#contenu">{t.allerContenu}</a>
      <a className="marque" href={chemins.accueil(langue)}>Lucas Olivet</a>
      <nav aria-label={t.menu}>
        <a href={`${chemins.accueil(langue)}#projets`}>{t.projets}</a>
        <a href={chemins.aPropos(langue)}>{t.aPropos}</a>
        <a href="#contact">{t.contact}</a>
        <a href={autreLangue} lang={langue === 'fr' ? 'en' : 'fr'} className="langue">{t.changerLangue}</a>
      </nav>
    </header>
  );
}

export function Pied({ langue, dev }: { langue: Langue; dev: boolean }) {
  const t = ui[langue];
  const manque: string[] = [];
  if (!config.cv[langue]) manque.push('Ton nouveau CV en PDF, sans adresse ni téléphone (src/config.ts).');
  return (
    <footer className="pied" id="contact">
      <div className="cadre">
        <div>
          <h2>{t.contact}</h2>
          <p>{t.contactPhrase}</p>
        </div>
        <ul>
          {config.email && <li><a href={`mailto:${config.email}`}>{config.email}</a></li>}
          {config.linkedin && <li><a href={config.linkedin}>LinkedIn</a></li>}
          {config.github && <li><a href={config.github}>GitHub</a></li>}
          {config.cv[langue] && <li><a href={config.cv[langue]!} download>{t.cv}</a></li>}
        </ul>
        <Note dev={dev} points={manque} />
      </div>
    </footer>
  );
}
