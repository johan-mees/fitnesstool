const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { kop, tik, set, opgeslagen, zet, oud } = t;

// ---- Rusttimer ----
const rust = () => t.p.locator('.rust'), tijd = async () => (await t.p.textContent('.rust .tijd')).split(':').reduce((m, s) => m * 60 + Number(s), 0);
const bijna = (n, v, marge = 3) => assert.ok(v <= n && v >= n - marge, `${v} is niet bijna ${n}`);
test('E8: rust start na elke set met de juiste tijd en is aan te passen', async () => {
  await tik(/Squat/); assert.equal(await rust().count(), 0); await set(); await t.p.getByText('Set 2 van 2').waitFor(); bijna(120, await tijd());
  await t.p.fill('#reps', '9'); await tik('+15 s'); await t.p.waitForTimeout(400); bijna(135, await tijd());
  await tik('−15 s'); await t.p.waitForTimeout(400); bijna(120, await tijd());
  assert.equal(await t.p.inputValue('#reps'), '9', 'ingetypte waarde blijft staan');
  await t.p.reload(); await rust().waitFor(); bijna(120, await tijd(), 8);
  await tik('Overslaan'); await rust().waitFor({ state: 'detached' });
  await set(); await kop('Kies een oefening'); bijna(120, await tijd());
  await tik(/Leg Curl/); await kop('Single-leg'); bijna(120, await tijd(), 8);
  await set(); await t.p.getByText('Set 2 van 2').waitFor(); bijna(60, await tijd());
});
test('E8: geen rust binnen de superset, 60 s erna, en geen rust na de laatste set', async () => {
  await zet([oud(1, 1, 'A', {})]); await t.p.reload(); await kop('Training B');
  await tik(/Dumbbell Curl/); await set(); await kop('Cable Triceps Pushdown'); assert.equal(await rust().count(), 0);
  await set(); await kop('Kies een oefening'); bijna(60, await tijd());
  for (const x of [/Hip/, /Zittende/, /Seated/, /Leg Ext/, /Lateral/, /Calf/, /Back/]) { await tik(x); await set(30); await t.p.getByText('Set 2 van 2').waitFor(); await set(30); await t.p.locator('h1', { hasText: /Kies een|Alles/ }).waitFor(); }
  await kop('Alles gedaan'); assert.equal(await rust().count(), 0);
  await tik('Training afronden'); await tik('Sluiten'); await kop('Training A'); assert.equal((await opgeslagen()).some((w) => 'rust' in w), false);
});
test('E9: trilt één keer op tijd, en niet te laat na het wisselen van app', async () => {
  await t.p.close(); t.p = await t.ctx.newPage(); await t.p.clock.install();
  await t.p.addInitScript(() => { window.trillingen = 0; navigator.vibrate = () => { window.trillingen++; return true; }; });
  await t.p.goto(t.server.url); await kop('Training A'); const trillingen = () => t.p.evaluate(() => window.trillingen);
  const klik = async () => { await t.p.clock.runFor(700); await tik('Set klaar'); };
  await tik(/Leg Curl/); await kop('Single'); await klik(); await t.p.getByText('Set 2 van 2').waitFor();
  await t.p.clock.fastForward(30000); await t.p.clock.runFor(300); bijna(30, await tijd()); assert.equal(await trillingen(), 0);
  await t.p.clock.runFor(31000); await t.p.getByText('Rust voorbij').waitFor(); assert.equal(await trillingen(), 1);
  await t.p.clock.runFor(5000); assert.equal(await trillingen(), 1);
  await klik(); await kop('Kies een oefening'); await t.p.clock.fastForward(200000); await t.p.clock.runFor(300);
  await t.p.getByText('Rust voorbij').waitFor(); assert.equal(await trillingen(), 1);
});
test('E9: scherm blijft aan tijdens de workout en daarna niet meer', async () => {
  await t.p.close(); t.p = await t.ctx.newPage();
  await t.p.addInitScript(() => { window.sloten = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.sloten++; return { released: false, addEventListener() {}, async release() { window.sloten--; } }; } } }); });
  await t.p.goto(t.server.url); await kop('Training A'); const sloten = () => t.p.evaluate(() => window.sloten);
  assert.equal(await sloten(), 0); await tik(/Squat/); await kop('Squat'); await set(); await t.p.getByText('Set 2 van 2').waitFor(); assert.equal(await sloten(), 1);
  await tik('Lijst'); await tik('Training nu afronden'); await tik('Ja, afronden'); await tik('Sluiten'); await kop('Training B'); assert.equal(await sloten(), 0);
});
