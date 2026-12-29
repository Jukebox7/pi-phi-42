import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pairesAttendues, probaRepetition, resumer } from './analyse.ts';
import { prochainTirage } from './dates.ts';
import { grille, grilles, MAX_GRILLES } from './grille.ts';
import { bonusAncien, dateAncien, estSecondTirage, historique, plusProches } from './historique.ts';

test('la grille du 31 décembre 2026 reste celle de la formule d’origine', () => {
  assert.deepEqual(grille('loto', '2026-12-31'), { numeros: [4, 20, 28, 30, 43], bonus: [7] });
});

test('une grille EuroMillions respecte les règles', () => {
  for (let i = 0; i < 500; i++) {
    const g = grille('euromillions', '2027-01-01', i);
    assert.equal(new Set(g.numeros).size, 5);
    assert.equal(new Set(g.bonus).size, 2);
    assert.ok(Math.max(...g.numeros) <= 50 && Math.max(...g.bonus) <= 12 && Math.min(...g.numeros, ...g.bonus) >= 1);
  }
});

test('plusieurs grilles : toutes différentes, et en demander plus ne change pas les premières', () => {
  for (const jeu of ['loto', 'euromillions'] as const) {
    for (let i = 0; i < 200; i++) {
      const dix = grilles(jeu, '2027-01-02', i, 10);
      assert.equal(new Set(dix.map((g) => `${g.numeros}|${g.bonus}`)).size, 10);
      assert.deepEqual(grilles(jeu, '2027-01-02', i, 3), dix.slice(0, 3));
      assert.deepEqual(grille(jeu, '2027-01-02', i), dix[0]);
    }
  }
});

test('le nombre de grilles est borné', () => {
  assert.equal(grilles('loto', '2027-01-02', 42, 0).length, 1);
  assert.equal(grilles('loto', '2027-01-02', 42, NaN).length, 1);
  assert.equal(grilles('loto', '2027-01-02', 42, 2.9).length, 2);
  assert.equal(grilles('loto', '2027-01-02', 42, 500).length, MAX_GRILLES);
});

test('écarts et répétitions sur un cas calculé à la main', () => {
  const r = resumer([{ d: '2020-01-01', n: [1, 2] }, { d: '2020-01-02', n: [2, 3] }, { d: '2020-01-03', n: [1, 3] }], 3);
  assert.deepEqual(r.tranches[0], { libelle: 'Au tirage précédent', essais: 4, sorties: 2 });
  assert.deepEqual(r.tranches[1], { libelle: 'Il y a 2 ou 3 tirages', essais: 1, sorties: 1 });
  assert.deepEqual(r.repetitions, { tirages: 2, total: 2 });
  assert.deepEqual(r.numeros[1], { sorties: 2, dernier: '2020-01-02', ecart: 1 });
});

test('probabilité théorique de répétition', () => {
  assert.equal(probaRepetition(49).toFixed(4), '0.4305');
});

test('historique compact, doublons et tirages les plus proches', () => {
  const h = historique([
    { d: '2020-01-01', n: [1, 2, 3, 4, 5], c: 7 },
    { d: '2020-01-04', n: [10, 20, 30, 40, 49], c: 1, n2: [5, 4, 3, 2, 1] },
    { d: '2020-01-06', n: [1, 2, 3, 4, 6], c: 2 },
  ]);
  assert.deepEqual(h.anciens, [[20200101, 1, 2, 3, 4, 5, 7], [20200104, 10, 20, 30, 40, 49, 1], [20200104, 1, 2, 3, 4, 5], [20200106, 1, 2, 3, 4, 6, 2]]);
  assert.deepEqual(h.doublons, [[h.anciens[0], h.anciens[2]]]);
  assert.equal(dateAncien(h.anciens[2]!), '2020-01-04');
  assert.deepEqual([estSecondTirage(h.anciens[2]!), bonusAncien(h.anciens[2]!), bonusAncien(h.anciens[0]!)], [true, [], [7]]);

  assert.deepEqual(plusProches(h.anciens, [1, 2, 3, 4, 5]), { communs: 5, tirages: [h.anciens[0], h.anciens[2]] });
  assert.deepEqual(plusProches(h.anciens, [1, 2, 3, 4, 6]), { communs: 5, tirages: [h.anciens[3]] });
  assert.deepEqual(plusProches(h.anciens, [10, 20, 31, 41, 48]), { communs: 2, tirages: [h.anciens[1]] });
  assert.equal(plusProches(h.anciens, [11, 12, 13, 14, 15]).communs, 0);
});

test('paires de tirages identiques attendues par le hasard', () => {
  // 49 boules : 1 906 884 combinaisons de 5 numéros
  assert.equal(pairesAttendues(2, 49), 1 / 1906884);
  assert.equal(pairesAttendues(4036, 49).toFixed(2), '4.27');
});

test('prochain tirage à l’heure de Paris', () => {
  assert.equal(prochainTirage('loto', new Date('2026-12-29T16:00:00Z')), '2026-12-30');
  assert.equal(prochainTirage('euromillions', new Date('2026-12-29T19:14:00Z')), '2026-12-29');
  assert.equal(prochainTirage('euromillions', new Date('2026-12-29T19:15:00Z')), '2027-01-01');
});
