import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oefeningFout, sessieFout, programmaFout, oefeningenVoor, plekken, EENHEDEN } from '../docs/js/model.js';
const oefs = [{ id: 'lat', naam: 'Lat Pulldown', eenheid: 'kg', perKant: false }, { id: 'press', naam: 'Shoulder Press', eenheid: 'kg/kant', perKant: false }, { id: 'weg', naam: 'Oud', eenheid: 'kg', perKant: false, verwijderd: true }];
const rij = (x = {}) => ({ id: 'lat', sets: 2, min: 8, max: 12, startgewicht: 50, stap: 5, rustSec: 90, superset: false, ...x });
const sessie = (oefeningen, x = {}) => ({ id: 's', naam: 'Boven', oefeningen, ...x });
const veld = (f) => f?.veld ?? null;

test('E26: naam en eenheid van een oefening', () => {
  const v = (x, l = oefs) => veld(oefeningFout({ id: 'n', naam: 'Nieuw', eenheid: 'kg', perKant: false, ...x }, l));
  assert.equal(v({}), null);
  for (const naam of ['', '  ', 'x'.repeat(61), ' lat pulldown ', undefined]) assert.equal(v({ naam }), 'naam', String(naam));
  assert.equal(v({ naam: 'x'.repeat(60) }), null); assert.equal(v({ naam: 'oud' }), null, 'naam van een verwijderde oefening is vrij');
  assert.equal(v({ id: 'lat', naam: 'LAT PULLDOWN' }), null, 'eigen naam met andere hoofdletters mag');
  for (const eenheid of EENHEDEN) assert.equal(v({ eenheid }), null);
  assert.equal(v({ eenheid: 'pond' }), 'eenheid'); assert.equal(v({ perKant: undefined }), 'perKant'); assert.equal(v({ notitie: 'x'.repeat(301) }), 'notitie');
});
test('E27: velden en grenzen van een sessie', () => {
  const v = (x) => veld(sessieFout(sessie([rij(x)]), [], oefs));
  for (const x of [{}, { sets: 1 }, { sets: 10 }, { min: 1, max: 1 }, { max: 100 }, { startgewicht: null }, { startgewicht: 0 }, { startgewicht: 500 }, { stap: 0 }, { stap: 50 }, { rustSec: 0 }, { rustSec: 600 }]) assert.equal(v(x), null, JSON.stringify(x));
  for (const [x, f] of [[{ sets: 0 }, 'sets'], [{ sets: 11 }, 'sets'], [{ sets: 1.5 }, 'sets'], [{ min: 0 }, 'min'], [{ max: 101 }, 'max'], [{ min: 12, max: 8 }, 'min'], [{ startgewicht: -1 }, 'startgewicht'], [{ startgewicht: 501 }, 'startgewicht'], [{ stap: null }, 'stap'], [{ stap: 51 }, 'stap'], [{ rustSec: 601 }, 'rustSec'], [{ rustSec: NaN }, 'rustSec'], [{ id: 'x' }, 'oefeningen'], [{ id: 'weg' }, 'oefeningen'], [{ superset: true }, 'superset']]) assert.equal(v(x), f, JSON.stringify(x));
  assert.equal(veld(sessieFout(sessie([rij(), rij()]), [], oefs)), 'oefeningen', 'A5');
  assert.equal(sessieFout(sessie([]), [], oefs), null);
  assert.equal(veld(sessieFout(sessie([], { naam: 'x'.repeat(31) }))), 'naam'); assert.equal(veld(sessieFout(sessie([], { naam: 'benen ' }), [{ id: 'b', naam: 'Benen' }])), 'naam');
});
test('E27: superset is een paar en geeft beide dezelfde groep', () => {
  const drie = [...oefs, { id: 'curl', naam: 'Curl', eenheid: 'kg/hand', perKant: true }], kaart = new Map(drie.map((x) => [x.id, x]));
  const s = sessie([rij({ superset: true }), rij({ id: 'press' }), rij({ id: 'curl', min: 10, max: 10 })]);
  assert.equal(sessieFout(s, [], drie), null);
  assert.deepEqual(oefeningenVoor(s, kaart).map((x) => [x.superset, x.reps]), [['lat', '8–12 reps'], ['lat', '8–12 reps'], [null, '10 per kant']]);
  s.oefeningen[1].superset = true; assert.equal(veld(sessieFout(s, [], drie)), 'superset');
});
test('E28: velden en grenzen van een programma', () => {
  const s = [sessie([rij()]), { id: 'leeg', naam: 'Leeg', oefeningen: [] }, { ...sessie([rij()]), id: 'oud', verwijderd: true }];
  const p = (weken, naam = 'P') => ({ id: 'p', naam, weken: weken.map((l, i) => ({ id: `w${i}`, plekken: l.map((x, j) => ({ id: `${i}.${j}`, sessie: x })) })) });
  const v = (weken, naam, gedaan) => veld(programmaFout(p(weken, naam), s, gedaan));
  assert.equal(v([]), null); assert.equal(v([['s', 's'], []]), null, 'A6: twee keer dezelfde sessie mag');
  assert.equal(v([['leeg']]), 'plekken', 'A8'); assert.equal(v([['x']]), 'plekken');
  assert.equal(v([['oud']]), 'plekken'); assert.equal(v([['oud']], 'P', () => true), null, 'gedaan mag naar een verwijderde sessie wijzen');
  assert.equal(v(Array(52).fill([])), null); assert.equal(v(Array(53).fill([])), 'weken');
  assert.equal(v([Array(14).fill('s')]), null); assert.equal(v([Array(15).fill('s')]), 'plekken'); assert.equal(v([], ' '), 'naam');
  assert.deepEqual(plekken(p([['s'], ['s', 's']])).map((x) => [x.week, x.nr]), [[1, 1], [2, 1], [2, 2]]); assert.deepEqual(plekken(null), []);
});
