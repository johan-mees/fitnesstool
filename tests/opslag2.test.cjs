// Scenario's R1 tot R14 uit specs/10-eisen-opslag.md: gegevens beschermen.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const t = require('./hulp.cjs');
const { set, opgeslagen, nakijken, offlineKlaar, inhoud } = t;
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const tekst = (x) => t.p.getByText(x).first().waitFor(), thuis = () => t.p.locator('main.thuis').waitFor(), dicht = () => t.p.locator('dialog').waitFor({ state: 'detached' });
const herinnering = () => t.p.locator('.herinner').count();
const O = (id, naam) => ({ id, naam, eenheid: 'kg', perKant: false }), R = (id) => ({ id, sets: 2, min: 8, max: 12, startgewicht: 40, stap: 5, rustSec: 90, superset: false });
const geleden = (d) => new Date(Date.now() - d * 86400000).toISOString();
const doe = (d) => ({ id: `w${d}`, sessie: 'benen', naam: 'Benen', programma: null, week: null, nr: null, plek: null, status: 'klaar', start: geleden(d), einde: geleden(d - 0.02),
  oefeningen: [{ id: 'squat', naam: 'Squat', doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: [{ gewicht: 40, reps: 10 }] }] });
/** Zet gegevens klaar, met trainingen en een laatste back-up van een aantal dagen geleden. */
async function begin(dagen = [], backup = null) {
  await t.p.evaluate(async ([u, d, b]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); if (b) await o.instellingen.bewaar('laatsteBackup', b); else await o.instellingen.verwijder('laatsteBackup'); o.sluit(); }, [t.server.url + 'js/opslag.js',
    { workouts: dagen.map(doe), oefeningen: [O('squat', 'Squat')], sessies: [{ id: 'benen', naam: 'Benen', oefeningen: [R('squat')] }], programma: { id: 'p', naam: 'Sterker', weken: [{ id: 'w', plekken: [{ id: 'a', sessie: 'benen' }] }] } }, backup && geleden(backup)]);
  await t.p.reload(); await thuis();
}
/** Bootst na wat de browser antwoordt op de vraag om blijvende opslag. */
const browser = (antwoord) => t.p.addInitScript((a) => { window.gevraagd = 0; for (const [k, f] of [['persisted', async () => false], ['persist', async () => { window.gevraagd++; if (a === 'fout') throw new Error('nee'); return a; }]]) Object.defineProperty(StorageManager.prototype, k, { configurable: true, value: a === 'onbekend' ? undefined : f }); }, antwoord);
const gevraagd = () => t.p.evaluate(() => window.gevraagd);
/** Elke schrijfactie geeft de fout die Chrome bij een volle schijf geeft: QuotaExceededError, zonder uitleg. De wijziging gaat eerst wel door, zodat ook het terugdraaien getest wordt. */
const vol = (aan) => t.p.evaluate((aan) => {
  const P = IDBObjectStore.prototype; window.echt ??= { put: P.put, add: P.add, delete: P.delete };
  for (const k of ['put', 'add', 'delete']) P[k] = !aan ? window.echt[k] : function (...a) { window.echt[k].apply(this, a); throw new DOMException('', 'QuotaExceededError'); };
}, aan);

