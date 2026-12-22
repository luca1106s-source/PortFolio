import type { Projet } from './types';

// Ne jamais utiliser donnees/ : seulement les fausses données du dossier demo/.
const projet: Projet = {
  slug: 'budgetsheets',
  nom: { fr: 'BudgetSheets', en: 'BudgetSheets' },
  cadre: 'perso',
  technos: ['Python', 'GitHub Actions'],
  illustration: 'budget',
  fr: {
    resume: 'Un suivi de budget qui se met à jour tout seul chaque jour.',
    but: [
      'BudgetSheets récupère chaque jour les opérations bancaires en lecture seule, les classe automatiquement et les présente dans un tableau de bord.',
      'Il tourne tout seul grâce à GitHub Actions, un service qui lance le programme sans mon ordinateur.',
    ],
    noteLien: 'Code privé : le dépôt contient mes vraies données bancaires.',
  },
  en: {
    resume: 'A budget tracker that updates itself every day.',
    but: [
      'BudgetSheets fetches bank transactions every day with read-only access, sorts them automatically and shows them in a dashboard.',
      'It runs by itself thanks to GitHub Actions, a service that starts the program without my computer.',
    ],
    noteLien: 'Private code: the repository holds my real bank data.',
  },
};

export default projet;
