export type Jeu = 'loto' | 'euromillions';

/** Un tirage tel que stocké dans data/*.json (voir docs/DONNEES.md). */
export interface Tirage {
  d: string;
  n: number[];
  c?: number;
  e?: number[];
  s?: 1;
  n2?: number[];
}

/**
 * Un tirage passé, compact : jour (AAAAMMJJ), les 5 numéros triés, puis la Chance ou les étoiles.
 * Un second tirage du Loto n'a que 6 valeurs.
 */
export type Ancien = number[];

export interface Historique {
  anciens: Ancien[];
  /** Groupes de tirages ayant exactement les mêmes 5 numéros. */
  doublons: Ancien[][];
}

export interface Tranche {
  libelle: string;
  /** Nombre de fois où un numéro était dans cette situation avant un tirage. */
  essais: number;
  /** Nombre de fois où il est effectivement sorti. */
  sorties: number;
}

export interface Resume {
  total: number;
  premier: string;
  derniers: Tirage[];
  numeros: { sorties: number; dernier: string; ecart: number }[];
  tranches: Tranche[];
  /** Part des tirages partageant au moins un numéro avec le précédent. */
  repetitions: { tirages: number; total: number };
}
