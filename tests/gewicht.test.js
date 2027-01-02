// Scenario's C1–C9, C11 en D10 uit specs/5-eisen-samenstellen.md, met de voorbeeldgegevens van daar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oefeningenVoor, uitvoering } from '../docs/js/model.js';
import { voorstel } from '../docs/js/regels.js';
const oefeningen = new Map([['lat', { id: 'lat', naam: 'Lat Pulldown', eenheid: 'kg', perKant: false }], ['knie', { id: 'knie', naam: 'Knee Raise', eenheid: 'lichaamsgewicht', perKant: false }]]);
const lat = (sessie = 'boven', x = {}) => oefeningenVoor({ id: sessie, oefeningen: [{ id: 'lat', sets: 2, min: 8, max: 12, startgewicht: 50, stap: 5, rustSec: 90, superset: false, ...x }] }, oefeningen)[0];
let dag = 0;
const gedaan = (oef, ...sets) => ({ id: `w${++dag}`, status: 'klaar', sessie: oef.sessie, naam: oef.sessie, plek: null, start: new Date(2027, 0, dag).toISOString(), oefeningen: [uitvoering(oef, sets.map(([gewicht, reps]) => ({ gewicht, reps })))] });
const g = (ws, oef = lat()) => voorstel(ws, oef).gewicht;

test('C1: startgewicht', () => assert.equal(g([]), 50));
test('C2, C3: doel wel of niet gehaald', () => {
  assert.equal(g([gedaan(lat(), [50, 12], [50, 12])]), 55); assert.equal(g([gedaan(lat(), [50, 13], [50, 12])]), 55);
  assert.equal(g([gedaan(lat(), [50, 12], [50, 10])]), 50); assert.equal(g([gedaan(lat(), [50, 12])]), 50); assert.equal(g([gedaan(lat(), [50, 12], [45, 12])]), 50);
});
test('C4, C5: nooit zelf lager, wel verder vanaf een eigen verlaging', () => {
  const ws = [1, 2, 3].map(() => gedaan(lat(), [50, 7], [50, 6])); assert.equal(g(ws), 50);
  assert.equal(g([...ws, gedaan(lat(), [45, 12], [45, 12])]), 50);
});
test('C6: stap 0', () => { const o = lat('boven', { stap: 0 }), v = voorstel([gedaan(o, [50, 12], [50, 12])], o); assert.deepEqual([v.gewicht, v.verhoogd], [50, false]); });
test('C7: het doel van toen telt', () => assert.equal(g([gedaan(lat(), [50, 12], [50, 12])], lat('boven', { sets: 3 })), 55));
test('C8, C9: andere sessie', () => {
  const ws = [gedaan(lat(), [55, 12], [55, 12])];
  assert.equal(g(ws, lat('rug', { startgewicht: 40 })), 40);
  const v = voorstel(ws, lat('rug', { startgewicht: null })); assert.deepEqual([v.gewicht, v.verhoogd, v.elders.sessie], [55, false, 'boven']);
  // Zodra ze in Rug zelf gedaan is, telt alleen Rug.
  assert.equal(g([...ws, gedaan(lat('rug'), [42, 9], [42, 9]), gedaan(lat(), [70, 9])], lat('rug', { startgewicht: null })), 42);
});
test('C11: lichaamsgewicht toont de vorige reps', () => {
  const o = oefeningenVoor({ id: 'buik', oefeningen: [{ id: 'knie', sets: 2, min: 8, max: 12, startgewicht: null, stap: 0, rustSec: 60, superset: false }] }, oefeningen)[0];
  const v = voorstel([gedaan(o, [null, 12], [null, 12])], o); assert.deepEqual([v.gewicht, v.verhoogd, v.vorige.sets.map((s) => s.reps)], [null, false, [12, 12]]);
});
test('D10: een correctie telt meteen mee', () => { const w = gedaan(lat(), [50, 12], [50, 10]); assert.equal(g([w]), 50); w.oefeningen[0].sets[1].reps = 12; assert.equal(g([w]), 55); });
test('U5, U6, U7, U8, U11, E49: de uitvoering remt de verhoging, alleen als je ze bijhoudt', () => {
  const na = (k, opVorm = true, x = {}, reps = 12) => { const o = lat('boven', x), w = gedaan(o, [50, 12], [50, reps]); if (k) w.oefeningen[0].uitvoering = k; const v = voorstel([w], o, Infinity, opVorm); return [v.gewicht, v.verhoogd, v.remt]; };
  assert.deepEqual(na('goed'), [55, true, null]); assert.deepEqual(na(null), [55, true, null]);
  assert.deepEqual(na('twijfel'), [50, false, 'twijfel']); assert.deepEqual(na('niet'), [50, false, 'niet']);
  assert.deepEqual(na('niet', false), [55, true, null]);
  // Zonder stap of zonder gehaald doel is er niets om tegen te houden.
  for (const k of ['goed', 'twijfel', null]) assert.deepEqual(na(k, true, { stap: 0 }), [50, false, null]);
  assert.deepEqual(na('twijfel', true, {}, 9), [50, false, null]);
});
test('K2, K3, K6, K10, E59: een gekozen gewicht gaat voor, precies en alleen in die sessie', () => {
  const met = (volgende, ...sets) => { const w = gedaan(lat(), ...sets); if (volgende) w.oefeningen[0].volgende = volgende; return w; };
  assert.equal(g([met(null, [50, 12], [55, 9])]), 50); assert.equal(g([met(55, [50, 12], [55, 9])]), 55); assert.equal(g([met(50, [50, 12], [45, 10])]), 50);
  const v = voorstel([met(55, [50, 12], [55, 12])], lat()); assert.deepEqual([v.gewicht, v.verhoogd, v.gekozen], [55, false, true]);
  // Eén keer: daarna telt weer wat er gedaan is.
  assert.equal(g([met(55, [50, 12], [55, 9]), gedaan(lat(), [55, 12], [55, 12])]), 60);
  // Een andere sessie houdt haar eigen gewicht.
  const ws = [gedaan(lat('rug'), [42, 9], [42, 9]), met(55, [50, 12], [55, 9])]; assert.equal(g(ws, lat('rug')), 42); assert.equal(g(ws), 55);
});
