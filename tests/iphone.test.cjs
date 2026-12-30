// Bootst na wat een iPhone anders doet: niet trillen, niet geïnstalleerd (E36). Dit vervangt geen echte iPhone.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { kop, tik, set, opgeslagen } = t;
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
