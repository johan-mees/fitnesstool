// Scenario's U1 tot U16 uit specs/8-eisen-uitvoering.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const t = require('./hulp.cjs');
t.zonderInternet = true; // U16: alles hieronder zonder server
const { set, opgeslagen, nakijken } = t;
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const tekst = (x) => t.p.getByText(x).first().waitFor(), thuis = () => t.p.locator('main.thuis').waitFor();
const O = (id, naam, eenheid = 'kg') => ({ id, naam, eenheid, perKant: false }), R = (id, x = {}) => ({ id, sets: 1, min: 8, max: 12, startgewicht: 40, stap: 5, rustSec: 90, superset: false, ...x });
const doe = (dag, oefs, sessie = 'benen') => ({ id: dag, sessie, naam: sessie, programma: null, week: null, nr: null, plek: null, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: `2026-12-${dag}T18:40:00+01:00`,
  oefeningen: Object.entries(oefs).map(([id, [gewicht, reps, uitvoering]]) => ({ id, naam: id, doel: { sets: 1, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: [{ gewicht, reps }], ...(uitvoering && { uitvoering }) })) });
async function begin({ workouts = [], aan = true, superset = false, stap = 5 } = {}) {
  await t.p.evaluate(async ([u, d, aan]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); await o.instellingen.bewaar('uitvoering', aan); o.sluit(); }, [t.server.url + 'js/opslag.js',
    { workouts, oefeningen: [O('squat', 'Squat'), O('curl', 'Leg Curl'), O('ext', 'Leg Extension')], sessies: [{ id: 'benen', naam: 'Benen', oefeningen: [R('squat', { stap }), R('curl', { superset }), R('ext')] }], programma: { id: 'p', naam: 'Sterker', weken: [{ id: 'w', plekken: ['a', 'b', 'c'].map((id) => ({ id, sessie: 'benen' })) }] } }, aan]);
  await t.p.reload(); await thuis();
}
const start = async () => { await tik(/^Start training/); await kop('Benen'); };
const doeSet = async (naam, kg, reps) => { await tik(naam); await kop(naam); await set(kg, reps); };
const vraag = () => t.p.locator('.vraag'), groep = (naam) => t.p.getByRole('group', { name: `Uitvoering van ${naam}` }), kies = (naam, k) => groep(naam).getByRole('button', { name: k, exact: true }).click();
const aan = (naam) => groep(naam).locator('[aria-pressed=true]').allTextContents();
const vorm = async () => Object.fromEntries((await opgeslagen()).at(-1).oefeningen.map((x) => [x.id, x.uitvoering]));
const wacht = (naam, k) => groep(naam).locator('[aria-pressed=true]', { hasText: k }).waitFor();

