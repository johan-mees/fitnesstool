const { test, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium, devices } = require('playwright');
const { start } = require('./server.cjs');

let browser, server, ctx, p, map, fouten;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());
beforeEach(async () => {
  map = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-'));
  for (const d of ['docs', 'tools']) fs.cpSync(path.join(__dirname, '..', d), path.join(map, d), { recursive: true });
  server = await start(path.join(map, 'docs'));
  ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'nl-BE' });
  ctx.setDefaultTimeout(5000); fouten = [];
  await nieuw();
});
afterEach(async () => { await ctx.close(); await server.stop(); fs.rmSync(map, { recursive: true }); assert.deepEqual(fouten, []); });
async function nieuw() {
  p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(e.message));
  p.on('console', (m) => m.type() === 'error' && fouten.push(m.text()));
  await p.goto(server.url); await p.waitForSelector('h1');
}
const kop = (t) => p.locator('h1', { hasText: t }).waitFor();
const tik = (t) => p.getByRole('button', { name: t }).first().click();
const offlineKlaar = () => p.getByText('Klaar voor offline gebruik').waitFor();
/** Bewaart een set zoals een mens: niet binnen de beveiliging tegen dubbel tikken. */
async function set(gewicht, reps) {
  if (gewicht !== undefined) await p.fill('#gewicht', String(gewicht));
  if (reps !== undefined) await p.fill('#reps', String(reps));
  await p.waitForTimeout(650); await tik(/^(Set klaar|Correctie bewaren)$/);
}
const opgeslagen = () => p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(); const w = await o.workouts.alles(); o.sluit(); return w; }, server.url + 'js/opslag.js');
const zet = (lijst) => p.evaluate(async ([u, l]) => { const o = await (await import(u)).openOpslag(); for (const w of l) await o.workouts.bewaar(w); o.sluit(); }, [server.url + 'js/opslag.js', lijst]);
const oud = (week, sessie, training, oefs, dag = '01') => ({ id: `${week}.${sessie}`, week, sessie, training, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: `2026-12-${dag}T18:40:00+01:00`,
  oefeningen: Object.entries(oefs).map(([id, sets]) => ({ id, naam: id, doel: { sets: sets.length, min: 8, max: 12 }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })) })) });

