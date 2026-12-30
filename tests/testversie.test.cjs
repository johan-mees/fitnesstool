// De echte app en de testversie staan op hetzelfde adres en mogen elkaar niet raken (T22).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { start } = require('./server.cjs');
const t = require('./hulp.cjs');
const { kop, tik, set, offlineKlaar } = t;
const maak = () => execFileSync('node', [path.join(t.map, 'tools/testversie.cjs'), path.join(t.map, 'kopie')]);
/** Zet in beide databases het schema klaar. */
const vul = (p, u) => p.evaluate(async (u) => { const { zetOm } = await import(u + 'js/omzetten.js'), o = await (await import(u + 'js/opslag.js')).openOpslag(); await o.vervang(zetOm({ workouts: [], notities: {}, aanpassingen: {} }), { tekst: 'x', tijd: '2026-01-01' }); o.sluit(); }, u);
const staat = (p) => p.evaluate(async () => ({ db: (await indexedDB.databases()).map((d) => d.name).sort(), kopie: (await caches.keys()).map((k) => k.replace(/-[0-9a-f]{8}$/, '')).sort() }));
const sets = (p, db) => p.evaluate((db) => new Promise((ok) => { const v = indexedDB.open(db); v.onsuccess = () => { const r = v.result.transaction('workouts').objectStore('workouts').getAll(); r.onsuccess = () => { v.result.close(); ok(r.result.flatMap((w) => w.oefeningen.flatMap((o) => o.sets.map((s) => s.gewicht)))); }; }; }), db);

test('T22: echte app en testversie naast elkaar, ook bij een update en offline', async () => {
  fs.mkdirSync(path.join(t.map, 'kopie')); maak(); await t.server.stop();
  t.server = await start(path.join(t.map, 'docs'), path.join(t.map, 'kopie/docs'));
  const testUrl = t.server.url.replace('fitnesstool', 'fitnessapp');
  await t.p.goto(t.server.url); await kop('Welkom'); await vul(t.p, t.server.url); await t.p.reload(); await offlineKlaar(); await tik(/Lat Pulldown/); await set(51); await t.p.getByText('Set 2 van 2').waitFor();
  assert.equal(await t.p.evaluate(() => document.documentElement.classList.contains('test')), false);
  const echt = t.p, proef = t.p = await t.ctx.newPage();
  await proef.goto(testUrl); await kop('Welkom'); await vul(proef, testUrl); await proef.reload(); await kop('Training A'); await offlineKlaar(); assert.equal(await proef.title(), 'Fitness TEST');
  assert.equal(await proef.evaluate(() => getComputedStyle(document.body, '::after').content), '"TEST"');
  // Met hetzelfde id ziet Chrome de testversie als de echte app en biedt het geen installatie aan.
  const kenmerk = async (p) => (await (await t.ctx.newCDPSession(p)).send('Page.getAppManifest')).manifest.id;
  const ids = [await kenmerk(echt), await kenmerk(proef)]; assert.ok(ids[0] && ids[1] && ids[0] !== ids[1], ids.join(' en '));
  await tik(/Lat Pulldown/); await set(33); await t.p.getByText('Set 2 van 2').waitFor();
  assert.deepEqual(await staat(proef), { db: ['fitnessapp', 'fitnesstool'], kopie: ['fitnessapp-test', 'fitnesstool-app'] });
  assert.deepEqual([await sets(proef, 'fitnesstool'), await sets(proef, 'fitnessapp')], [[51], [33]]);
  // De testversie wordt bijgewerkt en geactiveerd: de kopie van de echte app blijft.
  await proef.evaluate(() => new Promise((ok) => { const v = indexedDB.open('fitnessapp'); v.onsuccess = () => { const x = v.result.transaction('workouts', 'readwrite'); x.objectStore('workouts').clear(); x.oncomplete = () => { v.result.close(); ok(); }; }; }));
  const f = path.join(t.map, 'docs/js/schermen/vandaag.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('Andere sessie', 'Nieuwe versie')); maak();
  await proef.reload(); await proef.getByRole('button', { name: 'Nieuwe versie' }).waitFor();
  assert.deepEqual((await staat(proef)).kopie, ['fitnessapp-test', 'fitnesstool-app']); assert.deepEqual(await sets(proef, 'fitnesstool'), [51]);
  // Zonder internet opent elk adres zijn eigen app.
  const url = t.server.url; await t.server.stop();
  await echt.goto(url); await echt.getByText('Set 2 van 2').waitFor(); assert.equal(await echt.title(), 'Fitnesstool');
  await proef.goto(testUrl); await kop('Training A'); assert.equal(await proef.title(), 'Fitness TEST');
  t.server = await start(path.join(t.map, 'docs'));
});
test('T22: het script raakt alleen docs/ van de testversie', () => {
  const kopie = path.join(t.map, 'kopie'); fs.mkdirSync(kopie); fs.writeFileSync(path.join(kopie, 'README.md'), 'blijft'); maak();
  assert.equal(fs.readFileSync(path.join(kopie, 'README.md'), 'utf8'), 'blijft');
  assert.throws(() => execFileSync('node', [path.join(t.map, 'tools/testversie.cjs')], { stdio: 'pipe' }));
});
