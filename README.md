# PortFolio

Site portfolio de Lucas Olivet, en français et en anglais.
Outils : Astro (fabrique les pages), React (parties interactives), TypeScript.

## Lancer le site sur le Mac

Il faut Node.js 22.23.4 ou plus récent (`node -v` pour vérifier).

```sh
npm install     # une seule fois : télécharge les outils
npm run dev     # affiche le site sur http://localhost:4321
npm run build   # fabrique la version à publier, dans dist/
```

Les encadrés jaunes « À compléter » n'apparaissent qu'avec `npm run dev`.

## Ajouter un projet

1. Copier un fichier de `src/projets/`, par exemple `labo.ts`, et changer son contenu.
2. L'ajouter à la liste de `src/projets/index.ts`.

La fiche et les deux pages (FR et EN) se créent toutes seules.

## Ajouter une photo à un projet

Déposer l'image dans `public/photos/`, puis ajouter au fichier du projet :
`photo: '/photos/serre.jpg',`. Elle remplace le dessin.

## Où modifier quoi

| Quoi | Où |
| --- | --- |
| E-mail, LinkedIn, CV | `src/config.ts` |
| Textes d'un projet | `src/projets/` |
| Page « À propos » | `src/composants/APropos.tsx` |
| Expérience, formation, compétences | `src/composants/Accueil.tsx` |
| Boutons et titres | `src/i18n.ts` |
| Globe de l'accueil | `src/composants/Globe.tsx` |
| Couleurs et mise en page | `src/styles/global.css` |

## Règles

- Pas de lien vers un dépôt privé.
- BudgetSheets : seulement les données de `demo/`, jamais `donnees/`.
- Ne rien écrire qui ne soit pas vrai ou que je ne sache pas expliquer.

Police : DM Sans, licence SIL Open Font (`public/fonts/LICENCE-DMSans.txt`).
