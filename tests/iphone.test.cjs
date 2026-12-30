// Bootst na wat een iPhone anders doet: niet trillen, niet geïnstalleerd (E36). Dit vervangt geen echte iPhone.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { devices } = require('playwright');
const { kop, tik, set, opgeslagen, inhoud, zet, oud } = t;
async function iphone(standalone = true, klok = false) {
  await t.p.close(); t.p = await t.ctx.newPage(); if (klok) await t.p.clock.install();
  await t.p.addInitScript((s) => {
    delete Navigator.prototype.vibrate; Object.defineProperty(navigator, 'standalone', { value: s }); Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
    window.tonen = 0; const o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.tonen++; return o.call(this); };
  }, standalone);
  await t.p.goto(t.server.url); await t.p.waitForSelector('h1');
}
const tonen = () => t.p.evaluate(() => window.tonen);
const naarEinde = async () => { await t.p.clock.runFor(700); await tik('Set klaar'); await t.p.getByText('Set 2 van 2').waitFor(); await t.p.clock.runFor(61000); };

test('G7: in Safari komt eerst de uitleg om te installeren', async () => {
  await iphone(false); await kop('Zet de app op je beginscherm'); await tik('Toch verder in Safari'); await kop('Training A');
  await iphone(true); await kop('Training A');
});
test('G8: einde van de rust kleurt het scherm op en geeft één keer geluid', async () => {
  await iphone(true, true); await tik(/Leg Curl/); await kop('Single'); await naarEinde();
  await t.p.getByText('Hierna: Single-leg Leg Curl, set 2 van 2').waitFor(); assert.equal(await tonen(), 2);
  const vak = await t.p.locator('dialog.vol').boundingBox(), scherm = t.p.viewportSize(); assert.deepEqual([vak.width, vak.height], [scherm.width, scherm.height]);
  await t.p.clock.runFor(3000); assert.equal(await tonen(), 2);
  await tik('Verder'); await t.p.locator('dialog').waitFor({ state: 'detached' }); await t.p.locator('.rust').waitFor({ state: 'detached' });
  await t.p.clock.runFor(700); await tik('Set klaar'); await kop('Kies een oefening'); assert.equal((await opgeslagen())[0].oefeningen[0].sets.length, 2);
});
test('G8: geluid uitzetten blijft bewaard; het scherm kleurt nog wel op', async () => {
  await iphone(true, true); await tik('Instellingen'); await tik(/Geluid na de rust.*Aan/); await t.p.getByRole('button', { name: /Geluid.*Uit/ }).waitFor();
  await t.p.reload(); await kop('Training A'); await tik(/Leg Curl/); await kop('Single'); await naarEinde(); await t.p.locator('dialog.vol').waitFor(); assert.equal(await tonen(), 0);
});
test('E9: Android houdt het trillen, zonder geluid of instelling ervoor', async () => {
  await tik('Instellingen'); await kop('Instellingen'); assert.equal(await t.p.getByText('Geluid na de rust').count(), 0);
});
test('E36: invoervelden zijn groot genoeg om niet in te zoomen, en het icoon klopt', async () => {
  const klein = () => t.p.evaluate(() => [...document.querySelectorAll('input, select, textarea')].filter((e) => e.type !== 'file' && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id));
  await tik(/Squat/); await kop('Squat'); assert.deepEqual(await klein(), []); await tik('Wijzig'); assert.deepEqual(await klein(), []); await t.p.locator('dialog').getByText('Terug').click();
  await tik('Lijst'); await tik('Training annuleren'); await tik('Ja, annuleren'); await kop('Training A');
  await tik('Geschiedenis'); await tik('Oude training'); await kop('toevoegen'); assert.deepEqual(await klein(), []); await tik('Verder'); await kop('Training A'); assert.deepEqual(await klein(), []);
  const maat = await t.p.evaluate(async () => { const i = new Image(); i.src = document.querySelector('[rel=apple-touch-icon]').href; await i.decode(); return i.naturalWidth; }); assert.equal(maat, 180);
});
test('G5, UC12: een back-up van Android klopt op een nieuwe iPhone, en omgekeerd', async () => {
  await zet([oud(1, 1, 'A', { 'matrix-perfect-squat': [[40, 12], [42.5, 9]] }, '01')]); await t.p.reload(); await kop('Training B'); await tik('Schema'); await tik('Nieuwe oefening'); await t.p.fill('#naam', 'Kabel; "zwaar" ë'); await t.p.fill('#notitie', 'stand 4'); await tik('Bewaren'); await kop('Programma aanpassen'); await tik('Vandaag');
  const was = await inhoud(), android = t.p;
  const bewaar = async (p) => { await p.getByRole('button', { name: 'Instellingen' }).click(); const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Back-up bewaren' }).click()]); return d.path(); };
  const bestand = await bewaar(android), ctx = await android.context().browser().newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined, locale: 'nl-BE' }); ctx.setDefaultTimeout(5000);
  try {
    const p = await ctx.newPage(); await p.addInitScript(() => { delete Navigator.prototype.vibrate; Object.defineProperty(navigator, 'standalone', { value: true }); });
    await p.goto(t.server.url); await p.locator('h1', { hasText: 'Welkom' }).waitFor(); await p.setInputFiles('#herstel', bestand); await p.getByRole('button', { name: 'Ja, vervangen' }).click(); await p.getByRole('button', { name: 'Sluiten' }).click(); await p.getByRole('button', { name: /^Start training/ }).click(); await p.locator('h1', { hasText: 'Training B' }).waitFor();
    t.p = p; assert.deepEqual(await inhoud(), was); await tik(/Hip Abduction/); await kop('Hip'); await set(30, 12); await p.getByText('Set 2 van 2').waitFor(); await tik('Lijst'); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten'); const later = await inhoud(), terug = await bewaar(p);
    t.p = android; await android.setInputFiles('#herstel', terug); await tik('Ja, vervangen'); await tik('Sluiten'); assert.deepEqual(await inhoud(), later); assert.equal(later.workouts.length, 2);
  } finally { t.p = android; await ctx.close(); }
});
