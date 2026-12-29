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
