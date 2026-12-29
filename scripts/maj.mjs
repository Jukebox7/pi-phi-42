// Mise à jour : télécharge les archives officielles, régénère data/, vérifie, et n'écrit que si tout est bon.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://www.sto.api.fdj.fr/anonymous/service-draw-info/v3/documentations/1a2b3c4d-9876-4562-b3fc-2c963f66a';
const ARCHIVES = {
  loto_201911: 'fp6', loto_201902: 'fo6', loto2017: 'fn6', nouveau_loto: 'fm6', loto: 'fl6',
  superloto_201907: 'fk6', superloto2017: 'fj6', nouveau_superloto: 'fi6', sloto: 'fh6',
  euromillions_202002: 'fe6', euromillions_201902: 'fd6', euromillions_4: 'fc6', euromillions_3: 'fb6', euromillions_2: 'fa9', euromillions: 'fa8',
};
const RACINE = path.resolve(import.meta.dirname, '..');
const TMP = path.join(RACINE, '.maj'), SRC = path.join(TMP, 'sources'), NEUF = path.join(TMP, 'data'), DATA = path.join(RACINE, 'data');
const lancer = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' });

fs.rmSync(TMP, { recursive: true, force: true });
for (const [nom, id] of Object.entries(ARCHIVES)) {
  const rep = await fetch(BASE + id, { signal: AbortSignal.timeout(60_000) });
  if (!rep.ok) throw new Error(`${nom} : la FDJ répond ${rep.status}`);
  const dossier = path.join(SRC, nom), zip = path.join(TMP, `${nom}.zip`);
  fs.mkdirSync(dossier, { recursive: true });
  fs.writeFileSync(zip, Buffer.from(await rep.arrayBuffer()));
  // Un seul fichier attendu, extrait sans chemin : rien d'autre ne peut être écrit
  lancer('unzip', '-qjo', zip, `${nom}.csv`, '-d', dossier);
}
lancer(process.execPath, path.join(RACINE, 'scripts/convertir.mjs'), SRC, NEUF);
lancer('python3', '-I', path.join(RACINE, 'scripts/verifier.py'), SRC, NEUF);

// Garde-fou : un tirage déjà publié ne peut ni disparaître ni changer de numéros
const cle = (t) => [t.d, t.t ?? '', t.n, t.c ?? t.k ?? t.e].join('|');
for (const f of fs.readdirSync(NEUF)) {
  const lire = (d) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
  const neuf = new Set(lire(NEUF).map(cle)), perdus = lire(DATA).filter((t) => !neuf.has(cle(t)));
  if (perdus.length) throw new Error(`${f} : ${perdus.length} tirage(s) déjà publiés ont changé, dont ${perdus[0].d}`);
}
fs.cpSync(NEUF, DATA, { recursive: true });
fs.rmSync(TMP, { recursive: true });
console.log('data/ est à jour');
