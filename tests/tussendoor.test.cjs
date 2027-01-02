// Scenario's H1 tot H15 uit specs/9-eisen-tussendoor.md: tijdens een training naar de startpagina.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const t = require('./hulp.cjs');
const { set, opgeslagen, nakijken, offlineKlaar } = t;
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const tekst = (x) => t.p.getByText(x).first().waitFor(), thuis = () => t.p.locator('main.thuis').waitFor();
const knop = (x) => t.p.getByRole('button', { name: x }).first(), diep = () => t.p.evaluate(() => history.state?.diep ?? 0);
const O = (id, naam) => ({ id, naam, eenheid: 'kg', perKant: false }), R = (id) => ({ id, sets: 2, min: 8, max: 12, startgewicht: 40, stap: 5, rustSec: 90, superset: false });
const doe = (dag) => ({ id: dag, sessie: 'boven', naam: 'Boven', programma: null, week: null, nr: null, plek: null, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: `2026-12-${dag}T18:40:00+01:00`,
  oefeningen: [{ id: 'lat', naam: 'Lat', doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: [{ gewicht: 50, reps: 10 }, { gewicht: 50, reps: 9 }] }, { id: 'curl', naam: 'Curl', doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: [] }] });
async function begin(workouts = []) {
  await t.p.evaluate(async ([u, d]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); o.sluit(); }, [t.server.url + 'js/opslag.js',
    { workouts, oefeningen: [O('squat', 'Squat'), O('lat', 'Lat Pulldown'), O('curl', 'Leg Curl')], sessies: [{ id: 'benen', naam: 'Benen', oefeningen: [R('squat'), R('curl')] }, { id: 'boven', naam: 'Boven', oefeningen: [R('lat')] }], programma: { id: 'p', naam: 'Sterker', weken: [{ id: 'w', plekken: [{ id: 'a', sessie: 'benen' }, { id: 'b', sessie: 'boven' }] }] } }]);
  await t.p.reload(); await thuis();
}
const train = async () => { await tik(/^Start training/); await tik(/^Squat/); await kop('Squat'); };
const eenSet = async () => { await train(); await set(40, 12); await tekst('Set 2 van 2'); await tik('Lijst'); await kop('Kies een oefening'); };
const naarStart = async () => { await tik('Startpagina'); await thuis(); await t.p.waitForTimeout(60); };

