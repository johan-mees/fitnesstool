// Gegevens van de eerste versie worden bij het openen omgezet (T27). Deze database is gemaakt zoals die versie dat deed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, set, opgeslagen, oud } = t;
const SQ = 'matrix-perfect-squat';
const doel = (w) => { for (const x of w.oefeningen) x.doel = { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg totaal*' }; return w; };
const bezig = () => ({ ...doel(oud(2, 1, 'B', { 'leg-extension': [[52, 11]] }, '09')), einde: null, status: 'bezig', actief: 'leg-extension', rust: { einde: 1, duur: 75 } });
const vast = () => [doel(oud(1, 1, 'A', { [SQ]: [[40, 12], [40, 12]] }, '01')), doel(oud(1, 2, 'B', {}, '03')), doel(oud(1, 3, 'A', { [SQ]: [[45, 9]] }, '05'))];
/** Vervangt de database door een van versie 1 en opent de app. */
async function oudeDatabase(workouts, kapot = false) {
  await t.p.goto(t.server.url + 'manifest.webmanifest');
  await t.p.evaluate(([l]) => new Promise((ok, nok) => {
    indexedDB.deleteDatabase('fitnesstool').onsuccess = () => {
      const v = indexedDB.open('fitnesstool', 1); v.onerror = () => nok(v.error);
      v.onupgradeneeded = () => { v.result.createObjectStore('workouts', { keyPath: 'id' }); for (const n of ['notities', 'aanpassingen', 'instellingen']) v.result.createObjectStore(n); };
      v.onsuccess = () => {
        const x = v.result.transaction(['workouts', 'notities', 'aanpassingen', 'instellingen'], 'readwrite');
        for (const w of l) x.objectStore('workouts').put(w);
        x.objectStore('notities').put('stand 4', 'matrix-perfect-squat'); x.objectStore('aanpassingen').put({ startgewicht: 45, stap: 2.5 }, 'A/lat-pulldown'); x.objectStore('instellingen').put('2026-12-05T20:00:00+01:00', 'laatsteBackup');
        x.oncomplete = () => { v.result.close(); ok(); };
      };
    };
  }), [workouts]);
  await t.p.close(); if (!kapot) return nieuw();
}
const tabellen = () => t.p.evaluate(() => new Promise((ok) => { const v = indexedDB.open('fitnesstool'); v.onsuccess = () => { const d = v.result, n = [...d.objectStoreNames], r = d.transaction('workouts').objectStore('workouts').getAll(); r.onsuccess = () => { d.close(); ok({ versie: d.version, n, workouts: r.result }); }; }; }));

test('G1: workouts, voorstellen, notities en aanpassingen blijven', async () => {
  await oudeDatabase([...vast(), doel(oud(2, 1, 'B', {}, '07'))]); await kop('Training A'); await t.p.getByText('Week 2, sessie 2').waitFor();
  await t.p.getByRole('button', { name: /Squat.*45 kg totaal.*gelijk/ }).waitFor(); await t.p.getByRole('button', { name: /Lat Pulldown.*45 kg.*start/ }).waitFor(); await t.stand('4 van 46 sessies gedaan'); await kop('Training A');
  const l = await opgeslagen(); assert.deepEqual(l.map((w) => [w.id, w.start, w.einde]), [...vast(), oud(2, 1, 'B', {}, '07')].map((w) => [w.id, w.start, w.einde])); assert.deepEqual(l[0].oefeningen[0].sets, vast()[0].oefeningen[0].sets);
  const x = await tabellen(); assert.deepEqual([x.versie, x.n], [3, ['instellingen', 'oefeningen', 'ongedaan', 'programma', 'sessies', 'workouts']]);
  await tik(/Squat/); await t.p.getByText('Notitie: stand 4').waitFor(); await t.p.getByText('Vorige keer: 45 kg × 9').waitFor();
  await tik('Lijst'); await tik('Training annuleren'); await tik('Ja, annuleren'); await tik('Instellingen'); await t.p.getByText('Laatste back-up: za 5 december').waitFor();
});
test('G2: een lopende workout gaat verder bij dezelfde set', async () => {
  await oudeDatabase([...vast(), bezig()]); await kop('Leg Extension'); await t.p.getByText('Set 2 van 2').waitFor(); assert.equal(await t.p.inputValue('#gewicht'), '52');
  await set(); await kop('Kies een oefening'); await tik('Training nu'); await tik('Ja, afronden'); await kop('Training B zit erop');
  assert.equal((await opgeslagen()).find((w) => w.id === '2.1').status, 'klaar'); await tik('Sluiten'); await kop('Training A');
});
test('E25: mislukt de omzetting, dan blijven de oude gegevens onaangeroerd', async () => {
  const stuk = { ...vast()[0], training: 'Z' }; await oudeDatabase([stuk, vast()[1]], true);
  const p = t.p = await t.ctx.newPage(); await p.goto(t.server.url); await p.getByText('Er is niets gewist of gewijzigd').waitFor();
  const x = await tabellen(); assert.equal(x.versie, 1); assert.deepEqual(x.workouts, [stuk, vast()[1]]); assert.deepEqual(x.n, ['aanpassingen', 'instellingen', 'notities', 'workouts']);
});