test('R1, E55: een lege app vraagt nog niets, tot er iets te bewaren is', async () => {
  await t.leeg(); await browser(true); await t.p.reload(); await kop('Welkom'); await t.p.waitForTimeout(200); assert.equal(await gevraagd(), 0);
  await tik(/^Programma maken/); await t.p.locator('dialog input').fill('Benen'); await t.p.locator('dialog').getByText('Bewaren', { exact: true }).click(); await kop('Benen'); await t.p.waitForFunction(() => window.gevraagd === 1);
});
test('R2, R3: vraagt één keer en toont bescherming en grootte', async () => {
  await browser(true); await begin([3]); await t.p.waitForFunction(() => window.gevraagd === 1); assert.equal(await t.p.locator('dialog').count(), 0);
  await tik(/^Instellingen/); await kop('Instellingen'); await t.p.locator('#opslag', { hasText: /opruimen\s*Beschermd/ }).waitFor(); await tekst('minder dan 0,1 MB'); await tekst('wist je gegevens niet vanzelf'); assert.equal(await gevraagd(), 1);
  await begin(Array.from({ length: 1000 }, (_, i) => i + 1), 1); await tik(/^Instellingen/); await tekst(/^ongeveer 0,\d MB$/);
});
test('R4: weigert de browser, kent hij het niet of geeft hij een fout, dan staat dat er', async () => {
  for (const a of [false, 'onbekend', 'fout']) { await browser(a); await begin([3]); await tik(/^Instellingen/); await kop('Instellingen'); await tekst('Niet beschermd'); await tekst('Bewaar daarom regelmatig een back-up'); await t.p.goBack(); await thuis(); }
});
test('R5, R6, E56: telefoon vol tijdens een set, en daarna opnieuw', async () => {
  await begin(); await tik(/^Start training/); await tik(/^Squat/); await kop('Squat'); const was = await opgeslagen(); await vol(true);
  await set(42.5, 11); await tekst('Je telefoon is vol'); await tekst('Deze set is niet bewaard. Maak plaats vrij'); await tekst('tik opnieuw op Set klaar'); assert.deepEqual(await opgeslagen(), was); await tik('Sluiten'); await dicht();
  assert.deepEqual([await t.p.inputValue('#gewicht'), await t.p.inputValue('#reps')], ['42.5', '11']); await tekst('Set 1 van 2');
  await vol(false); await t.p.waitForTimeout(700); await tik('Set klaar'); await tekst('Set 2 van 2'); assert.deepEqual((await opgeslagen())[0].oefeningen[0].sets.map((s) => [s.gewicht, s.reps]), [[42.5, 11]]);
});
test('R7: een sessie, een oude training en een back-up terugzetten bij een volle telefoon', async () => {
  await begin([3]); const was = await inhoud(); const { maakBackup } = await import('../docs/js/backup.js'); const bestand = maakBackup({ workouts: [], oefeningen: [], sessies: [], programma: null }); await vol(true);
  await tik(/^Instellingen/); await kop('Instellingen'); await t.p.setInputFiles('#herstel', { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from(bestand) }); await tik('Ja, vervangen'); await tekst('Je telefoon is vol'); await tekst('Er is niets gewijzigd. Maak plaats vrij'); await tik('Sluiten'); await dicht(); assert.deepEqual(await inhoud(), was);
  await tik('Terug'); await thuis(); await tik(/^Programma aanpassen/); await tik('Nieuwe sessie'); await t.p.locator('dialog input').fill('Boven'); await t.p.locator('dialog').getByText('Bewaren', { exact: true }).click(); await tekst('Je telefoon is vol'); await tik('Sluiten'); await dicht(); assert.deepEqual(await inhoud(), was);
  await t.p.goBack(); await thuis(); await tik(/^Geschiedenis/); await t.p.locator('main .lijst button').first().click(); await kop('Benen'); await t.p.fill('#reps-squat-1', '9'); await t.p.locator('#reps-squat-1').press('Tab'); await tekst('Niet bewaard: je telefoon is vol'); assert.deepEqual(await inhoud(), was);
});
test('R8, R12, E57: de herinnering telt de trainingen, en verdwijnt na een back-up', async () => {
  await begin([20, 14, 11, 8, 5, 2], 15); await tekst('Tijd voor een back-up'); await tekst('5 trainingen staan nog in geen back-up'); await t.p.locator('.herinner').click(); await kop('Instellingen');
  await Promise.all([t.p.waitForEvent('download'), tik('Back-up bewaren')]); await tekst('Laatste back-up'); await t.p.goBack(); await thuis(); assert.equal(await herinnering(), 0); await t.p.reload(); await thuis(); assert.equal(await herinnering(), 0);
});
test('R9, R10: niet getraind of een recente back-up geeft geen herinnering', async () => {
  await begin([20, 16], 15); assert.equal(await herinnering(), 0); await begin([10, 5], 13.9); assert.equal(await herinnering(), 0);
});
test('R11: nooit een back-up telt vanaf de eerste training', async () => {
  await begin([15]); await tekst('1 training staat nog in geen back-up'); await begin([13, 2]); assert.equal(await herinnering(), 0); await begin(); assert.equal(await herinnering(), 0);
});
test('R13: geen herinnering tijdens een training, daarna wel', async () => {
  await begin([16]); assert.equal(await herinnering(), 1); await tik(/^Start training/); await tik(/^Squat/); await kop('Squat'); await set(40, 12); await tekst('Set 2 van 2'); await tik('Lijst'); await tik('Startpagina'); await thuis(); assert.equal(await herinnering(), 0);
  await tik(/^Verder trainen/); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten'); await thuis(); await tekst('2 trainingen staan nog in geen back-up');
});
test('R14: leesbaar en passend op een smalle telefoon, zonder internet', async () => {
  await browser(false); await offlineKlaar(); await t.p.setViewportSize({ width: 320, height: 640 }); await begin([16, 3]); await offlineKlaar(); await t.server.stop(); const fout = [], kijk = async (n) => fout.push(...await nakijken(n));
  await t.p.reload(); await thuis(); await kijk('start'); await t.p.locator('.herinner').click(); await kop('Instellingen'); await kijk('instellingen'); assert.deepEqual(fout, []); t.server = await require('./server.cjs').start(path.join(t.map, 'docs'));
});