test('U1, U2, U3, E48: de vraag na de laatste set, vrij te beantwoorden', async () => {
  await begin(); await start(); await doeSet('Squat', 40, 12); await kop('Kies een oefening'); await tekst('Squat: hoe was de uitvoering?'); assert.deepEqual(await aan('Squat'), []); assert.equal(await t.p.locator('.rust').count(), 1);
  await kies('Squat', 'Twijfel'); await wacht('Squat', 'Twijfel'); await tekst('Uitvoering: twijfel'); assert.equal((await vorm()).squat, 'twijfel');
  await kies('Squat', 'Twijfel'); await t.p.waitForFunction(() => !document.querySelector('.oordeel [aria-pressed=true]')); assert.equal((await vorm()).squat, undefined);
  // Zonder antwoord verder; later nog in te vullen via de oefening.
  await doeSet('Leg Curl', 40, 9); await tekst('Leg Curl: hoe was de uitvoering?'); assert.equal(await vraag().locator('.oordeel').count(), 1);
  await tik(/^Squat/); await kop('Squat'); await kies('Squat', 'Niet goed'); await wacht('Squat', 'Niet goed'); assert.deepEqual(await vorm(), { squat: 'niet', curl: undefined });
  await t.p.reload(); await t.p.waitForSelector('h1'); assert.equal((await vorm()).squat, 'niet');
});
test('U4: bij een superset kan ik allebei beoordelen', async () => {
  await begin({ superset: true }); await start(); await doeSet('Leg Curl', 40, 12); await kop('Leg Extension'); await set(40, 12); await kop('Kies een oefening'); assert.equal(await vraag().locator('.oordeel').count(), 2);
  await kies('Leg Curl', 'Goed'); await wacht('Leg Curl', 'Goed'); await kies('Leg Extension', 'Niet goed'); await wacht('Leg Extension', 'Niet goed'); assert.deepEqual(await vorm(), { curl: 'goed', ext: 'niet' });
});
test('U5, U6, U7, E50: de volgende keer met reden, en op de samenvatting', async () => {
  await begin(); await start(); await doeSet('Squat', 40, 12); await kies('Squat', 'Twijfel'); await wacht('Squat', 'Twijfel'); await doeSet('Leg Curl', 40, 12); await kies('Leg Curl', 'Goed'); await wacht('Leg Curl', 'Goed'); await doeSet('Leg Extension', 40, 12);
  await tik('Training afronden'); await kop('zit erop'); assert.match(await t.p.locator('#vorm').innerText(), /Squat\s+alle reps gehaald, blijft 40 kg\s+Twijfel\s+Leg Curl\s+Goed/); assert.equal(await t.p.getByText('40 → 45 kg').count(), 2);
  await tik('Sluiten'); await thuis(); await start(); assert.match(await t.p.getByRole('button', { name: /^Squat/ }).innerText(), /40 kg\s+gelijk, twijfel/); assert.match(await t.p.getByRole('button', { name: /^Leg Extension/ }).innerText(), /45 kg/);
  await tik(/^Squat/); await tekst('Vorige keer: 40 kg × 12, twijfel'); await tekst('maar twijfel over de uitvoering. Daarom blijft het 40 kg.'); assert.equal(await t.p.inputValue('#gewicht'), '40'); await tik('Lijst'); await tik(/^Leg Curl/); await tekst('dus vandaag 5 kg erbij'); await tekst('Vorige keer: 40 kg × 12, goed'); assert.equal(await t.p.inputValue('#gewicht'), '45');
});
test('U8: met stap 0 blijft het gewicht, zonder melding', async () => {
  await begin({ stap: 0, workouts: [doe('10', { squat: [40, 12, 'goed'] })] }); await start(); await tik(/^Squat/); await tekst('Vorige keer: 40 kg × 12, goed'); assert.equal(await t.p.inputValue('#gewicht'), '40'); assert.equal(await t.p.locator('.melding').count(), 0);
});
test('U9, U10, E50: invullen en wijzigen in Geschiedenis, met ongedaan maken', async () => {
  await begin({ workouts: [doe('10', { squat: [40, 12, 'goed'], curl: [40, 12] })] }); await tik(/^Geschiedenis/); await tik(/10 december/); await kop('Benen'); assert.deepEqual(await aan('Squat'), ['Goed']);
  await kies('Squat', 'Niet goed'); await kies('Leg Curl', 'Twijfel'); await t.p.getByText('Bewaard', { exact: true }).waitFor(); await t.p.waitForTimeout(150); assert.deepEqual(await vorm(), { squat: 'niet', curl: 'twijfel' });
  await t.p.goBack(); await t.p.goBack(); await thuis(); await tik(/^Voortgang/); await tik(/^Squat/); await tekst('Uitvoering: niet goed'); await t.p.goBack(); await t.p.goBack(); await thuis();
  await start(); assert.match(await t.p.getByRole('button', { name: /^Squat/ }).innerText(), /40 kg\s+gelijk, niet goed/); await t.p.goBack(); await thuis();
  await tik(/^Geschiedenis/); await tik(/10 december/); await kies('Squat', 'Twijfel'); await tik('Ongedaan maken'); await tekst(/^Teruggedraaid/); assert.deepEqual(await aan('Squat'), ['Niet goed']);
  // Zonder sets is er niets te beoordelen.
  await t.p.fill('#reps-curl-1', ''); await t.p.locator('#reps-curl-1').blur(); await t.p.getByText('Bewaard', { exact: true }).waitFor(); assert.equal(await groep('Leg Curl').count(), 0); assert.equal((await vorm()).curl, undefined);
});
test('U11, U12, E51: uitzetten verbergt alles en wist niets', async () => {
  await begin({ aan: false, workouts: [doe('10', { squat: [40, 12, 'twijfel'] })] }); await start(); await tik(/^Squat/); await tekst('dus vandaag 5 kg erbij'); await t.p.getByText('Vorige keer: 40 kg × 12', { exact: true }).waitFor(); await set(45, 12); await kop('Kies een oefening'); assert.equal(await t.p.locator('.vraag, .oordeel').count(), 0);
  await tik(/^Squat/); assert.equal(await t.p.locator('.oordeel').count(), 0); await tik('Lijst'); await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('zit erop'); assert.equal(await t.p.locator('#vorm').count(), 0); await tik('Sluiten'); await thuis();
  await tik(/^Geschiedenis/); await tik(/10 december/); assert.equal(await t.p.locator('.oordeel').count(), 0); await t.p.goBack(); await t.p.goBack(); await thuis();
  await tik(/^Instellingen/); await tik(/^Uitvoering bijhouden.*Uit$/); await t.p.getByRole('button', { name: /^Uitvoering bijhouden.*Aan$/ }).waitFor(); await t.p.goBack(); await thuis(); await tik(/^Geschiedenis/); await tik(/10 december/); assert.deepEqual(await aan('Squat'), ['Twijfel']);
});
test('U13, U14: een back-up zet het aan, een oudere laat de instelling staan', async () => {
  await begin({ workouts: [doe('10', { squat: [40, 12, 'niet'] })] }); await tik(/^Instellingen/); const [d] = await Promise.all([t.p.waitForEvent('download'), tik('Back-up bewaren')]), b = JSON.parse(fs.readFileSync(await d.path(), 'utf8')); assert.deepEqual(b.instellingen, { uitvoering: true }); await tekst('Laatste back-up');
  const zet = async (x) => { await t.p.setInputFiles('#herstel', { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from(JSON.stringify(x)) }); await tik('Ja, vervangen'); await tekst('Back-up teruggezet'); await tik('Sluiten'); await t.p.locator('dialog').waitFor({ state: 'detached' }); await t.p.waitForTimeout(80); };
  const stand = (x) => t.p.getByRole('button', { name: new RegExp(`^Uitvoering bijhouden.*${x}$`) }).waitFor();
  await begin({ aan: false }); await tik(/^Instellingen/); await stand('Uit'); await zet(b); await stand('Aan'); assert.equal((await vorm()).squat, 'niet');
  await t.p.locator('.ongedaan button').click(); await stand('Uit'); const { instellingen, ...ouder } = b; await zet(ouder); await stand('Uit'); await tik(/^Uitvoering bijhouden/); await stand('Aan'); await zet(ouder); await stand('Aan');
});
test('U15: hervatten houdt de uitvoering', async () => {
  await begin(); await start(); await doeSet('Squat', 40, 12); await kies('Squat', 'Goed'); await wacht('Squat', 'Goed'); await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('zit erop'); await tik('Training hervatten'); await kop('Kies een oefening'); await tekst('Uitvoering: goed'); await tik(/^Squat/); await kop('Squat'); assert.deepEqual(await aan('Squat'), ['Goed']);
});
test('U16: leesbaar en passend op een smalle telefoon', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 }); await begin({ superset: true, workouts: [doe('10', { squat: [40, 12, 'twijfel'], curl: [40, 12, 'niet'], ext: [40, 12, 'goed'] })] }); const fout = [], kijk = async (n) => fout.push(...await nakijken(n));
  await start(); await kijk('vandaag'); await tik(/^Squat/); await kijk('melding'); await set(40, 12); for (const k of ['Goed', 'Twijfel', 'Niet goed']) { await kies('Squat', k); await wacht('Squat', k); await kijk(`vraag ${k}`); }
  await tik(/^Squat/); await kijk('oefening klaar'); await tik('Lijst'); await tik(/^Leg Curl/); await set(40, 12); await kop('Leg Extension'); await set(45, 12); await kop('Alles gedaan'); await kies('Leg Curl', 'Twijfel'); await wacht('Leg Curl', 'Twijfel'); await kies('Leg Extension', 'Goed'); await wacht('Leg Extension', 'Goed'); await kijk('superset');
  await tik('Training afronden'); await kop('zit erop'); await kijk('klaar'); await tik('Corrigeren'); await kop('Benen'); await kijk('detail'); await t.p.goBack(); await tik(/^Terug$/).catch(() => {}); await t.p.reload(); await thuis(); await tik(/^Instellingen/); await kijk('instellingen'); await t.p.goBack(); await tik(/^Voortgang/); await tik(/^Squat/); await kijk('voortgang');
  assert.deepEqual(fout, []);
});
