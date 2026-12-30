import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oefeningenVoor } from '../docs/js/model.js';
import { zetOm, zetWorkoutOm } from '../docs/js/omzetten.js';
import { volgendePlek, voorstel, inVolgorde, programmaVoortgang, oefeningVoortgang, oefeningStand, records, schat, halveKilo, samenvatting } from '../docs/js/regels.js';

const SQ = 'matrix-perfect-squat', CURL = 'dumbbell-curl';
const schema = (aanpassingen = {}) => zetOm({ workouts: [], notities: {}, aanpassingen });
const plan = (training, a) => { const { sessies, oefeningen } = schema(a); return oefeningenVoor(sessies.find((s) => s.naam.endsWith(training)), new Map(oefeningen.map((x) => [x.id, x]))); };
const oef = (id, training = 'A', a) => plan(training, a).find((x) => x.id === id);
let n = 0;
/** w(week, sessie, training, dag, { id: [[gewicht, reps], ...] }) */
const w = (week, sessie, training, dag, oefs = {}, extra = {}) => zetWorkoutOm({
  id: 'w' + ++n, week, sessie, training, status: 'klaar',
  start: `2027-01-${String(dag).padStart(2, '0')}T18:00:00+01:00`, einde: `2027-01-${String(dag).padStart(2, '0')}T18:52:00+01:00`,
  oefeningen: Object.entries(oefs).map(([id, sets]) => {
    const x = oef(id, training);
    return { id, naam: x.naam, doel: { sets: x.sets, min: x.min, max: x.max }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })) };
  }), ...extra,
});
const g = (ws, o = oef(SQ), voor) => voorstel(ws, o, voor).gewicht;

test('E10: voorbeeld uit de eisen', () => {
  assert.equal(g([w(2, 2, 'A', 1, { [SQ]: [[45, 12], [45, 12]] })]), 50);
  assert.equal(g([w(2, 2, 'A', 1, { [SQ]: [[45, 12], [45, 11]] })]), 45);
});
test('E10: startgewicht, en leeg als dat er niet is', () => {
  assert.equal(g([]), 40);
  assert.equal(g([], oef('hip-abduction', 'B')), null);
  assert.equal(g([], oef('hip-abduction', 'B', { 'B/hip-abduction': { startgewicht: 35 } })), 35);
});
test('E10: laagste gewicht telt bij verschil per set', () => {
  assert.equal(g([w(2, 2, 'A', 1, { [SQ]: [[50, 12], [45, 12]] })]), 50);
  assert.equal(g([w(2, 2, 'A', 1, { [SQ]: [[50, 8], [45, 12]] })]), 45);
});
test('E10: niet alle sets gedaan geeft geen verhoging', () => {
  assert.equal(g([w(2, 2, 'A', 1, { [SQ]: [[45, 12]] })]), 45);
  assert.equal(g([w(1, 1, 'A', 1, { [SQ]: [[40, 12]] })]), 40, 'ook in week 1 zijn twee sets nodig');
});
test('E10: overgeslagen oefening kijkt verder terug', () => {
  assert.equal(g([w(1, 1, 'A', 1, { [SQ]: [[40, 12], [40, 12]] }), w(1, 3, 'A', 3, { [SQ]: [] })]), 45);
});
test('E10: A en B krijgen een eigen voorstel', () => {
  const ws = [w(1, 1, 'A', 1, { [CURL]: [[10, 12], [10, 12]] }), w(1, 2, 'B', 2, { [CURL]: [[14, 9]] })];
  assert.equal(g(ws, oef(CURL, 'A')), 12); assert.equal(g(ws, oef(CURL, 'B')), 14);
});
test('E10: datum bepaalt de volgorde, niet het moment van invoeren', () => {
  const ws = [w(1, 3, 'A', 5, { [SQ]: [[60, 9]] }), w(1, 1, 'A', 1, { [SQ]: [[40, 12], [40, 12]] })];
  assert.equal(g(ws), 60);
  assert.equal(g(ws, oef(SQ), '2027-01-03T10:00:00+01:00'), 45);
});
test('E10: lopende workout telt niet, stap is aanpasbaar, geen afrondingsfout', () => {
  assert.equal(g([w(1, 1, 'A', 1, { [SQ]: [[80, 12]] }, { status: 'bezig' })]), 40);
  const ws = [w(1, 1, 'A', 1, { [SQ]: [[40, 12], [40, 12]], 'cable-triceps-pushdown': [[6.8, 12], [6.8, 12]] })];
  assert.equal(g(ws, oef(SQ, 'A', { ['A/' + SQ]: { stap: 2.5 } })), 42.5);
  assert.equal(g(ws, oef('cable-triceps-pushdown')), 9.1);
});
test('E10: lichaamsgewicht heeft geen gewicht maar wel een vorige keer', () => {
  const v = voorstel([w(3, 4, 'C', 1, { 'knee-raise': [[null, 15], [null, 15]] })], oef('knee-raise', 'C'));
  assert.equal(v.gewicht, null); assert.equal(v.verhoogd, false); assert.equal(v.vorige.sets.length, 2);
});
test('E29: volgende sessie', () => {
  const { programma } = schema();
  const id = (ws, p = programma) => volgendePlek(p, ws)?.plek ?? null;
  assert.equal(id([]), '1.1');
  assert.equal(id([w(1, 1, 'A', 1), w(1, 3, 'A', 2)]), '1.2', 'een gemiste sessie blijft het voorstel');
  const sessies = (ws) => [1, 2, 3].flatMap((x) => [1, 2, 3].map((s) => w(x, s, (x + s) % 2 ? 'B' : 'A', x))).concat(ws);
  assert.equal(id(sessies([])), '3.4', 'training C is nu een gewone sessie');
  const over = structuredClone(programma); over.weken[2].plekken[3].overgeslagen = true;
  assert.equal(id(sessies([]), over), '4.1');
  for (const x of over.weken) for (const y of x.plekken) y.overgeslagen = true;
  assert.equal(id([], over), null); assert.equal(id([], null), null);
});
test('E3: volgorde van de vorige keer, superset blijft samen', () => {
  const b = plan('B'), ids = (l) => l.map((x) => x.id);
  assert.deepEqual(ids(inVolgorde([], b)), ids(b));
  const r = ids(inVolgorde([w(1, 2, 'B', 1, { 'leg-extension': [[52, 9]], 'cable-triceps-pushdown': [[7, 9]], 'seated-row': [[52, 9]] })], b));
  assert.deepEqual(r.slice(0, 5), ['leg-extension', CURL, 'cable-triceps-pushdown', 'seated-row', 'hip-abduction']);
  assert.equal(r.length, 9);
});
test('E13: herhaalde sessie telt één keer, overgeslagen apart', () => {
  const { programma } = schema(); programma.weken[0].plekken[0].overgeslagen = true; programma.weken[0].plekken[1].overgeslagen = true;
  const v = programmaVoortgang(programma, [w(1, 1, 'A', 1), w(1, 1, 'A', 2), w(3, 4, 'C', 3), w(1, 3, 'A', 4, {}, { status: 'bezig' })]);
  assert.deepEqual([v.gedaan, v.totaal, v.overgeslagen], [2, 46, 1], 'toch gedaan telt als gedaan');
});
test('E14: voortgang per oefening', () => {
  assert.deepEqual(oefeningVoortgang([], SQ), { punten: [], hoogste: null, verschil: null });
  const v = oefeningVoortgang([w(2, 2, 'A', 5, { [SQ]: [[45, 9], [50, 8]] }), w(1, 1, 'A', 1, { [SQ]: [[40, 12]] })], SQ);
  assert.deepEqual([v.punten.map((p) => p.waarde), v.hoogste, v.verschil], [[40, 50], 50, 10]);
});
test('E15 en E12: samenvatting, ook na een correctie', () => {
  const een = w(1, 1, 'A', 1, { [SQ]: [[40, 12]], [CURL]: [[10, 9]] });
  const twee = w(2, 2, 'A', 5, { [SQ]: [[45, 12], [45, 12]], [CURL]: [[10, 9]], 'lat-pulldown': [[52, 8], [52, 7]], 'shoulder-press': [] });
  const s = samenvatting(twee, [een, twee], plan('A'));
  assert.deepEqual([s.minuten, s.sets, s.oefeningen], [52, 5, 3]);
  assert.deepEqual(s.zwaarder.map((x) => [x.id, x.van, x.naar]), [[SQ, 45, 50]]);
  assert.deepEqual(s.records.map((x) => [x.id, x.was, x.nu]), [[SQ, 40, 45]]);
  een.oefeningen[0].sets[0].gewicht = 50;
  assert.deepEqual(samenvatting(twee, [een, twee], plan('A')).records, []);
});
test('E14: lichaamsgewicht telt in reps', () => {
  const v = oefeningVoortgang([w(3, 4, 'C', 1, { 'knee-raise': [[null, 10], [null, 8]] }), w(4, 4, 'C', 2, { 'knee-raise': [[null, 12]] })], 'knee-raise', true);
  assert.deepEqual([v.punten.map((p) => p.waarde), v.hoogste, v.verschil], [[10, 12], 12, 2]);
});

