// Tes coordonnées. Tant qu’une valeur vaut null, rien ne s’affiche sur le site.
// CV : pour le mettre à jour, remplace les PDF dans public/ en gardant le même nom.
// Jamais de version avec téléphone ou adresse : tout ce qui est dans public/ est visible en ligne.
export const config: {
  email: string | null;
  linkedin: string | null;
  github: string | null;
  cv: { fr: string | null; en: string | null };
} = {
  email: 'luca1106s@gmail.com',
  linkedin: 'https://www.linkedin.com/in/lucas-olivet-96a0ab265/',
  github: 'https://github.com/luca1106s-source',
  cv: { fr: '/cv-lucas-olivet-fr.pdf', en: '/cv-lucas-olivet-en.pdf' },
};
