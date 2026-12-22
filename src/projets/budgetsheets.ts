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
      "Le code reste privé, car il traite de vraies dépenses.",
    ],
    schema: {
      titre: 'Le trajet des données',
      entrees: ['Opérations bancaires, en lecture seule'],
      coeur: ['Python', 'GitHub Actions, chaque jour'],
      sorties: ['Classement automatique', 'Tableau de bord'],
    },
  },
  en: {
    resume: 'A budget tracker that updates itself every day.',
    but: [
      'BudgetSheets fetches bank transactions every day with read-only access, sorts them automatically and shows them in a dashboard.',
      'The code stays private because it handles real expenses.',
    ],
    schema: {
      titre: 'The path of the data',
      entrees: ['Bank transactions, read-only'],
      coeur: ['Python', 'GitHub Actions, daily'],
      sorties: ['Automatic sorting', 'Dashboard'],
    },
  },
  aCompleter: [
    'Ce que tu as fait et ce que tu sais expliquer.',
    'Une difficulté rencontrée et sa solution.',
    'Une capture du tableau de bord avec les données de demo/.',
  ],
};

export default projet;
