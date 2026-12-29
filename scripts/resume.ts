// Calcule au build le résumé livré au navigateur : statistiques, et numéros de chaque tirage sous forme compacte (sans les gagnants).
import fs from 'node:fs';
import { resumer } from '../src/lib/analyse.ts';
import { historique } from '../src/lib/historique.ts';
import { JEUX } from '../src/lib/jeux.ts';
import type { Jeu, Tirage } from '../src/lib/types.ts';

const lire = (jeu: Jeu) => JSON.parse(fs.readFileSync(new URL(`../data/${jeu}.json`, import.meta.url), 'utf8')) as Tirage[];
const sortie = Object.fromEntries((Object.keys(JEUX) as Jeu[]).map((j) => [j, { ...resumer(lire(j), JEUX[j].boules), ...historique(lire(j)) }]));
const dossier = new URL('../src/generated/', import.meta.url);
fs.mkdirSync(dossier, { recursive: true });
fs.writeFileSync(new URL('resume.json', dossier), JSON.stringify(sortie));
