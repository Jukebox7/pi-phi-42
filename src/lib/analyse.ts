import type { Resume, Tirage } from './types.ts';

const BORNES: [min: number, max: number, libelle: string][] = [
  [1, 1, 'Au tirage précédent'],
  [2, 3, 'Il y a 2 ou 3 tirages'],
  [4, 6, 'Il y a 4 à 6 tirages'],
  [7, 10, 'Il y a 7 à 10 tirages'],
  [11, 20, 'Il y a 11 à 20 tirages'],
  [21, 30, 'Il y a 21 à 30 tirages'],
  [31, Infinity, 'Il y a plus de 30 tirages'],
];

export function resumer(tirages: Tirage[], boules: number): Resume {
  const vu = new Array<number>(boules + 1).fill(-1);
  const sorties = new Array<number>(boules + 1).fill(0);
  const tranches = BORNES.map(([, , libelle]) => ({ libelle, essais: 0, sorties: 0 }));
  let repetitions = 0;

  tirages.forEach((t, i) => {
    const sortis = new Set(t.n);
    for (let n = 1; n <= boules; n++) {
      const derniere = vu[n]!;
      if (derniere >= 0) {
        const ecart = i - derniere;
        const tranche = tranches[BORNES.findIndex(([min, max]) => ecart >= min && ecart <= max)]!;
        tranche.essais++;
        if (sortis.has(n)) tranche.sorties++;
      }
    }
    if (i > 0 && t.n.some((n) => vu[n] === i - 1)) repetitions++;
    for (const n of t.n) {
      vu[n] = i;
      sorties[n]!++;
    }
  });

  return {
    total: tirages.length,
    premier: tirages[0]!.d,
    derniers: tirages.slice(-8).reverse().map(({ d, n, c, e, s, n2 }) => ({ d, n, c, e, s, n2 })),
    numeros: Array.from({ length: boules }, (_, i) => ({
      sorties: sorties[i + 1]!,
      dernier: tirages[vu[i + 1]!]!.d,
      ecart: tirages.length - 1 - vu[i + 1]!,
    })),
    tranches,
    repetitions: { tirages: repetitions, total: tirages.length - 1 },
  };
}

/** Probabilité qu'un numéro donné sorte à un tirage de 5 boules. */
export const probaNumero = (boules: number) => 5 / boules;

/** Probabilité qu'au moins un des 5 numéros du tirage précédent ressorte. */
export function probaRepetition(boules: number) {
  let aucun = 1;
  for (let i = 0; i < 5; i++) aucun *= (boules - 5 - i) / (boules - i);
  return 1 - aucun;
}

/** Nombre de paires de tirages identiques (5 numéros) que le hasard seul fait attendre : le paradoxe des anniversaires. */
export function pairesAttendues(tirages: number, boules: number) {
  let combinaisons = 1;
  for (let i = 0; i < 5; i++) combinaisons = (combinaisons * (boules - i)) / (i + 1);
  return (tirages * (tirages - 1)) / 2 / combinaisons;
}

/** Demi-largeur de l'intervalle où le pur hasard tombe 95 % du temps. */
export const margeHasard = (p: number, essais: number) => 1.96 * Math.sqrt((p * (1 - p)) / essais);