test('H1, E52: zonder set vervalt de training vanzelf, met de knop en met de telefoon', async () => {
  await begin(); await train(); await tik('Lijst'); await kop('Kies een oefening'); await naarStart(); await knop(/^Start training/).waitFor(); await tekst('Week 1, sessie 1: Benen'); assert.equal((await opgeslagen()).length, 0); assert.equal(await diep(), 0); assert.ok(await knop(/^Programma aanpassen/).isEnabled());
  await train(); await t.p.goBack(); await kop('Kies een oefening'); await t.p.goBack(); await thuis(); await knop(/^Start training/).waitFor(); await t.p.waitForTimeout(60); assert.equal((await opgeslagen()).length, 0);
  // Een zelf gekozen sessie blijft klaarstaan.
  await tik(/^Start training/); await tik('Andere sessie'); await tik(/Boven/); await tik('Deze sessie doen'); await tik(/^Lat/); await kop('Lat'); await tik('Lijst'); await naarStart(); await tekst('Week 1, sessie 2: Boven');
});
test('H2: een wissel of toegevoegde oefening houdt de training in stand', async () => {
  await begin(); await train(); await tik('Wisselen'); await tik(/^Lat/); await kop('Lat'); await tik('Lijst'); await kop('Kies een oefening'); await naarStart(); await tekst('Benen: 0 van 4 sets gedaan'); await tik(/^Verder trainen/); await tekst('in plaats van Squat'); assert.equal((await opgeslagen()).length, 1);
});
test('H3, H4, H5, H12, E53: verder trainen met al mijn sets, ook na sluiten', async () => {
  await begin(); await eenSet(); await naarStart(); await tekst('Benen: 1 van 4 sets gedaan'); assert.equal(await knop(/^(Start training|Losse sessie)/).count(), 0);
  await tik(/^Verder trainen/); await kop('Kies een oefening'); await tekst('40 kg × 12'); await t.p.goBack(); await thuis(); assert.equal(await diep(), 0);
  await tik(/^Verder trainen/); await tik(/^Squat/); await tekst('Set 2 van 2'); await set(40, 11); await kop('Kies een oefening'); await naarStart(); await tekst('Benen: 2 van 4 sets gedaan'); const was = await opgeslagen();
  await t.p.close(); await t.nieuw(); await kop('Kies een oefening'); await t.p.goBack(); await thuis(); assert.deepEqual(await opgeslagen(), was);
  await tik(/^Verder trainen/); await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten'); await thuis(); await tekst('Week 1, sessie 2: Boven'); await t.p.waitForTimeout(60); assert.equal(await diep(), 0); assert.ok(await knop(/^Programma aanpassen/).isEnabled());
});
test('H6, H7: de rust loopt door op de startpagina, en het signaal komt op elk scherm', async () => {
  await t.p.addInitScript(() => { window.getrild = 0; navigator.vibrate = () => { window.getrild++; return true; }; }); await begin([doe('10')]); await eenSet(); const eind = (await opgeslagen()).find((w) => w.status === 'bezig').rust.einde;
  await naarStart(); assert.match(await t.p.locator('.rust .tijd').textContent(), /^1:[23]\d$/); await tik('+15 s'); await t.p.waitForTimeout(80); assert.equal((await opgeslagen()).find((w) => w.status === 'bezig').rust.einde, eind + 15000);
  for (let i = 0; i < 6; i++) { await tik('−15 s'); await t.p.waitForTimeout(40); }
  const rest = (await opgeslagen()).find((w) => w.status === 'bezig').rust.einde - Date.now(); assert.ok(rest > 0 && rest < 16000, String(rest));
  await tik(/^Voortgang/); await kop('sessies'); assert.equal(await t.p.evaluate(() => window.getrild), 0); await t.p.waitForFunction(() => window.getrild === 1, null, { timeout: 17000 }); await t.p.goBack(); await thuis(); await tekst('Rust voorbij'); await tik('Sluiten'); await t.p.locator('.rust').waitFor({ state: 'detached' });
});
test('H8, E54: een oude training is alleen te lezen', async () => {
  await begin([doe('10')]); await eenSet(); await naarStart(); const was = await opgeslagen();
  await tik(/^Geschiedenis/); await kop('Geschiedenis'); assert.equal(await knop('Oude training toevoegen').count(), 0); await tik(/10 december/); await kop('Boven'); await tekst('Je bent aan het trainen'); await tekst('50 kg × 10, 9'); await tekst('niet gedaan'); assert.equal(await t.p.locator('input, main button').count(), 0); assert.equal(await knop(/Verwijder|hervatten/).count(), 0); await tik('Terug'); await kop('Geschiedenis'); await tik('Terug'); await thuis();
  await tik(/^Voortgang/); await kop('sessies'); while (!await knop(/^10 december/).count()) await tik('Vorige maand'); await tik(/^10 december/); await kop('Boven'); await tekst('Je bent aan het trainen'); await t.p.goBack(); await kop('sessies'); await tik(/^Lat Pulldown/); await kop('Lat'); await t.p.goBack(); await t.p.goBack(); await thuis(); assert.deepEqual(await opgeslagen(), was);
  await tik(/^Verder trainen/); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten'); await tik(/^Geschiedenis/); await tik(/10 december/); await t.p.locator('#reps-lat-1').waitFor();
});
test('H9, H10, H11: aanpassen en terugzetten zijn dicht, een back-up bewaren lukt', async () => {
  await begin(); await eenSet(); await naarStart(); assert.ok(await knop(/^Programma aanpassen/).isDisabled()); await tekst('Kan weer als je training klaar is');
  await tik(/^Instellingen/); await kop('Instellingen'); for (const x of ['Terugzetten', /^Ongedaan maken/, 'App leegmaken']) assert.ok(await knop(x).isDisabled(), String(x));
  const [d] = await Promise.all([t.p.waitForEvent('download'), tik('Back-up bewaren')]), b = JSON.parse(fs.readFileSync(await d.path(), 'utf8')); assert.equal(b.workouts[0].status, 'bezig'); assert.equal(b.workouts[0].oefeningen[0].sets.length, 1); await tekst('Laatste back-up');
  await tik(/^Zo werkt/); await kop('Zo werkt'); await tik('Terug'); await kop('Instellingen'); await tik(/^Uitvoering bijhouden/); await t.p.getByRole('button', { name: /^Uitvoering bijhouden.*Aan$/ }).waitFor(); await tik('Terug'); await thuis(); await tekst('Benen: 1 van 4 sets gedaan');
  // Ook meteen na het starten, zonder de app te herladen, telt de lopende training niet mee in de geschiedenis.
  await tekst('0 trainingen'); await tik(/^Voortgang/); await kop('sessies'); assert.equal(await t.p.getByText('40 kg').count(), 0);
});
test('H13: een training van gisteren toont haar begindatum', async () => {
  await begin(); await eenSet(); await naarStart(); assert.equal(await t.p.getByText('Begonnen op').count(), 0);
  await t.p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(), w = await o.workouts.bezig(); w.start = '2026-12-08T18:00:00+01:00'; w.rust = null; await o.workouts.bewaar(w); o.sluit(); }, t.server.url + 'js/opslag.js');
  await t.p.reload(); await kop('Kies een oefening').catch(() => kop('Squat')); if (await knop('Lijst').count()) await tik('Lijst'); await naarStart(); await tekst(/Begonnen op di 8 december/);
});
test('H14: een update wacht, ook op de startpagina, tot de training klaar is', async () => {
  await offlineKlaar(); await begin(); await offlineKlaar(); await eenSet(); await naarStart();
  const f = path.join(t.map, 'docs/js/schermen/start.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('grafieken, records en kalender', 'Nieuwe versie')); execFileSync('node', [path.join(t.map, 'tools/versie.cjs')]);
  await t.p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); for (let i = 0; i < 50 && !r.waiting; i++) await new Promise((ok) => setTimeout(ok, 100)); if (!r.waiting) throw new Error('geen update'); });
  await tik(/^Instellingen/); await kop('Instellingen'); await t.p.goBack(); await thuis(); await t.p.waitForTimeout(500); assert.equal(await knop(/Nieuwe versie/).count(), 0);
  await tik(/^Verder trainen/); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Sluiten'); await knop(/Nieuwe versie/).waitFor();
});
test('H15: leesbaar en passend op een smalle telefoon, zonder internet', async () => {
  await offlineKlaar(); await t.p.setViewportSize({ width: 320, height: 640 }); await begin([doe('10')]); await offlineKlaar(); await t.server.stop(); const fout = [], kijk = async (n) => fout.push(...await nakijken(n));
  await t.p.reload(); await thuis(); await eenSet(); await kijk('lijst'); await naarStart(); await kijk('start'); await tik(/^Instellingen/); await kijk('instellingen'); await t.p.goBack(); await thuis(); await tik(/^Geschiedenis/); await tik(/10 december/); await kop('Boven'); await kijk('lezen'); await t.p.goBack(); await t.p.goBack(); await thuis(); await tik(/^Verder trainen/); await kop('Kies een oefening');
  assert.deepEqual(fout, []); t.server = await require('./server.cjs').start(path.join(t.map, 'docs'));
});
