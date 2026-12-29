import { useState } from 'react';
import { Choix } from './composants/Choix.tsx';
import { Intuition } from './composants/Intuition.tsx';
import { Tournesol } from './composants/Tournesol.tsx';
import donnees from './generated/resume.json';
import { dateCourte, dateLongue, prochainTirage } from './lib/dates.ts';
import { grille } from './lib/grille.ts';
import { JEUX } from './lib/jeux.ts';
import type { Jeu, Resume, Tirage } from './lib/types.ts';

const RESUMES = donnees as unknown as Record<Jeu, Resume>;
type Vue = 'tirage' | 'formule';

const bonusDe = (t: Tirage) => t.e ?? [t.c!];

function Bonus({ jeu, valeurs }: { jeu: Jeu; valeurs: number[] }) {
  return <>{jeu === 'loto' ? 'Chance' : 'Étoiles'} {valeurs.join(' et ')}</>;
}

export function App() {
  const [jeu, setJeu] = useState<Jeu>('loto');
  const [vue, setVue] = useState<Vue>('tirage');
  const [choisi, setChoisi] = useState(42);
  const [date, setDate] = useState('');
  const [porteBonheur, setPorteBonheur] = useState(42);

  const resume = RESUMES[jeu];
  const dernier = resume.derniers[0]!;
  const dateGrille = date || prochainTirage(jeu);
  const g = grille(jeu, dateGrille, porteBonheur);
  const affiche = vue === 'tirage' ? { numeros: dernier.n, bonus: bonusDe(dernier) } : g;
  const detail = resume.numeros[choisi - 1]!;

  return (
    <>
      <header className="bg-ciel">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-8">
          <p className="text-2xl font-extrabold">π φ 42</p>
          <Choix nom="Jeu" options={{ loto: 'Loto', euromillions: 'EuroMillions' }} valeur={jeu} onChange={(j) => { setJeu(j); setDate(''); setChoisi((n) => Math.min(n, JEUX[j].boules)); }} />
        </div>
      </header>

      <main>
        <section className="overflow-x-clip bg-ciel">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:pt-6">
            <div>
              <h1 className="text-5xl leading-[1.05] sm:text-7xl lg:text-6xl xl:text-7xl">Les boules n’ont pas de mémoire</h1>
              <div className="mt-8"><Choix nom="Grille affichée" options={{ tirage: 'Dernier tirage', formule: 'Ma grille' }} valeur={vue} onChange={setVue} /></div>

              <div className="mt-6 lg:min-h-64">
                <div aria-live="polite">
                  <p className="text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">{affiche.numeros.join('\u2002')}</p>
                  <p className="mt-2 text-xl font-semibold"><Bonus jeu={jeu} valeurs={affiche.bonus} /></p>
                </div>
                {vue === 'tirage' ? (
                  <p className="mt-3 text-lg">
                    {dernier.s ? 'Super Loto' : JEUX[jeu].nom} du {dateLongue(dernier.d)}
                    {dernier.n2 && <span className="block">Second tirage : {dernier.n2.join(', ')}</span>}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 max-w-md text-lg">π × φ × (date + porte-bonheur) choisit les boules. Cette grille a autant de chances de gagner que n’importe quelle autre.</p>
                    <div className="mt-5 flex flex-wrap gap-4">
                      <label className="font-semibold">Date du tirage
                        <input type="date" value={dateGrille} onChange={(e) => setDate(e.target.value)} className="mt-1 block h-12 rounded-lg bg-white px-3 text-base font-normal" />
                      </label>
                      <label className="font-semibold">Porte-bonheur
                        <input type="number" inputMode="numeric" min={0} max={9999} value={porteBonheur} onChange={(e) => setPorteBonheur(Math.min(9999, Math.max(0, Math.trunc(Number(e.target.value)))))} className="mt-1 block h-12 w-28 rounded-lg bg-white px-3 text-base font-normal" />
                      </label>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <Tournesol boules={JEUX[jeu].boules} allumes={affiche.numeros} choisi={choisi} onChoisir={setChoisi} />
              <p className="mt-4 text-center text-lg" aria-live="polite">
                Le <strong>{choisi}</strong> est sorti {detail.sorties} fois depuis {resume.premier.slice(0, 4)}, la dernière le {dateLongue(detail.dernier)}.
              </p>
            </div>
          </div>
        </section>

        <Intuition jeu={jeu} resume={resume} />

        <section className="bg-coeur text-white">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
            <h2 className="text-3xl sm:text-4xl">Derniers tirages du {JEUX[jeu].nom}</h2>
            <ul className="mt-8 divide-y divide-white/20">
              {resume.derniers.map((t) => (
                <li key={t.d} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_1fr_10rem] sm:items-baseline">
                  <span className="text-graine">{dateCourte(t.d)}{t.s && ', Super Loto'}</span>
                  <span className="text-2xl font-bold tracking-tight tabular-nums">{t.n.join('\u2002')}</span>
                  <span><Bonus jeu={jeu} valeurs={bonusDe(t)} /></span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl space-y-3 px-5 py-12 leading-relaxed sm:px-8">
        <p>
          Calculs sur {new Intl.NumberFormat('fr-FR').format(resume.total)} tirages, du {dateLongue(resume.premier)} au {dateLongue(dernier.d)}, à partir des archives publiées par la FDJ. Seuls les résultats de la FDJ font foi. Site personnel, sans lien avec elle.
        </p>
        <p>Jouer comporte des risques : endettement, isolement, dépendance. Aide au 09 74 75 13 13 (appel non surtaxé) ou sur <a className="font-semibold underline underline-offset-4" href="https://www.joueurs-info-service.fr">joueurs-info-service.fr</a>. Interdit aux moins de 18 ans.</p>
      </footer>
    </>
  );
}
