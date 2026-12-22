// Même principe que button_tick() dans la serre : une lecture par milliseconde,
// et un changement validé seulement s’il tient `seuil` lectures de suite.
export function filtrer(brut: number[], seuil: number): number[] {
  let valide = 1; // pull-up : l’état de repos est haut
  let compteur = 0;
  return brut.map((lecture) => {
    if (lecture === valide) compteur = 0;
    else if (++compteur >= seuil) {
      valide = lecture;
      compteur = 0;
    }
    return valide;
  });
}

export function compterAppuis(signal: number[]): number {
  let avant = 1;
  let appuis = 0;
  for (const s of signal) {
    if (avant === 1 && s === 0) appuis++;
    avant = s;
  }
  return appuis;
}

// Signal inventé pour la démonstration : [début, durée] des passages à l’état bas, en ms.
const PARASITES = [[14, 2], [31, 5], [47, 1], [172, 7], [186, 2]];
const APPUI = [[80, 2], [84, 3], [89, 60], [151, 2]]; // rebonds, appui, rebond

export const DUREE = 220;

export function signalBrut(): number[] {
  const s = new Array<number>(DUREE).fill(1);
  for (const [debut, duree] of [...PARASITES, ...APPUI]) s.fill(0, debut, debut + duree);
  return s;
}
