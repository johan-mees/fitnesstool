import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hervatWorkout, nieuwProgramma, voegWeekToe, kopieerWeek, haalWeekWeg, verplaatsWeek, voegPlekToe, verplaatsPlek, haalPlekkenWeg, vervangSessie, zetOvergeslagen, voegOefeningToe, haalOefeningWeg, verplaats, koppel, maakLos, kanKoppelen, wekenTekst, oefeningFout, sessieFout, programmaFout, oefeningenVoor, plekken, EENHEDEN } from '../docs/js/model.js';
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

// Een sessie als tekst: "a+b c" is a en b als superset, daarna c.
const van = (t) => ({ id: 's', naam: 'S', oefeningen: t.split(' ').flatMap((g) => g.split('+').map((id, i, l) => rij({ id, superset: i < l.length - 1 }))) });
const naar = (s) => s.oefeningen.map((x) => x.id + (x.superset ? '+' : ' ')).join('').trim();
const alle = 'abcd'.split('').map((id) => ({ id, naam: id, eenheid: 'kg', perKant: false }));
test('E27, D8: verplaatsen, weghalen en koppelen houden supersets heel', () => {
  const na = (t, doe) => { const s = van(t), kopie = structuredClone(s), r = doe(s); assert.deepEqual(s, kopie, 'het origineel blijft gelijk'); assert.equal(sessieFout(r, [], alle), null); return naar(r); };
  const omhoog = (id) => (s) => verplaats(s, id, -1, '2027-01-01'), omlaag = (id) => (s) => verplaats(s, id, 1, '2027-01-01');
  assert.equal(na('a b c', omhoog('c')), 'a c b'); assert.equal(na('a b c', omlaag('a')), 'b a c'); assert.equal(na('a b', omhoog('a')), 'a b'); assert.equal(na('a b', omlaag('b')), 'a b');
  assert.equal(na('a+b c', omhoog('c')), 'c a+b', 'springt over het koppel'); assert.equal(na('a b+c', omlaag('a')), 'b+c a');
  assert.equal(na('a+b c', omlaag('b')), 'a c b', 'eigen koppeling vervalt'); assert.equal(na('a+b c', omhoog('b')), 'b a c'); assert.equal(na('a+b c+d', omlaag('b')), 'a c+d b');
  assert.equal(na('a+b c', (s) => haalOefeningWeg(s, 'a')), 'b c'); assert.equal(na('a+b c', (s) => haalOefeningWeg(s, 'b')), 'a c'); assert.equal(na('a+b c', (s) => haalOefeningWeg(s, 'c')), 'a+b');
  assert.equal(na('a b c', (s) => koppel(s, 'b')), 'a b+c'); assert.equal(na('a b+c', (s) => maakLos(s, 'c')), 'a b c');
  assert.deepEqual(['a', 'b', 'c', 'd'].map((id) => kanKoppelen(van('a b+c d'), id)), [false, false, false, false]); assert.deepEqual(['a', 'b', 'c'].map((id) => kanKoppelen(van('a b c'), id)), [true, true, false]);
  assert.equal(na('a b', (s) => voegOefeningToe(s, alle[2])), 'a b c');
});
test('weken in woorden', () => { assert.deepEqual([[4], [5, 4], [4, 5, 6, 8], [1, 3, 5]].map(wekenTekst), ['week 4', 'week 4 en 5', 'week 4 tot 6 en 8', 'week 1, 3 en 5']); });

test('E28: het programma wijzigen laat het origineel heel en houdt elke plek uniek', () => {
  const tekst = (p) => p.weken.map((w) => w.plekken.map((x) => x.sessie + (x.overgeslagen ? '-' : '')).join('')).join(' ');
  let p = nieuwProgramma('P'); assert.equal(tekst(p), '');
  const stap = (doe, uit) => { const kopie = structuredClone(p), r = doe(p); assert.deepEqual(p, kopie); const ids = r.weken.flatMap((w) => [w.id, ...w.plekken.map((x) => x.id)]); assert.equal(new Set(ids).size, ids.length); p = r; assert.equal(tekst(p), uit); };
  const w = (i) => p.weken[i].id, k = (i, j) => p.weken[i].plekken[j].id;
  for (const [s, uit] of [['a', 'a'], ['b', 'ab'], ['a', 'aba']]) stap((x) => voegPlekToe(x, w(0), s), uit);
  stap((x) => zetOvergeslagen(x, k(0, 1), true), 'ab-a'); stap((x) => kopieerWeek(x, w(0), 2), 'ab-a aba aba'); stap((x) => vervangSessie(x, [k(1, 0), k(2, 2)], 'c'), 'ab-a cba abc');
  stap((x) => verplaatsPlek(x, k(1, 0), 1), 'ab-a bca abc'); stap((x) => verplaatsPlek(x, k(1, 0), -1), 'ab-a bca abc'); stap((x) => verplaatsWeek(x, w(2), -1), 'ab-a abc bca'); stap((x) => verplaatsWeek(x, w(2), 1), 'ab-a abc bca');
  stap((x) => haalPlekkenWeg(x, [k(0, 1), k(2, 0)]), 'aa abc ca'); stap((x) => haalWeekWeg(x, w(1)), 'aa ca'); stap((x) => kopieerWeek(x, w(1), 1, (s) => s !== 'c'), 'aa ca a'); stap(voegWeekToe, 'aa ca a ');
});
test('E43, S13: hervatten vindt wissels en extra oefeningen terug, zonder dubbels als de sessie intussen wijzigde', () => {
  const w = { id: 'w', status: 'klaar', einde: 'x', oefeningen: [{ id: 'dips', voor: 'lat', sets: [1] }, { id: 'row', sets: [1] }, { id: 'press', sets: [] }] };
  const r = hervatWorkout(w, sessie([rij(), rij({ id: 'press' })]));
  assert.deepEqual([r.status, r.einde, r.actief, r.rust, r.wissels, r.extra, r.oefeningen.map((x) => x.id)], ['bezig', null, null, null, { lat: 'dips' }, ['row'], ['dips', 'row']]);
  const na = hervatWorkout(w, sessie([rij(), rij({ id: 'dips' })])); assert.deepEqual([na.wissels, na.extra], [undefined, ['row', 'press']]);
  assert.equal(w.status, 'klaar');
});
