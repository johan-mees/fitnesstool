import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SESSIES, TRAININGEN, oefeningenVoor } from '../docs/js/schema.js';
const bron = JSON.parse(fs.readFileSync(new URL('./bron-trainingslog.json', import.meta.url)));

test('E1: schema is gelijk aan het Trainingslog, behalve 2 sets in week 1', () => {
  for (const x of bron[0].flat()) x.c = x.rust === 'superset' ? 1 : 2;
  const eigen = bron.map((_, w) => SESSIES.filter((s) => s.week === w + 1).map((s) => oefeningenVoor(s).map((x) => ({
    n: x.naam, t: x.training, rr: x.reps, top: x.max, c: x.sets, rust: x.rust, sec: x.rustSec, u: x.eenheid, step: x.stap, g: x.startgewicht }))));
  assert.deepEqual(eigen, bron);
  assert.equal(SESSIES.length, 46);
  assert.equal(SESSIES.flatMap((s) => oefeningenVoor(s)).length, 386);
});
test('E1: oefeningen hebben unieke id per training en één naam per id', () => {
  const namen = {};
  for (const t of Object.values(TRAININGEN)) {
    assert.equal(new Set(t.map((x) => x.id)).size, t.length);
    for (const x of t) assert.equal(namen[x.id] ??= x.naam, x.naam);
  }
});
test('E8: de timer neemt de kortste rusttijd', () => {
  for (const x of Object.values(TRAININGEN).flat()) if (/\d/.test(x.rust)) assert.equal(x.rustSec, parseInt(x.rust, 10));
});
test('E22: aanpassing geldt alleen voor die training', () => {
  const a = { 'B/dumbbell-curl': { startgewicht: 12, stap: 1, rustSec: 50 } };
  const zoek = (training) => oefeningenVoor({ week: 2, training }, a).find((x) => x.id === 'dumbbell-curl');
  assert.deepEqual([zoek('B').startgewicht, zoek('B').stap, zoek('B').rustSec], [12, 1, 50]);
  assert.deepEqual([zoek('A').startgewicht, zoek('A').stap, zoek('A').rustSec], [10, 2, 45]);
});
