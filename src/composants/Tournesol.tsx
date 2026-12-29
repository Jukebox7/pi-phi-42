import { useMemo, useRef, type KeyboardEvent } from 'react';

interface Props {
  boules: number;
  allumes: number[];
  choisi: number;
  onChoisir: (n: number) => void;
}

const ANGLE_OR = Math.PI * (3 - Math.sqrt(5));
const PETALES = Array.from({ length: 21 }, (_, i) => (i * 360) / 21);
/** Rayon du cœur, en % de la largeur totale. */
const COEUR = 36;

export function Tournesol({ boules, allumes, choisi, onChoisir }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const places = useMemo(
    () =>
      Array.from({ length: boules }, (_, i) => {
        const r = (COEUR - 4.2) * Math.sqrt((i + 0.5) / (boules - 0.5));
        return { left: `${50 + r * Math.cos(i * ANGLE_OR)}%`, top: `${50 + r * Math.sin(i * ANGLE_OR)}%` };
      }),
    [boules],
  );

  // Un seul arrêt de tabulation, puis les flèches pour parcourir les numéros
  const clavier = (e: KeyboardEvent) => {
    const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!pas) return;
    e.preventDefault();
    const suivant = ((choisi - 1 + pas + boules) % boules) + 1;
    onChoisir(suivant);
    refs.current[suivant - 1]?.focus();
  };

  return (
    <div className="@container relative left-1/2 aspect-square w-[122%] max-w-[38rem] -translate-x-1/2 sm:w-full" role="group" aria-label="Les numéros, disposés en tournesol" onKeyDown={clavier}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
        {[8.5, 0].map((decalage, rang) => (
          <g key={rang} className={rang ? 'fill-petale' : 'fill-[#f0a500]'}>
            {PETALES.map((a) => (
              <path key={a} d="M50 18 C43.5 13 44.5 4 50 .5 C55.5 4 56.5 13 50 18Z" transform={`rotate(${a + decalage} 50 50)`} />
            ))}
          </g>
        ))}
        <circle cx="50" cy="50" r={COEUR} className="fill-coeur" />
      </svg>
      {places.map((place, i) => {
        const n = i + 1;
        const allume = allumes.includes(n);
        return (
          <button
            key={n}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            style={place}
            tabIndex={n === choisi ? 0 : -1}
            aria-pressed={n === choisi}
            aria-label={`Numéro ${n}${allume ? ', dans la grille affichée' : ''}`}
            onClick={() => onChoisir(n)}
            className={`absolute flex size-[8.4cqw] -translate-1/2 items-center justify-center rounded-full text-[3.7cqw] font-bold tabular-nums transition-[background-color,color,scale] duration-300 aria-pressed:ring-[.5cqw] aria-pressed:ring-petale focus-visible:outline-white ${
              allume ? 'z-10 scale-115 bg-white text-encre' : 'text-graine hover:bg-white/15'
            }`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