test('E19, E21: start en traint zonder server; geen ander netwerkverkeer', async () => {
  const buiten = []; ctx.on('request', (r) => { if (!r.url().startsWith(server.url)) buiten.push(r.url()); });
  await offlineKlaar(); await p.close(); await server.stop();
  await nieuw(); await kop('Training A'); await tik(/Lat Pulldown/); await set(); await kop('Kies een oefening');
  assert.ok(await p.evaluate(async () => (await document.fonts.load('800 20px "Sofia Sans Condensed"')).length === 1));
  assert.deepEqual(buiten, []);
  server = await start(path.join(map, 'docs'));
});
test('E20: voldoet aan de installatie-eisen van Chrome', async () => {
  await offlineKlaar();
  const { installabilityErrors } = await (await ctx.newCDPSession(p)).send('Page.getInstallabilityErrors');
  assert.deepEqual(installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
});
test('E20: een update wacht tot de workout afgerond is', async () => {
  await offlineKlaar(); await p.reload(); await offlineKlaar();
  await tik(/Lat Pulldown/); await set();
  const f = path.join(map, 'docs/js/schermen/vandaag.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('Andere sessie', 'Nieuwe versie'));
  execFileSync('node', [path.join(map, 'tools/versie.cjs')]);
  await p.reload();
  const wachtend = () => p.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting);
  for (let i = 0; i < 50 && !await wachtend(); i++) await p.waitForTimeout(100);
  assert.ok(await wachtend(), 'update is opgehaald');
  await p.waitForTimeout(800); await kop('Kies een oefening');
  assert.ok(await wachtend(), 'update wacht nog');
  await tik('Training nu afronden'); await tik('Ja, afronden');
  await p.getByRole('button', { name: 'Nieuwe versie' }).waitFor();
  assert.equal((await opgeslagen())[0].status, 'klaar');
});
test('E3, E4, E7: volledige training A in willekeurige volgorde', async () => {
  const volgorde = [/Abdominal/, /Shoulder/, /Squat/, /Curl.*10 kg/, /Lat Pulldown/, /Leg Curl/, /Pushdown/, /Liggende/];
  for (const x of volgorde) { await tik(x); await set(); await p.locator('h1', { hasText: /Kies een|Alles/ }).waitFor(); }
  await kop('Alles gedaan'); await tik('Training afronden'); await kop('Training B');
  const [w] = await opgeslagen();
  assert.equal(w.status, 'klaar'); assert.ok(w.einde >= w.start); assert.equal('actief' in w, false);
  assert.deepEqual(w.oefeningen.map((x) => x.id), ['matrix-abdominal-crunch', 'shoulder-press', 'matrix-perfect-squat', 'dumbbell-curl', 'lat-pulldown', 'single-leg-leg-curl', 'cable-triceps-pushdown', 'matrix-supine-chest-press']);
  assert.equal(w.oefeningen[2].sets[0].gewicht, 40);
});
test('E3: superset in training B gaat meteen door', async () => {
  await zet([oud(1, 1, 'A', { 'lat-pulldown': [[52, 9]] })]); await p.reload(); await kop('Training B');
  await tik(/Dumbbell Curl/); await kop('Dumbbell Curl'); await set(); await kop('Cable Triceps Pushdown'); await set(); await kop('Kies een oefening');
  assert.deepEqual((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen.map((x) => x.id), ['dumbbell-curl', 'cable-triceps-pushdown']);
});
test('E16, E3: onderbreken, sluiten en hervatten', async () => {
  await zet([1, 2, 3].map((s) => oud(1, s, 'A', {}))); await zet([oud(2, 1, 'B', {})]); await p.reload(); await kop('Training A');
  await tik(/Squat/); await set(42.5, 10); await p.getByText('Set 2 van 2').waitFor();
  assert.equal(await p.inputValue('#gewicht'), '42,5', 'set 2 neemt het gewicht over');
  await p.close(); await nieuw(); await kop('Matrix Perfect Squat'); await p.getByText('Set 2 van 2').waitFor();
  await tik('Lijst'); await tik(/Lat Pulldown/); await set(); await set(); await kop('Kies een oefening');
  await tik(/Squat.*Ga verder/); await p.getByText('Set 2 van 2').waitFor();
});
test('E5: set corrigeren en wissen', async () => {
  await tik(/Squat/); await set(40, 11); await tik(/^Corrigeer/); await p.getByText('Set 1 corrigeren').waitFor();
  await set('41,5', 9);
  await p.getByRole('button', { name: /Set 1: 41,5 kg × 9/ }).click(); await tik('Set wissen'); await p.getByText('Set 1 van 1').waitFor();
  assert.deepEqual((await opgeslagen())[0].oefeningen, []);
});
test('E4: dubbel tikken bewaart één set, ongeldige invoer geen', async () => {
  await zet([1, 2, 3].map((s) => oud(1, s, 'A', {}))); await p.reload(); await kop('Training B');
  await tik(/Hip Abduction.*kies gewicht/); await set(); await p.getByText('Vul een gewicht in').waitFor();
  await set('zwaar', 12); assert.deepEqual((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen, []);
  await p.fill('#gewicht', '35'); await p.waitForTimeout(650);
  await p.getByRole('button', { name: 'Set klaar' }).dblclick(); await p.getByText('Set 2 van 2').waitFor(); await p.waitForTimeout(300);
  assert.equal((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen[0].sets.length, 1);
});
test('E4, E10: knoppen, vorige keer en verhoging', async () => {
  await zet([oud(1, 1, 'A', { 'matrix-perfect-squat': [[40, 12]] }), oud(1, 2, 'B', {})]); await p.reload(); await kop('Training A');
  await p.getByRole('button', { name: /Squat.*45 kg totaal\s*\+5/ }).click();
  await p.getByText('Vorige keer: 40 kg × 12').waitFor(); await p.getByText('5 kg erbij').waitFor();
  await tik('Gewicht verlagen'); await tik('Reps verlagen'); await tik('Reps verlagen');
  assert.deepEqual([await p.inputValue('#gewicht'), await p.inputValue('#reps')], ['40', '10']);
});
test('E6: notitie komt terug en blijft gewone tekst', async () => {
  await tik(/Squat/); await tik('Wijzig'); await p.fill('textarea', '<b>stand 4</b>'); await tik("Bewaren"); await p.getByText("Notitie: <b>stand 4</b>").waitFor();
  await p.reload(); await p.getByText('Notitie: <b>stand 4</b>').waitFor();
});
test('E2: andere sessie kiezen, ook training C met lichaamsgewicht', async () => {
  await tik('Andere sessie'); await kop('Kies een sessie');
  await p.getByRole('group', { name: 'Week 3' }).getByRole('button', { name: /^C/ }).click(); await kop('Training C');
  await tik(/Knee Raise/); assert.equal(await p.locator('#gewicht').count(), 0); await set(undefined, 14);
  assert.equal((await opgeslagen())[0].oefeningen[0].sets[0].gewicht, null);
});
test('E7: annuleren zonder sets, en eerder afronden', async () => {
  await tik(/Squat/); await tik('Lijst'); await tik('Training annuleren'); await tik('Ja, annuleren'); await kop('Training A');
  assert.deepEqual(await opgeslagen(), []);
  await tik(/Squat/); await set(); await kop('Kies een'); await tik('Training nu afronden'); await p.getByText('7 oefeningen').waitFor(); await tik('Ja, afronden'); await kop('Training B');
  const [w] = await opgeslagen(); assert.equal(w.oefeningen.length, 8); assert.equal(w.oefeningen.filter((x) => x.sets.length).length, 1);
});
test('terugknop van Android gaat naar het vorige scherm', async () => {
  await tik('Andere sessie'); await kop('Kies een sessie'); await p.goBack(); await kop('Training A');
  await tik(/Squat/); await kop('Squat'); await p.goBack(); await kop('Kies een oefening');
});
test('E23: geen zijwaarts schuiven op een smal scherm', async () => {
  await p.setViewportSize({ width: 320, height: 640 });
  const past = async () => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await p.textContent('h1'));
  await past(); await tik('Andere sessie'); await kop('Kies een sessie'); await past(); await p.goBack(); await kop('Training A');
  await tik(/Liggende/); await kop('Liggende'); await past(); await set(); await kop('Kies een oefening'); await past();
});
