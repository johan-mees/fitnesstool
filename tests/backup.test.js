import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maakBackup, leesBackup, maakCsv } from '../docs/js/backup.js';
import { zetOm, zetWorkoutOm } from '../docs/js/omzetten.js';
const w = (x = {}) => ({ id: 'a', week: 2, sessie: 2, training: 'A', status: 'klaar', start: '2026-12-29T18:02:00+01:00', einde: '2026-12-29T18:54:00+01:00',
  oefeningen: [{ id: 'cable-triceps-pushdown', naam: 'Cable Triceps Pushdown', doel: { sets: 2, min: 8, max: 12, stap: 2.3, eenheid: 'kg' }, sets: [{ gewicht: 6.8, reps: 12 }, { gewicht: 9.1, reps: 8 }] }], ...x });
const oudeInhoud = () => ({ workouts: [w()], notities: { 'lat-pulldown': 'stand 4; "breed"' }, aanpassingen: { 'B/hip-abduction': { startgewicht: 35 } } });
const alles = () => zetOm(oudeInhoud());
const oudBestand = () => ({ app: 'fitnesstool', soort: 'back-up', versie: 1, gemaakt: '2026-12-29T19:00:00+01:00', ...oudeInhoud() });
const met = (b, doe) => { doe(b); return () => leesBackup(JSON.stringify(b)); };

