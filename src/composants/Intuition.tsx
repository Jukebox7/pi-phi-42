import { margeHasard, probaNumero, probaRepetition } from '../lib/analyse.ts';
import { JEUX } from '../lib/jeux.ts';
import type { Jeu, Resume } from '../lib/types.ts';

const pct = (x: number, decimales = 1) =>
  new Intl.NumberFormat('fr-FR', { style: 'percent', minimumFractionDigits: decimales, maximumFractionDigits: decimales }).format(x);
const nb = (x: number) => new Intl.NumberFormat('fr-FR').format(x);
/** Échelle du graphique : 0 à 12,5 %. */
const MAX = 0.125;
const largeur = (x: number) => `${(x / MAX) * 100}%`;

export function Intuition({ jeu, resume }: { jeu: Jeu; resume: Resume }) {
  const { boules, nom } = JEUX[jeu];
  const p = probaNumero(boules);
  const lignes = resume.tranches.map((t) => ({ ...t, taux: t.sorties / t.essais, marge: margeHasard(p, t.essais) }));
  const dedans = lignes.filter((l) => Math.abs(l.taux - p) <= l.marge).length;
  const rep = resume.repetitions;

  return (
    <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
      <h2 className="max-w-3xl text-3xl leading-tight sm:text-5xl">Un numéro déjà sorti a-t-il moins de chances de ressortir ?</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed">
        Non. Avant chaque tirage du {nom}, on regarde depuis combien de temps chaque numéro n’est pas sorti, puis s’il sort.
        Si les boules avaient une mémoire, les barres ne seraient pas toutes aussi longues.
      </p>

      <table className="mt-12 block w-full">
        <caption className="sr-only">Chances de sortir selon la dernière sortie du numéro, {nom}</caption>
        <thead className="mb-5 block">
          <tr className="flex justify-between gap-4 font-bold"><th scope="col" className="text-left">Dernière sortie du numéro</th><th scope="col" className="text-right">Il ressort dans</th></tr>
        </thead>
        <tbody className="block space-y-4">
          {lignes.map((l) => (
            <tr key={l.libelle} className="grid items-center gap-x-6 gap-y-1 sm:grid-cols-[13rem_1fr]" title={`${nb(l.sorties)} sorties sur ${nb(l.essais)} occasions`}>
              <th scope="row" className="text-left font-medium">{l.libelle}</th>
              <td className="flex items-center gap-4">
                <span className="relative block h-9 flex-1" aria-hidden="true">
                  <span className="absolute inset-y-0 left-0 rounded-r-md bg-petale transition-[width] duration-500" style={{ width: largeur(l.taux) }} />
                  <span className="absolute inset-y-0 bg-feuille/25" style={{ left: largeur(p - l.marge), width: largeur(2 * l.marge) }} />
                  <span className="absolute -inset-y-2 w-0.5 -translate-x-1/2 bg-feuille" style={{ left: largeur(p) }} />
                </span>
                <span className="w-16 text-right text-lg font-bold tabular-nums">{pct(l.taux)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 max-w-2xl text-feuille">
        Le trait vert marque la théorie : 5 boules sur {boules}, soit {pct(p)}. La zone claire montre où le pur hasard tombe 95 % du temps.
        {' '}{dedans === lignes.length ? `Les ${lignes.length} barres s’y arrêtent.` : `${dedans} barres sur ${lignes.length} s’y arrêtent ; un écart de temps en temps est normal.`}
      </p>

      <p className="mt-14 max-w-3xl text-2xl leading-snug font-semibold text-pretty sm:text-3xl">
        Dans {pct(rep.tirages / rep.total)} des tirages, au moins un numéro du tirage précédent est ressorti. Le calcul en prévoit {pct(probaRepetition(boules))}.
      </p>
    </section>
  );
}
