// Calcule au build le petit résumé livré au navigateur (l'historique complet n'est pas embarqué).
import fs from 'node:fs';
import { resumer } from '../src/lib/analyse.ts';
import { JEUX } from '../src/lib/jeux.ts';
import type { Jeu, Tirage } from '../src/lib/types.ts';

const lire = (jeu: Jeu) => JSON.parse(fs.readFileSync(new URL(`../data/${jeu}.json`, import.meta.url), 'utf8')) as Tirage[];
const sortie = Object.fromEntries((Object.keys(JEUX) as Jeu[]).map((j) => [j, resumer(lire(j), JEUX[j].boules)]));
const dossier = new URL('../src/generated/', import.meta.url);
fs.mkdirSync(dossier, { recursive: true });
fs.writeFileSync(new URL('resume.json', dossier), JSON.stringify(sortie));
