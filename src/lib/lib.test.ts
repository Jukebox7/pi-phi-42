import assert from 'node:assert/strict';
import { test } from 'node:test';
import { probaRepetition, resumer } from './analyse.ts';
import { prochainTirage } from './dates.ts';
import { grille } from './grille.ts';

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

test('prochain tirage à l’heure de Paris', () => {
  assert.equal(prochainTirage('loto', new Date('2026-12-29T16:00:00Z')), '2026-12-30');
  assert.equal(prochainTirage('euromillions', new Date('2026-12-29T19:14:00Z')), '2026-12-29');
  assert.equal(prochainTirage('euromillions', new Date('2026-12-29T19:15:00Z')), '2027-01-01');
});
