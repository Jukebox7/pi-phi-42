import { JEUX } from './jeux.ts';
import type { Jeu } from './types.ts';

const PHI = (1 + Math.sqrt(5)) / 2;
const frac = (x: number) => x - Math.floor(x);

/** π × φ × (date + porte-bonheur) sert de graine à un vrai mélange des boules (mulberry32). */
export function grille(jeu: Jeu, dateISO: string, porteBonheur = 42) {
  const date = Number(dateISO.replaceAll('-', ''));
  let a = Math.floor(frac(Math.PI * PHI * (date + porteBonheur)) * 2 ** 32);
  const alea = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const piocher = (max: number, combien: number) => {
    const boules = Array.from({ length: max }, (_, i) => i + 1);
    return Array.from({ length: combien }, () => boules.splice(Math.floor(alea() * boules.length), 1)[0]!).sort((x, y) => x - y);
  };
  const { boules, bonus } = JEUX[jeu];
  return { numeros: piocher(boules, 5), bonus: piocher(bonus.max, bonus.combien) };
}