const reeks = (...l) => l.map((sets, i) => w(1, 1, 'A', i + 1, { [SQ]: sets }));
test('P1, P3, E44: geschatte 1RM volgens Epley, pas bij het tonen afgerond', () => {
  assert.deepEqual([[40, 8], [40, 11], [40, 12], [60, 1]].map(([gewicht, reps]) => halveKilo(schat({ gewicht, reps }))), [50.5, 54.5, 56, 60]);
  assert.equal(schat({ gewicht: null, reps: 10 }), null);
  // Eén rep meer telt ook bij een licht gewicht.
  assert.ok(schat({ gewicht: 5, reps: 12 }) > schat({ gewicht: 5, reps: 11 }));
});
test('P5, P6, P7, E45: stil, vooruit of te vroeg', () => {
  const groep = (...l) => oefeningStand(reeks(...l.map((r) => [[40, r]])), SQ).groep;
  assert.equal(groep(), 'niet'); assert.equal(groep(8, 9, 10), 'vroeg');
  assert.equal(groep(8, 10, 10, 9, 10), 'stil'); assert.equal(groep(8, 10, 10, 9, 11), 'vooruit'); assert.equal(groep(8, 9, 9, 9), 'vooruit'); assert.equal(groep(8, 11, 9, 9, 9), 'stil');
  const v = oefeningStand(reeks([[40, 8]], [[40, 12]], [[45, 12]], [[42.5, 8]]), SQ);
  assert.deepEqual([v.keer, v.van, v.naar, Math.round((v.beste / v.eerste - 1) * 100)], [4, 40, 42.5, 24]);
});
test('P9, E46: records met de eerste datum, en bij het gewicht de meeste reps', () => {
  const l = reeks([[40, 12], [50, 6]], [[50, 8]], [[50, 8], [30, 12]]), r = records(l, SQ);
  assert.deepEqual([r.gewicht.start, r.gewicht.set.reps, r.schatting.start, r.reps.start, r.reps.set.gewicht], [l[1].start, 8, l[1].start, l[0].start, 40]);
  assert.equal(records([], SQ).gewicht, null);
});
