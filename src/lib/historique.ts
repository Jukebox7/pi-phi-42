import type { Ancien, Historique, Tirage } from './types.ts';

const tri = (n: number[]) => [...n].sort((x, y) => x - y);
const jour = (iso: string) => Number(iso.replaceAll('-', ''));

export const dateAncien = (a: Ancien) => String(a[0]).replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');
export const numerosAncien = (a: Ancien) => a.slice(1, 6);
/** Chance ou étoiles ; vide pour un second tirage du Loto, qui n'en a pas. */
export const bonusAncien = (a: Ancien) => a.slice(6);
export const estSecondTirage = (a: Ancien) => a.length === 6;

/** Tous les tirages sous forme compacte, et les combinaisons de 5 numéros sorties plusieurs fois. */
export function historique(tirages: Tirage[]): Historique {
  const anciens = tirages.flatMap((t) => [
    [jour(t.d), ...tri(t.n), ...(t.e ? tri(t.e) : t.c === undefined ? [] : [t.c])],
    ...(t.n2 ? [[jour(t.d), ...tri(t.n2)]] : []),
  ]);
  const groupes = new Map<string, Ancien[]>();
  for (const a of anciens) {
    const cle = numerosAncien(a).join();
    groupes.set(cle, [...(groupes.get(cle) ?? []), a]);
  }
  return { anciens, doublons: [...groupes.values()].filter((g) => g.length > 1) };
}

/** Les tirages passés qui partagent le plus de numéros avec une grille, du plus ancien au plus récent. */
export function plusProches(anciens: Ancien[], numeros: number[]) {
  const miens = new Set(numeros);
  let communs = 0;
  let tirages: Ancien[] = [];
  for (const a of anciens) {
    const c = numerosAncien(a).filter((n) => miens.has(n)).length;
    if (c > communs) [communs, tirages] = [c, [a]];
    else if (c === communs) tirages.push(a);
  }
  return { communs, tirages };
}