test('E17, E37: heen en terug geeft identieke gegevens', () => {
  const { gemaakt, ...inhoud } = leesBackup(maakBackup(alles()));
  assert.deepEqual(inhoud, alles()); assert.ok(Date.parse(gemaakt));
  assert.equal(leesBackup(maakBackup({ workouts: [], oefeningen: [], sessies: [], programma: null })).programma, null, 'een lege app');
});
test('G3: een oude back-up wordt een gewoon programma', () => {
  const { gemaakt, ...inhoud } = leesBackup(JSON.stringify(oudBestand())); assert.deepEqual(inhoud, alles());
  assert.equal(inhoud.oefeningen.find((x) => x.id === 'lat-pulldown').notitie, 'stand 4; "breed"'); assert.equal(inhoud.sessies[1].oefeningen[0].startgewicht, 35);
});
test('E17: ongeldige bestanden worden geweigerd', () => {
  for (const x of ['', 'hallo', '[]', 'null', '{"app":"fitnesstool","soort":"test"}']) assert.throws(() => leesBackup(x), /geen back-up/);
  assert.throws(() => leesBackup(maakBackup(alles()).slice(0, -20)), /geen back-up/);
  assert.throws(met(oudBestand(), (b) => { b.versie = 3; }), /nieuwere versie/);
  const beide = [(b) => { delete b.workouts; }, (b) => { b.workouts.push(b.workouts[0]); }, (b) => { b.workouts[0].start = 'gisteren'; }, (b) => { b.workouts[0].einde = '2020-01-01'; },
    (b) => { b.workouts[0].oefeningen[0].sets[0].reps = '12'; }, (b) => { b.workouts[0].oefeningen[0].sets[0].gewicht = -1; }, (b) => { delete b.workouts[0].oefeningen[0].doel; }];
  const oud = [(b) => { b.workouts[0].week = 13; }, (b) => { b.workouts[0].training = 'B'; }, (b) => { b.notities = []; }, (b) => { b.aanpassingen['B/onbekend'] = { stap: 1 }; }, (b) => { b.aanpassingen['B/hip-abduction'].kleur = 1; }];
  for (const s of [...beide, ...oud]) assert.throws(met(oudBestand(), s), /beschadigd/, s.toString());
  for (const s of beide) assert.throws(met(JSON.parse(maakBackup(alles())), s), /beschadigd/, s.toString());
});
test('G4: verwijzingen die niet kloppen worden geweigerd', () => {
  const stuk = [(b) => { b.programma.weken[4].plekken[0].sessie = 'onbekend'; }, (b) => { b.sessies[0].oefeningen[0].id = 'onbekend'; }, (b) => { b.workouts[0].sessie = 'onbekend'; }, (b) => { b.workouts[0].oefeningen[0].id = 'onbekend'; },
    (b) => { b.oefeningen.shift(); }, (b) => { b.oefeningen.push(b.oefeningen[0]); }, (b) => { b.oefeningen[0].naam = b.oefeningen[1].naam; }, (b) => { b.sessies[0].oefeningen[0].sets = 0; }, (b) => { b.sessies[0].oefeningen = [null]; }, (b) => { b.sessies[2].verwijderd = true; },
    (b) => { b.sessies[0].oefeningen = []; }, (b) => { b.programma.weken[1].plekken[0].id = '1.1'; }, (b) => { b.programma.weken = {}; }, (b) => { b.programma = []; }, (b) => { delete b.programma; }, (b) => { b.workouts[0].status = 'bezig'; b.workouts[0].actief = 'leg-press'; }];
  for (const s of stuk) assert.throws(met(JSON.parse(maakBackup(alles())), s), /beschadigd/, s.toString());
});
test('E18: CSV met één rij per set, leesbaar voor Excel', () => {
  const om = (x) => zetWorkoutOm(w(x)), csv = maakCsv([om(), om({ id: 'b', status: 'bezig' })]), rijen = csv.slice(1).trimEnd().split('\r\n');
  assert.equal(csv[0], '\uFEFF'); assert.equal(rijen.length, 3);
  assert.match(rijen[1], /^2026-12-29;\d\d:02;52;Schema van 12 weken;2;2;Training A;Cable Triceps Pushdown;1;6,8;kg;12;$/);
  const x = om({ einde: null }); x.oefeningen[0].naam = '=1+1;"x"'; x.oefeningen[0].sets = [{ gewicht: null, reps: 5 }];
  assert.match(maakCsv([x]).split('\r\n')[1], /;;Schema van 12 weken;2;2;Training A;"'=1\+1;""x""";1;;kg;5;$/);
  assert.match(maakCsv([om()], () => 'Nieuwe naam').split('\r\n')[1], /;Nieuwe naam;Nieuwe naam;1;/);
});
test('U13, U14, E51: uitvoering en instelling in de back-up en de CSV', () => {
  const i = alles(); i.workouts[0].oefeningen[0].uitvoering = 'twijfel';
  const { gemaakt, ...weer } = leesBackup(maakBackup({ ...i, metUitvoering: true })); assert.deepEqual(weer, { ...i, instellingen: { uitvoering: true } });
  assert.equal(leesBackup(maakBackup(i)).instellingen, undefined);
  assert.match(maakCsv(i.workouts).split('\r\n')[1], /;kg;12;Twijfel$/);
  for (const s of [(b) => { b.workouts[0].oefeningen[0].uitvoering = 'top'; }, (b) => { b.workouts[0].oefeningen[0].uitvoering = 'toString'; }, (b) => { b.instellingen = { uitvoering: 'ja' }; }, (b) => { b.instellingen = null; }]) assert.throws(met(JSON.parse(maakBackup({ ...i, metUitvoering: true })), s), /beschadigd/, s.toString());
});
test('K14, E59: alleen een gewicht dat te kiezen was, is geldig in een back-up', () => {
  const met = (sets, volgende) => { const i = alles(), x = i.workouts[0].oefeningen[0]; x.sets = sets.map((gewicht) => ({ gewicht, reps: 10 })); if (volgende !== undefined) x.volgende = volgende; return () => leesBackup(maakBackup(i)); };
  assert.equal(met([50, 55], 55)().workouts[0].oefeningen[0].volgende, 55); assert.equal(met([50, 55])().workouts[0].oefeningen[0].volgende, undefined);
  for (const f of [met([50, 55], 60), met([50, 50], 50), met([50, 55], '55'), met([50, 55], null)]) assert.throws(f, /beschadigd/);
});
