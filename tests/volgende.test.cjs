// Scenario's K1 tot K15 uit specs/11-eisen-gewicht.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const t = require('./hulp.cjs');
t.zonderInternet = true; // K15: alles hieronder zonder server
const { set, opgeslagen, nakijken } = t;
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const tekst = (x) => t.p.getByText(x).first().waitFor(), thuis = () => t.p.locator('main.thuis').waitFor();
const O = (id, naam, eenheid = 'kg') => ({ id, naam, eenheid, perKant: false }), R = (id, x = {}) => ({ id, sets: 2, min: 8, max: 12, startgewicht: 50, stap: 5, rustSec: 90, superset: false, ...x });
const doe = (dag, sets, volgende, sessie = 'benen') => ({ id: dag, sessie, naam: sessie, programma: null, week: null, nr: null, plek: null, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: `2026-12-${dag}T18:40:00+01:00`,
  oefeningen: [{ id: 'squat', naam: 'Squat', doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })), ...(volgende && { volgende }) }] });
async function begin({ workouts = [], uitvoering = false, superset = false } = {}) {
  await t.p.evaluate(async ([u, d, aan]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); await o.instellingen.bewaar('uitvoering', aan); o.sluit(); }, [t.server.url + 'js/opslag.js',
    { workouts, oefeningen: [O('squat', 'Squat'), O('curl', 'Leg Curl'), O('knie', 'Knee Raise', 'lichaamsgewicht'), O('hack', 'Hack Squat')], sessies: [{ id: 'benen', naam: 'Benen', oefeningen: [R('squat', { superset }), R('curl'), R('knie', { startgewicht: null, stap: 0 })] }, { id: 'kort', naam: 'Kort', oefeningen: [R('squat')] }],
      programma: { id: 'p', naam: 'Sterker', weken: [{ id: 'w', plekken: ['a', 'b', 'c'].map((id) => ({ id, sessie: 'benen' })) }] } }, uitvoering]);
  await t.p.reload(); await thuis();
}
const start = async () => { await tik(/^Start training/); await kop('Benen'); };
/** Alle sets van één oefening, vanaf het keuzescherm. */
const doeOef = async (naam, ...sets) => { await tik(naam); await kop(naam); for (const [i, [kg, reps]] of sets.entries()) { await tekst(`Set ${i + 1} van`); await set(kg, reps); } };
const groep = (naam = 'Squat') => t.p.getByRole('group', { name: `Gewicht voor de volgende keer van ${naam}` });
const kies = (kg, naam) => groep(naam).getByRole('button', { name: `${kg} kg`, exact: true }).click(), wacht = (kg, naam) => groep(naam).locator('[aria-pressed=true]', { hasText: `${kg} kg` }).waitFor();
const keuze = async () => Object.fromEntries((await opgeslagen()).at(-1).oefeningen.map((x) => [x.id, x.volgende]));
const rondAf = async () => { await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('zit erop'); };

