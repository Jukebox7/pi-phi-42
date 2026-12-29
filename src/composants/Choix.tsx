interface Props<T extends string> {
  nom: string;
  options: Record<T, string>;
  valeur: T;
  onChange: (valeur: T) => void;
}

/** Boutons radio natifs : navigation au clavier et lecteurs d'écran gérés par le navigateur. */
export function Choix<T extends string>({ nom, options, valeur, onChange }: Props<T>) {
  return (
    <fieldset className="inline-flex rounded-full bg-white p-1">
      <legend className="sr-only">{nom}</legend>
      {(Object.entries(options) as [T, string][]).map(([cle, libelle]) => (
        <label key={cle} className="flex min-h-10 cursor-pointer items-center rounded-full px-4 font-semibold transition-colors has-checked:bg-encre has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-feuille">
          <input type="radio" name={nom} className="sr-only" checked={valeur === cle} onChange={() => onChange(cle)} />
          {libelle}
        </label>
      ))}
    </fieldset>
  );
}
