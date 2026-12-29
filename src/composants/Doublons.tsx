import { pairesAttendues } from '../lib/analyse.ts';
import { dateLongue } from '../lib/dates.ts';
import { bonusAncien, dateAncien, estSecondTirage, numerosAncien } from '../lib/historique.ts';
import { JEUX } from '../lib/jeux.ts';
import type { Historique, Jeu } from '../lib/types.ts';
import { Bonus } from './Bonus.tsx';

const nb = (x: number, decimales = 0) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimales }).format(x);

export function Doublons({ jeu, historique }: { jeu: Jeu; historique: Historique }) {
  const { boules, nom } = JEUX[jeu];
  const { anciens, doublons } = historique;
  const seconds = anciens.some(estSecondTirage);

  return (
    <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8 sm:pb-28">
      <h2 className="max-w-3xl text-3xl leading-tight sm:text-5xl">Les mêmes 5 numéros sont‑ils déjà sortis deux fois ?</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed">
        {doublons.length ? `Oui, ${doublons.length === 1 ? 'une fois' : `${doublons.length} fois`}` : 'Non, pas encore'}, sur les {nb(anciens.length)} tirages du {nom}
        {seconds && ', seconds tirages compris'}. Le calcul en prévoit environ {nb(pairesAttendues(anciens.length, boules), 1)} : avec autant de tirages, une coïncidence
        devient probable, comme deux anniversaires le même jour dans une classe.
      </p>

      {doublons.length > 0 && (
        <ul className="mt-10 space-y-6">
          {doublons.map((groupe) => (
            <li key={groupe[0]!.join()} className="grid gap-x-6 gap-y-1 sm:grid-cols-[13rem_1fr] sm:items-baseline">
              <span className="text-2xl font-bold tracking-tight tabular-nums">{numerosAncien(groupe[0]!).join('\u2002')}</span>
              <ul>
                {groupe.map((a) => (
                  <li key={a.join()}>
                    {dateLongue(dateAncien(a))}, {estSecondTirage(a) ? 'second tirage' : <Bonus jeu={jeu} valeurs={bonusAncien(a)} />}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-8 max-w-2xl text-feuille">Une combinaison déjà sortie garde exactement les mêmes chances que les autres au prochain tirage.</p>
    </section>
  );
}