test('K1, K2, E58: de vraag na de laatste set, en niets houdt mij tegen', async () => {
  await begin(); await start(); await tik(/^Squat/); await set(50, 12); await tekst('Set 2 van 2'); assert.equal(await t.p.inputValue('#gewicht'), '50'); assert.equal(await groep().count(), 0); await set(55, 9);
  await kop('Kies een oefening'); await tekst('Squat: welk gewicht de volgende keer?'); assert.deepEqual(await groep().locator('button').allInnerTexts(), ['50 kg', '55 kg']); await tekst('Kies je niets, dan wordt het 50 kg.'); await t.p.locator('.rust').waitFor();
  await tik(/^Leg Curl/); await kop('Leg Curl'); await tik('Lijst'); await rondAf(); assert.equal((await keuze()).squat, undefined); assert.equal(await t.p.locator('#gekozen').count(), 0); await tik('Sluiten'); await thuis(); await start(); assert.match(await t.p.getByRole('button', { name: /^Squat/ }).innerText(), /50 kg\s+gelijk/);
});
test('K3, K6, K8, E59: precies het gekozen gewicht, met de reden en op de samenvatting', async () => {
  await begin(); await start(); await doeOef('Squat', [50, 12], [55, 12]); await kies(50); await wacht(50); assert.equal(await t.p.locator('.anders').count(), 0); await kies(55); await wacht(55); assert.equal((await keuze()).squat, 55);
  await rondAf(); assert.match(await t.p.locator('#gekozen').innerText(), /Squat\s+55 kg/); assert.equal(await t.p.getByText('→').count(), 0); await tik('Sluiten'); await thuis(); await start();
  assert.match(await t.p.getByRole('button', { name: /^Squat/ }).innerText(), /55 kg\s+zelf gekozen/); await tik(/^Squat/); await tekst('Vandaag 55 kg, zoals je vorige keer koos'); assert.equal(await t.p.inputValue('#gewicht'), '55');
  // De keuze geldt voor één keer: daarna telt wat er die keer gedaan is.
  await set(55, 12); await tekst('Set 2 van 2'); await set(55, 12); await kop('Kies een oefening'); await rondAf(); await tekst('55 → 60 kg'); assert.equal(await t.p.locator('#gekozen').count(), 0);
});
test('K4: nog eens tikken haalt de keuze weg, en later wijzigen kan', async () => {
  await begin(); await start(); await doeOef('Squat', [50, 12], [55, 9]); await kies(55); await wacht(55); await kies(55); await tekst('Kies je niets'); assert.equal((await keuze()).squat, undefined);
  await tik(/^Squat/); await tekst('Welk gewicht de volgende keer?'); await kies(50); await wacht(50); await t.p.reload(); await wacht(50); assert.equal((await keuze()).squat, 50);
});
test('K5, K13: geen vraag bij gelijke gewichten, lichaamsgewicht of een wissel', async () => {
  await begin(); await start(); await doeOef('Squat', [60, 12], [60, 9]); await kop('Kies een oefening'); await doeOef('Knee Raise', [undefined, 12], [undefined, 9]); await kop('Kies een oefening'); assert.equal(await t.p.locator('.kiesgewicht').count(), 0);
  await tik(/^Leg Curl/); await kop('Leg Curl'); await tik('Wisselen'); await tik(/^Hack Squat/); await kop('Hack Squat'); await set(50, 12); await tekst('Set 2 van'); await set(55, 9); await kop('Alles gedaan'); assert.equal(await t.p.locator('.kiesgewicht').count(), 0);
  await tik(/^Hack Squat/); await tekst('Alle sets gedaan'); assert.equal(await t.p.locator('.kiesgewicht').count(), 0);
  await tik('Lijst'); await tik('Training afronden'); await tik('Corrigeren'); await t.p.locator('#kg-hack-1').waitFor(); assert.equal(await t.p.locator('.kiesgewicht').count(), 0);
});
test('K7: een correctie laat de keuze vervallen', async () => {
  await begin(); await start(); await doeOef('Squat', [50, 12], [55, 9]); await kies(55); await wacht(55); await tik('Corrigeer'); await tekst('Set 2 corrigeren'); await set(50, 9); await tekst('Alle sets gedaan'); assert.equal(await t.p.locator('.kiesgewicht').count(), 0); assert.equal((await keuze()).squat, undefined);
  await tik(/^Set 2/); await tekst('Set 2 corrigeren'); await set(60, 9); await kies(60); await wacht(60); await tik(/^Set 2/); await tik('Set wissen'); await tekst('Set 2 van 2'); assert.equal((await keuze()).squat, undefined);
});
test('K9: kiezen en wijzigen in Geschiedenis, met ongedaan maken', async () => {
  await begin({ workouts: [doe('10', [[50, 12], [55, 9]], 55)] }); await tik(/^Geschiedenis/); await tik(/10 december/); await wacht(55); await kies(50); await wacht(50); await t.p.getByText('Bewaard', { exact: true }).waitFor(); assert.equal((await keuze()).squat, 50);
  await tik('Ongedaan maken'); await tekst(/^Teruggedraaid/); await wacht(55);
  await t.p.fill('#kg-squat-2', '50'); await t.p.locator('#kg-squat-2').blur(); await groep().waitFor({ state: 'detached' }); assert.equal((await keuze()).squat, undefined);
  await t.p.fill('#kg-squat-2', '60'); await t.p.locator('#kg-squat-2').blur(); await kies(60); await wacht(60); await t.p.waitForTimeout(150); await t.p.goBack(); await t.p.goBack(); await thuis(); await start(); assert.match(await t.p.getByRole('button', { name: /^Squat/ }).innerText(), /60 kg\s+zelf gekozen/);
});
test('K11: met de uitvoering erbij staan beide vragen in één vak', async () => {
  await begin({ uitvoering: true }); await start(); await doeOef('Squat', [50, 12], [55, 12]); await tekst('Kies je niets, dan wordt het 55 kg.'); assert.equal(await t.p.locator('.vraag').count(), 1);
  const vorm = t.p.getByRole('group', { name: 'Uitvoering van Squat' }); await vorm.getByRole('button', { name: 'Twijfel' }).click(); await tekst('Kies je niets, dan wordt het 50 kg.'); await kies(55); await wacht(55); assert.deepEqual(await vorm.locator('[aria-pressed=true]').allInnerTexts(), ['Twijfel']);
  await rondAf(); assert.match(await t.p.locator('#vorm').innerText(), /Squat\s+Twijfel/); await tekst('Zelf gekozen'); await tik('Training hervatten'); await kop('Kies een oefening'); await tik(/^Squat/); await wacht(55);
});
test('K12: bij een superset kies ik voor allebei', async () => {
  await begin({ superset: true }); await start(); await tik(/^Squat/); for (const [naam, kg, reps] of [['Squat', 50, 12], ['Leg Curl', 50, 12], ['Squat', 55, 9], ['Leg Curl', 45, 9]]) { await kop(naam); await set(kg, reps); }
  await kop('Kies een oefening'); await kies(55, 'Squat'); await wacht(55, 'Squat'); await kies(50, 'Leg Curl'); await wacht(50, 'Leg Curl'); const k = await keuze(); assert.deepEqual([k.squat, k.curl], [55, 50]);
});
test('K14: de keuze reist mee in een back-up', async () => {
  await begin({ workouts: [doe('10', [[50, 12], [55, 9]], 55)] }); await tik(/^Instellingen/); const [d] = await Promise.all([t.p.waitForEvent('download'), tik('Back-up bewaren')]), b = fs.readFileSync(await d.path()); await tekst('Laatste back-up');
  await begin(); await tik(/^Instellingen/); await t.p.setInputFiles('#herstel', { name: 'b.txt', mimeType: 'text/plain', buffer: b }); await tik('Ja, vervangen'); await tekst('Back-up teruggezet'); assert.equal((await keuze()).squat, 55);
});
test('K15: leesbaar en passend op een smalle telefoon', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 }); await begin({ uitvoering: true, workouts: [doe('10', [[50, 12], [55, 9]], 55)] }); const fout = [], kijk = async (n) => fout.push(...await nakijken(n));
  await start(); await kijk('vandaag'); await tik(/^Squat/); await kijk('melding'); await set(102.5, 12); await tekst('Set 2 van'); await set(107.5, 9); await kop('Kies een oefening'); await kijk('vraag'); await kies('107,5'); await wacht('107,5'); await kijk('gekozen');
  await tik(/^Squat/); await tekst('Alle sets gedaan'); await kijk('oefening klaar'); await tik('Lijst'); await rondAf(); await kijk('klaar'); await tik('Corrigeren'); await wacht('107,5'); await kijk('detail'); assert.deepEqual(fout, []);
});
