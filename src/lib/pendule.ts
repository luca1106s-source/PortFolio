// Un robot à deux roues simplifié : un pendule à l'envers posé sur des roues.
// Le régulateur regarde le robot 200 fois par seconde, la cadence prévue pour le
// firmware, et sa correction arrive un tour de boucle plus tard.

const DT = 1 / 1000;
const CADENCE = 200; // par seconde
const LONGUEUR = 0.13; // m, de l'axe des roues au centre de gravité (estimation)
const ACC_MAX = 14; // m/s²
const RETARD_MOTEUR = 0.015; // s
const CHUTE = 0.9; // rad : trop penché, on ne le rattrape plus
const AU_SOL = 1.45;

export interface Pendule {
  angle: number;
  vAngle: number;
  x: number;
  v: number;
  acc: number;
  commande: number;
  prochaine: number;
  horloge: number;
  dejaCalculee: number;
  tombe: boolean;
  auSol: number; // secondes depuis la chute
}

export const nouveauPendule = (): Pendule => ({
  angle: 0.05, vAngle: 0, x: 0, v: 0, acc: 0, commande: 0, prochaine: 0, horloge: 0, dejaCalculee: 0, tombe: false, auSol: 0,
});

export function pousser(p: Pendule, sens: number) {
  if (!p.tombe) p.vAngle += 4.4 * sens;
}

/** Avance d'une durée `dt`. */
export function avancerPendule(p: Pendule, dt: number) {
  for (let reste = dt; reste > 0; reste -= DT) {
    p.horloge += DT;
    if (p.tombe) {
      // Bousculé trop fort, il tombe ; il se relève tout seul peu après
      p.auSol += DT;
      if (p.auSol > 1.6) {
        p.angle *= 1 - 4 * DT;
        p.vAngle = p.v = p.acc = p.commande = p.dejaCalculee = 0;
        if (Math.abs(p.angle) < 0.06) {
          p.tombe = false;
          p.auSol = 0;
        }
        continue;
      }
      const s = Math.sign(p.angle);
      p.vAngle += 40 * Math.sin(p.angle) * DT;
      p.angle += p.vAngle * DT;
      if (Math.abs(p.angle) > AU_SOL) {
        p.angle = s * AU_SOL;
        p.vAngle *= -0.22;
      }
      p.v *= 0.995;
      p.x += p.v * DT;
      continue;
    }
    if (p.horloge >= p.prochaine) {
      p.prochaine = p.horloge + 1 / CADENCE;
      p.commande = p.dejaCalculee;
      const u = 28 * p.angle + 3 * p.vAngle + 2.5 * p.x + 4 * p.v;
      p.dejaCalculee = Math.max(-ACC_MAX, Math.min(ACC_MAX, u));
    }
    p.acc += ((p.commande - p.acc) * DT) / RETARD_MOTEUR;
    // Un vrai capteur et un vrai sol ne sont jamais parfaits : léger bruit
    const bruit = Math.sin(p.horloge * 5.1) * 0.5 + Math.sin(p.horloge * 11.7) * 0.5;
    p.vAngle += ((9.81 * Math.sin(p.angle) - p.acc * Math.cos(p.angle)) / LONGUEUR + bruit) * DT;
    p.angle += p.vAngle * DT;
    p.v += p.acc * DT;
    p.x += p.v * DT;
    if (Math.abs(p.angle) > CHUTE) p.tombe = true;
  }
}
