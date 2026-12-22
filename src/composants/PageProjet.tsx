import type { ReactNode } from 'react';
import { chemins, ui } from '../i18n';
import { projets } from '../projets';
import type { Langue, Projet, Textes } from '../projets/types';
import Note from './Note';
import Visuel from './Visuel';

function Schema({ schema, langue }: { schema: NonNullable<Textes['schema']>; langue: Langue }) {
  const t = ui[langue];
  return (
    <figure className="schema">
      <figcaption>{schema.titre}</figcaption>
      <div className="schema-plan">
        <div><h3>{t.entrees}</h3><ul>{schema.entrees.map((e) => <li key={e}>{e}</li>)}</ul></div>
        <div className="schema-coeur">{schema.coeur.map((c) => <span key={c}>{c}</span>)}</div>
        <div><h3>{t.sorties}</h3><ul>{schema.sorties.map((s) => <li key={s}>{s}</li>)}</ul></div>
      </div>
    </figure>
  );
}

/** `children` remplace le dessin en haut de la page. */
export function CorpsProjet({ projet, langue, dev, children }: { projet: Projet; langue: Langue; dev: boolean; children?: ReactNode }) {
  const t = ui[langue];
  const x = projet[langue];
  return (
    <>
      <header className="projet-tete">
        <div className="cadre">
          <div>
            <h1>{projet.nom[langue]}</h1>
            <p>{x.resume}</p>
            {!projet.lien && !projet.liens && x.noteLien && (
              <p className="verrou">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" /></svg>
                {x.noteLien}
              </p>
            )}
            {projet.liens && (
              <div className="actions">
                {projet.liens.map((l, i) => (
                  <a key={l.url} className={i ? 'bouton bouton-contour' : 'bouton'} href={l.url}>{l.texte[langue]}</a>
                ))}
                {x.noteLien && <span>{x.noteLien}</span>}
              </div>
            )}
            {projet.lien && (
              <div className="actions">
                <a className="bouton" href={projet.lien}>{x.lien}</a>
                {x.noteLien && <span>{x.noteLien}</span>}
              </div>
            )}
          </div>
          {children ?? <Visuel projet={projet} />}
        </div>
      </header>

      <div className="cadre">
      <dl className="releve projet-infos">
        {projet.etat && <div><dt>{t.etat}</dt><dd>{t.etats[projet.etat]}</dd></div>}
        {projet.cadre && <div><dt>{t.cadre}</dt><dd>{t.cadres[projet.cadre]}</dd></div>}
        <div><dt>{t.technologies}</dt><dd>{projet.technos.join(', ')}</dd></div>
      </dl>

      <Note dev={dev} points={projet.aCompleter} />

      <section className="texte">
        <h2>{t.but}</h2>
        {x.but.map((p) => <p key={p}>{p}</p>)}
      </section>

      {x.role && (
        <section className="texte">
          <h2>{t.role}</h2>
          <ul className="liste">{x.role.map((p) => <li key={p}>{p}</li>)}</ul>
          {x.equipe && <p className="discret">{x.equipe}</p>}
        </section>
      )}

      {projet.photosTitre && <h2 className="photos-titre">{projet.photosTitre[langue]}</h2>}
      {projet.photos && (
        <div className={`photos photos-${projet.photos.length}`}>
          {projet.photos.map((p) => (
            <figure key={p.src}>
              <img src={p.src} width={p.largeur} height={p.hauteur} alt="" loading="lazy" />
              <figcaption>{p.legende[langue]}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {x.schema && <Schema schema={x.schema} langue={langue} />}

      </div>
    </>
  );
}

export function Difficultes({ projet, langue }: { projet: Projet; langue: Langue }) {
  const t = ui[langue];
  return (
    <div className="cadre">
      {projet[langue].difficultes?.map((d) => (
        <section className="texte" key={d.titre}>
          <h2>{d.titre}</h2>
          <h3>{t.probleme}</h3>
          <p>{d.probleme}</p>
          <h3>{t.solution}</h3>
          <p>{d.solution}</p>
          {d.etapes && <ol>{d.etapes.map((e) => <li key={e}>{e}</li>)}</ol>}
          {d.resultat && (
            <>
              <h3>{t.resultat}</h3>
              <p>{d.resultat}</p>
            </>
          )}
        </section>
      ))}
    </div>
  );
}

export function Avancement({ projet, langue }: { projet: Projet; langue: Langue }) {
  const a = projet[langue].avancement;
  if (!a) return null;
  const t = ui[langue];
  return (
    <section className="cadre avancement">
      <h2>{a.titre}</h2>
      <div>
        <div><h3>{t.fait}</h3><ul>{a.fait.map((p) => <li key={p}>{p}</li>)}</ul></div>
        <div className="reste"><h3>{t.reste}</h3><ul>{a.reste.map((p) => <li key={p}>{p}</li>)}</ul></div>
      </div>
    </section>
  );
}

export function AutresProjets({ actuel, langue }: { actuel: string; langue: Langue }) {
  return (
    <nav className="cadre section autres" aria-labelledby="autres-titre">
      <h2 id="autres-titre">{ui[langue].autres}</h2>
      <ul>
        {projets.filter((p) => p.slug !== actuel).map((p) => (
          <li key={p.slug}><a href={chemins.projet(langue, p.slug)}>{p.nom[langue]}</a></li>
        ))}
      </ul>
    </nav>
  );
}
