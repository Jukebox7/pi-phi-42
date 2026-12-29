import type { Jeu } from '../lib/types.ts';

export function Bonus({ jeu, valeurs }: { jeu: Jeu; valeurs: number[] }) {
  return <>{jeu === 'loto' ? 'Chance' : 'Étoiles'} {valeurs.join(' et ')}</>;
}
