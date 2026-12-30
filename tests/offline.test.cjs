const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { start } = require('./server.cjs');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, offlineKlaar, set, opgeslagen } = t;

test('E19, E21: start en traint zonder server; geen ander netwerkverkeer', async () => {
  const buiten = []; t.ctx.on('request', (r) => { if (!r.url().startsWith(t.server.url)) buiten.push(r.url()); });
  await offlineKlaar(); await t.p.close(); await t.server.stop();
  await nieuw(); await kop('Training A'); await tik(/Lat Pulldown/); await set(); await set(); await kop('Kies een oefening');
  assert.ok(await t.p.evaluate(async () => (await document.fonts.load('800 20px "Sofia Sans Condensed"')).length === 1));
  assert.deepEqual(buiten, []);
  t.server = await start(path.join(t.map, 'docs'));
});
test('E20: voldoet aan de installatie-eisen van Chrome', async () => {
  await offlineKlaar();
  const { installabilityErrors } = await (await t.ctx.newCDPSession(t.p)).send('Page.getInstallabilityErrors');
  assert.deepEqual(installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
});
test('E20: een update wacht tot de workout afgerond is', async () => {
  await offlineKlaar(); await t.p.reload(); await offlineKlaar();
  await tik(/Lat Pulldown/); await set(); await set(); await kop('Kies een oefening');
  const f = path.join(t.map, 'docs/js/schermen/start.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('grafieken, records en kalender', 'Nieuwe versie'));
  execFileSync('node', [path.join(t.map, 'tools/versie.cjs')]);
  await t.p.reload();
  const wachtend = () => t.p.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting);
  for (let i = 0; i < 50 && !await wachtend(); i++) await t.p.waitForTimeout(100);
  assert.ok(await wachtend(), 'update is opgehaald');
  await t.p.waitForTimeout(800); await kop('Kies een oefening');
  assert.ok(await wachtend(), 'update wacht nog');
  await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten');
  await t.p.getByRole('button', { name: /Nieuwe versie/ }).waitFor();
  assert.equal((await opgeslagen())[0].status, 'klaar');
});
test('terugknop van Android gaat naar het vorige scherm', async () => {
  await kop('Training A'); await tik('Andere sessie'); await kop('Kies een sessie'); await t.p.goBack(); await kop('Training A');
  await tik(/Squat/); await kop('Squat'); await t.p.goBack(); await kop('Kies een oefening');
});
test('E23: geen zijwaarts schuiven op een smal scherm', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 });
  const past = async () => assert.ok(await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await t.p.textContent('h1'));
  await past(); await tik('Andere sessie'); await kop('Kies een sessie'); await past(); await t.p.goBack(); await kop('Training A');
  await tik(/Liggende/); await kop('Liggende'); await past(); await set(); await t.p.getByText('Set 2 van 2').waitFor(); await past(); await set(); await kop('Kies een oefening'); await past();
});
