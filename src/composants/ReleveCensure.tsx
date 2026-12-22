import { useState } from 'react';
import type { Langue } from '../projets/types';

const textes = {
  fr: {
    titre: 'Pourquoi le code reste privé',
    texte: [
      'Le dépôt contient mes vraies opérations bancaires. Il reste donc privé, et je ne mets pas de lien vers lui.',
      'Le programme a un accès en lecture seule : il peut lire les opérations, pas déplacer d’argent. Et tout ce que vous voyez sur cette page est inventé.',
    ],
    releve: 'Mon relevé, version publique',
    aide: 'Vous pouvez toujours essayer de gratter.',
    barre: 'Montant censuré, essayer de le révéler',
    solde: 'Solde',
    reponses: ['Bien essayé', 'Toujours non', 'Secret bancaire', 'Presque !', 'Même ma banque hésite', 'Vous insistez', 'Joli réflexe', 'C’est non', 'Erreur 403'],
  },
  en: {
    titre: 'Why the code stays private',
    texte: [
      'The repository holds my real bank transactions. So it stays private, and I do not link to it.',
      'The program has read-only access: it can read transactions, not move money. And everything you see on this page is made up.',
    ],
    releve: 'My statement, public version',
    aide: 'You can always try to scratch it.',
    barre: 'Redacted amount, try to reveal it',
    solde: 'Balance',
    reponses: ['Nice try', 'Still no', 'Bank secrecy', 'So close!', 'Even my bank hesitates', 'You are persistent', 'Good reflexes', 'That is a no', 'Error 403'],
  },
};

// Largeur des caches, en pour cent : [libellé, montant]
const LIGNES = [[64, 72], [48, 90], [82, 58], [56, 80], [72, 66], [40, 94], [66, 70]];

function Cache({ large, nom, reponse, plus }: { large: number; nom: string; reponse: string | null; plus: () => void }) {
  return (
    <button type="button" className={reponse ? 'cache gratte' : 'cache'} style={{ width: `${reponse ? 100 : large}%` }} aria-label={reponse ?? nom} onClick={plus}>
      {reponse && <span>{reponse}</span>}
    </button>
  );
}

export default function ReleveCensure({ langue }: { langue: Langue }) {
  const t = textes[langue];
  const [grattes, setGrattes] = useState<Record<string, string>>({});
  const gratter = (cle: string) =>
    setGrattes((g) => (g[cle] ? g : { ...g, [cle]: t.reponses[Object.keys(g).length % t.reponses.length] }));

  return (
    <section className="cadre prive" aria-labelledby="prive-titre">
      <div>
        <h2 id="prive-titre">{t.titre}</h2>
        {t.texte.map((p) => <p key={p}>{p}</p>)}
      </div>
      <div className="releve-banque">
        <h3>{t.releve}</h3>
        <ul>
          {LIGNES.map(([a, b], i) => (
            <li key={i}>
              <span><Cache large={a} nom={t.barre} reponse={grattes[`a${i}`] ?? null} plus={() => gratter(`a${i}`)} /></span>
              <span><Cache large={b} nom={t.barre} reponse={grattes[`b${i}`] ?? null} plus={() => gratter(`b${i}`)} /></span>
            </li>
          ))}
          <li className="solde">
            <span>{t.solde}</span>
            <span><Cache large={100} nom={t.barre} reponse={grattes.s ?? null} plus={() => gratter('s')} /></span>
          </li>
        </ul>
        <p>{t.aide}</p>
      </div>
    </section>
  );
}
