// Usage : node convertir.mjs <dossier des archives décompressées> <dossier de sortie>
import fs from 'node:fs'; import path from 'node:path';
const [,, SRC, OUT] = process.argv;
const lire = (nom) => {
  const f = path.join(SRC, nom, nom + '.csv'), buf = fs.readFileSync(f);
  let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { t = new TextDecoder('windows-1252').decode(buf); }
  const [h, ...l] = t.split(/\r?\n/).filter((x) => x.trim());
  const cols = h.split(';').map((c) => c.trim());
  return l.map((x) => { const v = x.split(';'); const o = {}; cols.forEach((c, i) => { if (c && !(c in o)) o[c] = (v[i] ?? '').trim(); }); return o; });
};
const date = (s) => {
  let m;
  if ((m = /^(\d{4})(\d\d)(\d\d)$/.exec(s))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s))) return `${m[3]}-${m[2]}-${m[1]}`;
  if ((m = /^(\d\d)\/(\d\d)\/(\d\d)$/.exec(s))) return `20${m[3]}-${m[2]}-${m[1]}`;
  throw new Error('Date inconnue : ' + s);
};
const ent = (s) => { if (!/^\d+$/.test(s ?? '')) throw new Error('Entier attendu : ' + JSON.stringify(s)); return +s; };
const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
const tri = (a) => a.sort((x, y) => x - y);
const ordre = (a, b) => a.d.localeCompare(b.d) || (a.t ?? 0) - (b.t ?? 0);

const loto = [];
for (const [nom, rangs, sup] of [['nouveau_loto', 6], ['loto2017', 9], ['loto_201902', 9], ['loto_201911', 9], ['nouveau_superloto', 6, 1], ['superloto2017', 9, 1], ['superloto_201907', 9, 1]])
  for (const r of lire(nom)) {
    const o = { d: date(r.date_de_tirage), n: tri(suite(5, (i) => ent(r[`boule_${i}`]))), c: ent(r.numero_chance), g: suite(rangs, (i) => ent(r[`nombre_de_gagnant_au_rang${i}`])) };
    if (sup) o.s = 1;
    if (r.boule_1_second_tirage) o.n2 = tri(suite(5, (i) => ent(r[`boule_${i}_second_tirage`])));
    loto.push(o);
  }
const ancien = [];
for (const [nom, sup] of [['loto'], ['sloto', 1]])
  for (const r of lire(nom)) {
    const o = { d: date(r.date_de_tirage), n: tri(suite(6, (i) => ent(r[`boule_${i}`]))), k: ent(r.boule_complementaire), g: suite(7, (i) => ent(r[`nombre_de_gagnant_au_rang${i}`])) };
    if (r['1er_ou_2eme_tirage']) o.t = ent(r['1er_ou_2eme_tirage']);
    if (sup) o.s = 1;
    ancien.push(o);
  }
const euro = [];
for (const [nom, rangs, suf] of [['euromillions', 12, ''], ['euromillions_2', 13, ''], ['euromillions_3', 13, ''], ['euromillions_4', 13, '_Euro_Millions'], ['euromillions_201902', 13, '_Euro_Millions'], ['euromillions_202002', 13, '_Euro_Millions']])
  for (const r of lire(nom)) {
    const g = (z) => suite(rangs, (i) => ent(r[`nombre_de_gagnant_au_rang${i}${suf}_en_${z}`]));
    const fr = g('france'), eu = g('europe');
    // Europe < France est impossible : donnée source absente, on met null plutôt qu'un faux chiffre
    euro.push({ d: date(r.date_de_tirage), n: tri(suite(5, (i) => ent(r[`boule_${i}`]))), e: tri([ent(r.etoile_1), ent(r.etoile_2)]), g: eu.some((x, i) => x < fr[i]) ? null : eu, gf: fr });
  }
// Corrections manuelles, sourcées dans corrections.json (marquées x: 1 dans les JSON)
const corr = JSON.parse(fs.readFileSync(new URL('./corrections.json', import.meta.url), 'utf8'));
for (const [liste, cs] of [[loto, corr.loto], [euro, corr.euromillions]])
  for (const { tirage } of cs) {
    const i = liste.findIndex((x) => x.d === tirage.d);
    if (i < 0) liste.push(tirage); else liste[i] = tirage;
  }
fs.mkdirSync(OUT, { recursive: true });
for (const [n, a] of Object.entries({ 'loto.json': loto, 'loto-ancien.json': ancien, 'euromillions.json': euro })) {
  fs.writeFileSync(path.join(OUT, n), '[\n' + a.sort(ordre).map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
  console.log(n, a.length, a[0].d, a.at(-1).d);
}
