const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, set, opgeslagen, zet, oud } = t;
const SQ = 'matrix-perfect-squat';
const vast = () => [oud(1, 1, 'A', { [SQ]: [[40, 12], [40, 12]] }, '01'), oud(1, 2, 'B', { 'leg-extension': [[52, 9]] }, '03')];
const naar = async () => { await tik('Instellingen'); await kop('Instellingen'); };
const download = async (knop) => { const [d] = await Promise.all([t.p.waitForEvent('download'), tik(knop)]); return { naam: d.suggestedFilename(), inhoud: fs.readFileSync(await d.path(), 'utf8') }; };
const kies = (inhoud) => t.p.setInputFiles('#herstel', { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from(inhoud) });
const sluit = async () => { await t.p.locator('dialog').getByText('Sluiten').click(); await t.p.locator('dialog').waitFor({ state: 'detached' }); await t.p.waitForTimeout(100); };
const alles = () => t.p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(); const r = { workouts: await o.workouts.alles(), oefeningen: await o.oefeningen.alles(), sessies: await o.sessies.alles(), programma: await o.programma.lees() }; o.sluit(); return r; }, t.server.url + 'js/opslag.js');

test('E17: back-up op een nieuwe telefoon terugzetten geeft identieke gegevens', async () => {
  await zet(vast()); await t.p.reload(); await kop('Training A');
  await tik(/Squat/); await tik('Wijzig'); await t.p.fill('textarea', 'stand 4'); await tik('Bewaren'); await t.p.getByText('Notitie: stand 4').waitFor();
  await tik('Lijst'); await tik('Training annuleren'); await tik('Ja, annuleren'); await kop('Training A');
  await naar(); await t.p.getByText('nog geen back-up').waitFor(); await tik(/Training B/); await tik(/Hip/); await t.p.fill('#startgewicht', '35'); await tik('Bewaren'); await kop('Training B');
  await t.p.goBack(); await kop('Instellingen');
  const b = await download('Back-up bewaren'), was = await alles(); assert.match(b.naam, /^fitnesstool-back-up-\d{4}-\d\d-\d\d\.txt$/);
  await t.p.getByText('Laatste back-up:').waitFor();
  await t.p.evaluate(() => new Promise((ok) => { indexedDB.deleteDatabase('fitnesstool').onsuccess = ok; }));
  await t.p.close(); await nieuw(); await kop('Training A'); assert.deepEqual((await alles()).workouts, []);
  await naar(); await kies(b.inhoud); await t.p.getByText('bevat 2 trainingen').waitFor(); await tik('Ja, vervangen'); await t.p.getByText('Back-up teruggezet').waitFor(); await tik('Sluiten');
  assert.deepEqual(await alles(), was); assert.equal(was.oefeningen.find((x) => x.id === SQ).notitie, 'stand 4'); assert.equal(was.sessies[1].oefeningen[0].startgewicht, 35);
});
test('E17: ongeldig bestand of annuleren wijzigt niets', async () => {
  await zet(vast()); await t.p.reload(); await kop('Training A'); await naar(); const was = await alles(), b = (await download('Back-up bewaren')).inhoud; await t.p.getByText('Laatste back-up:').waitFor();
  await kies('kapot'); await t.p.getByText('Er is niets gewijzigd').waitFor(); await sluit();
  await kies(b.replace('"reps": 12', '"reps": 0')); await t.p.getByText('beschadigd').waitFor(); await sluit();
  await kies(b); await t.p.locator('dialog').getByText('Terug', { exact: true }).click(); await t.p.locator('dialog').waitFor({ state: 'detached' });
  assert.deepEqual(await alles(), was);
});
test('G3: een back-up van de eerste versie terugzetten', async () => {
  const w = { ...oud(1, 1, 'A', { [SQ]: [[40, 12], [40, 12]] }, '01'), sessie: 1 };
  const b = { app: 'fitnesstool', soort: 'back-up', versie: 1, gemaakt: '2026-12-02T10:00:00+01:00', workouts: [w, oud(1, 2, 'B', { 'leg-extension': [[52, 9]] }, '03')], notities: { [SQ]: 'stand 4' }, aanpassingen: { 'A/lat-pulldown': { startgewicht: 45 } } };
  await naar(); await kies(JSON.stringify(b)); await t.p.getByText('bevat 2 trainingen').waitFor(); await tik('Ja, vervangen'); await t.p.getByText('Back-up teruggezet').waitFor(); await sluit();
  await tik('Vandaag'); await kop('Training A'); await t.p.getByRole('button', { name: /Squat.*45 kg totaal.*\+5/ }).waitFor(); await t.p.getByRole('button', { name: /Lat Pulldown.*45 kg/ }).waitFor(); await t.p.getByText('2 van 46').waitFor();
});
test('E17: delen via Android; annuleren telt niet als back-up', async () => {
  await t.p.addInitScript(() => { window.gedeeld = []; navigator.canShare = () => true; navigator.share = async (d) => { if (window.weiger) throw new DOMException('x', 'AbortError'); window.gedeeld.push(d.files[0].name); }; });
  await t.p.reload(); await kop('Training A'); await naar();
  await t.p.evaluate(() => { window.weiger = true; }); await tik('Back-up bewaren'); await t.p.waitForTimeout(200); await t.p.getByText('nog geen back-up').waitFor();
  await t.p.evaluate(() => { window.weiger = false; }); await tik('Back-up bewaren'); await t.p.getByText('Laatste back-up:').waitFor();
  assert.equal((await t.p.evaluate(() => window.gedeeld)).length, 1);
});
test('E17: back-up na een workout', async () => {
  await tik(/Squat/); await set(); await t.p.getByText('Set 2 van 2').waitFor(); await tik('Lijst'); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop');
  const b = await download('Back-up bewaren'); assert.equal(JSON.parse(b.inhoud).workouts.length, 1);
  await t.p.getByText('gedeeld of gedownload').waitFor(); await tik('Sluiten'); await kop('Training B');
});
test('E18: CSV-export', async () => {
  await zet(vast()); await t.p.reload(); await kop('Training A'); await naar(); const c = await download('CSV voor Excel');
  assert.match(c.naam, /\.csv$/); assert.equal(c.inhoud.trim().split('\r\n').length, 4);
});
test('E22: aanpassen werkt door in training en timer, geschiedenis niet', async () => {
  await zet(vast()); await t.p.reload(); await kop('Training A'); const was = await opgeslagen(); await naar();
  await tik(/Training A/); await kop('Training A'); await tik(/Squat/); await kop('Squat');
  await t.p.fill('#stap', 'x'); await tik('Bewaren'); await t.p.getByText('Vul een getal in').waitFor();
  await t.p.fill('#stap', '2,5'); await tik('Rusttijd verlagen'); await tik('Bewaren'); await t.p.getByText('stap 2,5 kg, rust 105 s').waitFor();
  await tik(/Lat Pull/); await kop('Lat'); await t.p.fill('#startgewicht', '45'); await tik('Bewaren'); await t.p.getByRole('button', { name: /Lat Pulldown.*45 kg/ }).waitFor();
  assert.deepEqual(await opgeslagen(), was);
  await t.p.goBack(); await kop('Instellingen'); await tik('Vandaag');
  await t.p.getByRole('button', { name: /Squat.*42,5 kg.*\+2,5/ }).waitFor(); await t.p.getByRole('button', { name: /Lat Pulldown.*45 kg/ }).waitFor();
  await tik(/Squat/); await set(); await t.p.locator('.rust').waitFor(); assert.match(await t.p.textContent('.rust .tijd'), /1:4\d/);
  await tik('Lijst'); await tik('Training nu'); await tik('Ja, af'); await tik('Sluiten'); await naar(); await tik(/Training A/); await tik(/Lat Pull/); await kop('Lat'); await t.p.fill('#stap', ''); await tik('Bewaren'); await t.p.getByText('Vul een getal in').waitFor();
  await t.p.fill('#stap', '7'); await t.p.fill('#startgewicht', ''); await tik('Bewaren'); await t.p.getByRole('button', { name: /Lat Pulldown.*–/ }).waitFor();
});
test('E27: rusttijd 0 betekent geen timer', async () => {
  await naar(); await tik(/Training A/); await tik(/Squat/); await kop('Squat'); await t.p.fill('#rustSec', '0'); await tik('Bewaren'); await t.p.getByText('rust 0 s').waitFor();
  await t.p.goBack(); await kop('Instellingen'); await tik('Vandaag'); await tik(/Squat/); await set(); await t.p.getByText('Set 2 van 2').waitFor(); assert.equal(await t.p.locator('.rust').count(), 0);
});
test('E23: instellingen passen op een smal scherm', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 }); const past = async () => assert.ok(await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await naar(); await past(); await tik(/Training C/); await kop('Training C'); await past(); await tik(/Romanian/); await kop('Romanian'); await past();
});
