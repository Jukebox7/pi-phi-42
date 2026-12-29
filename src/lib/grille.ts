import { JEUX } from './jeux.ts';
import type { Jeu } from './types.ts';

const PHI = (1 + Math.sqrt(5)) / 2;
const frac = (x: number) => x - Math.floor(x);

/** Nombre de grilles proposées au plus pour un même tirage. */
export const MAX_GRILLES = 10;

export interface Grille {
  numeros: number[];
  bonus: number[];
}

/**
 * π × φ × (date + porte-bonheur) sert de graine à un vrai mélange des boules (mulberry32).
 * Les grilles suivantes continuent le même mélange : en demander davantage ne change pas les premières.
 * Deux grilles peuvent partager des numéros, mais ne sont jamais identiques.
 */
export function grilles(jeu: Jeu, dateISO: string, porteBonheur = 42, combien = 1): Grille[] {
  const date = Number(dateISO.replaceAll('-', ''));
  let a = Math.floor(frac(Math.PI * PHI * (date + porteBonheur)) * 2 ** 32);
  const alea = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const piocher = (max: number, nombre: number) => {
    const boules = Array.from({ length: max }, (_, i) => i + 1);
    return Array.from({ length: nombre }, () => boules.splice(Math.floor(alea() * boules.length), 1)[0]!).sort((x, y) => x - y);
  };
  const { boules, bonus } = JEUX[jeu];
  const vues = new Set<string>();
  const resultat: Grille[] = [];
  while (resultat.length < Math.min(MAX_GRILLES, Math.max(1, Math.trunc(combien) || 1))) {
    const g = { numeros: piocher(boules, 5), bonus: piocher(bonus.max, bonus.combien) };
    const cle = `${g.numeros}|${g.bonus}`;
    if (vues.has(cle)) continue;
    vues.add(cle);
    resultat.push(g);
  }
  return resultat;
}

export const grille = (jeu: Jeu, dateISO: string, porteBonheur = 42): Grille => grilles(jeu, dateISO, porteBonheur)[0]!;
