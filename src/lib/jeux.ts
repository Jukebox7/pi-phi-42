import type { Jeu } from './types.ts';

interface Regle {
  nom: string;
  boules: number;
  /** Numéro Chance ou étoiles. */
  bonus: { nom: string; max: number; combien: number };
  /** Jours de tirage, 0 = dimanche. */
  jours: number[];
}

export const JEUX: Record<Jeu, Regle> = {
  loto: { nom: 'Loto', boules: 49, bonus: { nom: 'Chance', max: 10, combien: 1 }, jours: [1, 3, 6] },
  euromillions: { nom: 'EuroMillions', boules: 50, bonus: { nom: 'étoiles', max: 12, combien: 2 }, jours: [2, 5] },
};
