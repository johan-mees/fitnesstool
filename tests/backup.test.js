import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maakBackup, leesBackup, maakCsv } from '../docs/js/backup.js';
const w = (x = {}) => ({ id: 'a', week: 2, sessie: 2, training: 'A', status: 'klaar', start: '2026-12-29T18:02:00+01:00', einde: '2026-12-29T18:54:00+01:00',
  oefeningen: [{ id: 'cable-triceps-pushdown', naam: 'Cable Triceps Pushdown', doel: { sets: 2, min: 8, max: 12, stap: 2.3, eenheid: 'kg' }, sets: [{ gewicht: 6.8, reps: 12 }, { gewicht: 9.1, reps: 8 }] }], ...x });
const alles = (x = {}) => ({ workouts: [w()], notities: { 'lat-pulldown': 'stand 4; "breed"' }, aanpassingen: { 'B/hip-abduction': { startgewicht: 35 } }, ...x });

test('E17: heen en terug geeft identieke gegevens', () => {
  const { gemaakt, ...inhoud } = leesBackup(maakBackup(alles()));
  assert.deepEqual(inhoud, alles()); assert.ok(Date.parse(gemaakt));
});
test('E17: ongeldige bestanden worden geweigerd', () => {
  for (const x of ['', 'hallo', '[]', 'null', '{"app":"fitnesstool","soort":"test"}']) assert.throws(() => leesBackup(x), /geen back-up/);
  const met = (doe) => { const b = JSON.parse(maakBackup(alles())); doe(b); return () => leesBackup(JSON.stringify(b)); };
  assert.throws(met((b) => { b.versie = 2; }), /nieuwere versie/);
  const stuk = [(b) => { delete b.workouts; }, (b) => { b.workouts.push(b.workouts[0]); }, (b) => { b.workouts[0].week = 13; }, (b) => { b.workouts[0].training = 'B'; }, (b) => { b.workouts[0].start = 'gisteren'; },
    (b) => { b.workouts[0].einde = '2020-01-01'; }, (b) => { b.workouts[0].oefeningen[0].sets[0].reps = '12'; }, (b) => { b.workouts[0].oefeningen[0].sets[0].gewicht = -1; }, (b) => { delete b.workouts[0].oefeningen[0].doel; },
    (b) => { b.notities = []; }, (b) => { b.aanpassingen['B/onbekend'] = { stap: 1 }; }, (b) => { b.aanpassingen['B/hip-abduction'].kleur = 1; }];
  for (const s of stuk) assert.throws(met(s), /beschadigd/, s.toString());
  assert.throws(() => leesBackup(maakBackup(alles()).slice(0, -20)), /geen back-up/);
});
test('E18: CSV met één rij per set, leesbaar voor Excel', () => {
  const csv = maakCsv([w(), w({ id: 'b', status: 'bezig' })]), rijen = csv.slice(1).trimEnd().split('\r\n');
  assert.equal(csv[0], '\uFEFF'); assert.equal(rijen.length, 3);
  assert.match(rijen[1], /^2026-12-29;\d\d:02;52;2;2;A;Cable Triceps Pushdown;1;6,8;kg;12$/);
  const x = w({ einde: null }); x.oefeningen[0].naam = '=1+1;"x"'; x.oefeningen[0].sets = [{ gewicht: null, reps: 5 }];
  assert.match(maakCsv([x]).split('\r\n')[1], /;;2;2;A;"'=1\+1;""x""";1;;kg;5$/);
});
