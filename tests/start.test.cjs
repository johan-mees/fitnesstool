// Scenario's S1 tot S15 uit deel 10 van specs/5-eisen-samenstellen.md: startpagina, scheiding en hervatten.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
t.zonderInternet = true; // G6: alles hieronder zonder server
const { leeg, inhoud, nieuw, set, opgeslagen } = t;
// Strenger dan in de andere tests: de hulp tikt hier nooit zelf op de startpagina.
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const kaarten = () => t.p.locator('.kaart b').allInnerTexts(), kaart = (x) => t.p.locator('.kaart', { hasText: x }).click(), thuis = () => t.p.locator('main.thuis').waitFor();
const terug = async (k) => { await t.p.goBack(); await kop(k); };
const tekst = (x) => t.p.getByText(x).first().waitFor();
const venster = (x) => t.p.locator('dialog').getByText(x, { exact: true }).click();
const naam = async (x) => { await t.p.locator('dialog input').fill(x); await venster('Bewaren'); };
const rijen = () => t.p.locator('main .lijst button > span:first-child b').allInnerTexts();
const ongedaan = async () => { await t.p.locator('.ongedaan').getByRole('button').click(); await tekst(/^Teruggedraaid/); };
/** Boven en Benen uit de voorbeeldgegevens, zonder programma. */
const O = (id, n, eenheid = 'kg', x = {}) => ({ id, naam: n, eenheid, perKant: false, ...x }), R = (id, startgewicht, x = {}) => ({ id, sets: 2, min: 8, max: 12, startgewicht, stap: 5, rustSec: 90, superset: false, ...x });
const basis = () => ({ workouts: [], oefeningen: [O('lat', 'Lat Pulldown'), O('press', 'Shoulder Press', 'kg/kant'), O('squat', 'Squat')], sessies: [{ id: 'boven', naam: 'Boven', oefeningen: [R('lat', 50), R('press', 15, { min: 6, max: 10 })] }, { id: 'benen', naam: 'Benen', oefeningen: [R('squat', 40)] }], programma: null });
const programma = (...weken) => ({ id: 'p', naam: 'Sterker', weken: weken.map((l, i) => ({ id: `w${i + 1}`, plekken: l.map((sessie, j) => ({ id: `${i + 1}.${j + 1}`, sessie })) })) });
const gedaan = (id, sessie, oef, sets, dag, x = {}) => ({ id, sessie, naam: sessie, programma: null, week: null, nr: null, plek: null, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: null, oefeningen: [{ id: oef, naam: oef, doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })) }], ...x });
async function begin(x = {}) {
  await t.p.evaluate(async ([u, d]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); await o.workouts.bewaar({ id: 'wis', status: 'klaar' }); await o.workouts.verwijder('wis'); o.sluit(); }, [t.server.url + 'js/opslag.js', { ...basis(), ...x }]);
  await t.p.reload(); await t.p.waitForSelector('h1');
}

const doe = (plek, sessie, oef, dag, week, nr) => gedaan(`w${plek}`, sessie, oef, [[40, 12], [40, 12]], dag, { plek, week, nr, programma: 'Sterker' });
const weken = async () => { const p = (await inhoud()).programma; return p && p.weken.map((w) => w.plekken.map((x) => x.sessie + (x.overgeslagen ? '-' : '')).join(' ')); };
const open = async (n) => { await tik('Schema'); await tik(/Sterker/); await kop('Sterker'); if (n) { await tik(new RegExp(`^Week ${n} `)); await kop(`Week ${n}`); } };
const plek = async (nr, wat) => { await t.p.locator('main .lijst button').nth(nr - 1).click(); await venster(wat); };

const klaarmaken = async (kg, reps) => { await set(kg, reps); await tekst('Set 2 van 2'); await set(kg, reps); };
const rondAf = async () => { await tik(/^Training (nu )?afronden$/); await t.p.locator('dialog, .feest').first().waitFor(); if (await t.p.locator('dialog').count()) await tik('Ja, afronden'); await kop('zit erop'); };


test('S1, S2, E40: kiezen tussen trainen en aanpassen', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); await thuis(); await kop('Sterker'); await tekst('1 van 3 sessies gedaan'); assert.deepEqual(await kaarten(), ['Start training', 'Programma aanpassen']); assert.equal(await t.p.locator('nav').count(), 0);
  await tekst('Week 1, sessie 2: Benen'); await kaart('Start training'); await kop('Benen'); await tik(/Squat/).then(() => kop('Squat')); await tik('Lijst'); await tik('Training annuleren'); await venster('Ja, annuleren'); await thuis();
  await kaart('Programma aanpassen'); await kop('Programma aanpassen'); const kleur = () => t.p.evaluate(() => getComputedStyle(document.querySelector('header')).backgroundColor), blauw = await kleur();
  for (const [knop, k] of [[/Sterker/, 'Sterker'], [/^Week 1/, 'Week 1'], ['Sessie toevoegen', 'Kies een sessie']]) { await tik(knop); await kop(k); assert.equal(await kleur(), blauw); }
  for (const k of ['Week 1', 'Sterker', 'Programma aanpassen']) await terug(k);
  await tik('Klaar'); await thuis(); assert.notEqual(await kleur(), blauw); await kaart('Start training'); assert.notEqual(await kleur(), blauw);
});
test('S5: een lopende workout opent meteen, niet de startpagina', async () => {
  await begin({ programma: programma(['boven']) }); await kaart('Start training'); await tik(/Lat/); await kop('Lat'); await t.p.close(); await nieuw(); await kop('Lat'); await tik('Lijst'); await kop('Kies een oefening'); await t.p.reload(); await t.p.waitForSelector('h1'); assert.equal(await t.p.locator('main.thuis').count(), 0);
});
test('S6, E42: bij aanpassen kun je niet trainen', async () => {
  await begin({ programma: programma(['boven']) }); await kaart('Programma aanpassen'); const geen = async () => assert.equal(await t.p.getByRole('button', { name: /^Start training|trainen$|hervatten|overslaan/i }).count(), 0);
  await geen(); await tik(/^Boven/); await kop('Boven'); await geen(); await tik(/Lat/); await kop('Lat'); await geen();
});
test('S7: een lege app biedt opbouwen of een back-up aan', async () => {
  await leeg(); await kop('Welkom'); assert.deepEqual(await kaarten(), ['Programma maken']); await t.p.getByRole('button', { name: 'Back-up terugzetten' }).waitFor(); await tik('Zo werkt de app'); await kop('Zo werkt de app'); await terug('Welkom');
  await kaart('Programma maken'); await naam('Armen'); await kop('Armen'); await terug('Programma aanpassen'); await terug('Bijna klaar'); assert.deepEqual(await kaarten(), ['Programma maken']); await tekst('Armen heeft nog geen oefeningen');
});
test('S8: zonder programma kies je een sessie met oefeningen', async () => {
  await begin({ sessies: [...basis().sessies, { id: 'cardio', naam: 'Cardio', oefeningen: [] }] }); assert.deepEqual(await kaarten(), ['Start training', 'Programma aanpassen']); await tekst('Kies een van je 2 sessies'); await kaart('Start training'); await kop('Kies een sessie'); assert.ok(await t.p.getByRole('button', { name: /Cardio/ }).isDisabled()); await tik(/Benen/); await kop('Benen'); await terug('Kies een sessie'); await t.p.goBack(); await thuis();
});
test('S9: na het programma kies je hoe je verdergaat', async () => {
  await begin({ programma: programma(['boven']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); await tekst('Klaar: 1 gedaan'); assert.deepEqual(await kaarten(), ['Kies hoe je verdergaat', 'Losse sessie', 'Programma aanpassen']);
  await kaart('Losse sessie'); await kop('Losse sessie'); await tik('Terug'); await thuis(); await kaart('Kies hoe'); await kop('Programma klaar'); await tik('Later kiezen'); await thuis(); assert.deepEqual(await kaarten(), ['Start training', 'Kies hoe je verdergaat', 'Programma aanpassen']);
  await kaart('Kies hoe'); await tik('Herhalen met'); await thuis(); await tekst('0 van 1 sessies gedaan'); await tekst('Week 1, sessie 1: Boven');
});
test('S4, B6: ook na het programma kun je een overgeslagen sessie weer openen', async () => {
  const p = programma(['boven', 'benen']); p.weken[0].plekken[1].overgeslagen = true; await begin({ programma: p, workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); await kaart('Losse sessie'); await tik('Overgeslagen sessie weer openen'); await kop('Kies een sessie');
  await tik(/Benen.*Weer openen/); await tekst('weer geopend'); await tik('Deze sessie doen'); await kop('Benen'); await tekst('Week 1, sessie 2 van 2'); await t.p.goBack(); await thuis(); await tekst('Week 1, sessie 2: Benen');
  // De laatste open sessie overslaan brengt je op de startpagina, niet op een leeg scherm.
  await kaart('Start training'); await tik('Andere sessie'); await tik('Overslaan'); await thuis(); await tekst('Klaar: 1 gedaan, 1 overgeslagen'); assert.equal(await t.p.evaluate(() => history.state?.diep ?? 0), 0);
});
test('S10, S11: na de samenvatting en vanaf elk scherm kom je op de startpagina', async () => {
  await begin({ programma: programma(['boven', 'benen']) }); await kaart('Start training'); await tik(/Lat/); await set(50, 9); await tekst('Set 2 van 2'); await tik('Lijst'); await rondAf(); await tik('Sluiten'); await thuis(); await tekst('Week 1, sessie 2: Benen');
  const paden = [[/^Geschiedenis/, 'Oude training'], [/^Geschiedenis/, /Boven/], [/^Voortgang/], [/^Instellingen/, /Ongedaan/], [/^Instellingen/, /Zo werkt/], [/^Programma aanpassen/, /Sterker/, /^Week 1/, 'Week kopiëren'], [/^Programma aanpassen/, /^Boven/, 'Oefening toevoegen', 'Nieuwe oefening maken'], [/^Start training/, 'Andere sessie', 'Losse sessie', /^Boven/]];
  for (const pad of paden) for (const met of ['knop', 'telefoon']) {
    for (const x of pad) await tik(x);
    for (let i = 0; i < pad.length; i++) { await t.p.waitForTimeout(40); if (met === 'telefoon') await t.p.goBack(); else await tik(/^(Terug|Klaar)$/); }
    await thuis(); await t.p.waitForTimeout(40); assert.equal(await t.p.evaluate(() => history.state?.diep ?? 0), 0, String(pad));
  }
});
const vandaagGedaan = (id, sessie, oef, x) => { const w = gedaan(id, sessie, oef, [[50, 12]], '01', x), d = new Date(); d.setHours(0, 1, 0, 0); w.start = d.toISOString().slice(0, 19) + '+00:00'; return w; };
test('S12, S15, E43: een afgeronde training hervatten en opnieuw afronden telt één keer', async () => {
  await begin({ programma: programma(['boven']) }); await kaart('Start training'); await tik(/Lat/); await set(50, 12); await tekst('Set 2 van 2'); await tik('Lijst'); await rondAf(); const [was] = await opgeslagen();
  await tik('Training hervatten'); await kop('Kies een oefening'); await tekst('1 van 4 sets gedaan'); const [bezig] = await opgeslagen(); assert.deepEqual([bezig.id, bezig.start, bezig.status, bezig.einde, bezig.oefeningen.length], [was.id, was.start, 'bezig', null, 1]);
  await t.p.close(); await nieuw(); await kop('Kies een oefening'); await tik(/Lat.*Ga verder/); await tekst('Set 2 van 2'); assert.equal(await t.p.inputValue('#gewicht'), '50'); await set(50, 12); await kop('Kies een oefening');
  await rondAf(); await tik('Sluiten'); await thuis(); await tekst('Klaar: 1 gedaan'); const l = await opgeslagen(); assert.deepEqual([l.length, l[0].oefeningen.map((x) => x.sets.length)], [1, [2, 0]]);
  // Ook via Geschiedenis, na een correctie die nog bewaard wordt.
  await tik(/^Geschiedenis/); await tik(/Boven/); await kop('Boven'); await t.p.fill('#reps-press-1', '7'); await tik('Training hervatten'); await kop('Kies een oefening'); await tekst('3 van 4 sets gedaan'); assert.equal(await t.p.evaluate(() => history.state?.diep ?? 0), 1);
});
test('S13: wat gewisseld of toegevoegd was, blijft na hervatten', async () => {
  const b = basis(); b.oefeningen.push(O('dips', 'Dips', 'lichaamsgewicht'), O('row', 'Roeien')); await begin({ ...b, programma: programma(['boven', 'benen']) }); await kaart('Start training'); await tik(/Lat/); await tik('Wisselen'); await tik(/Dips/); await kop('Dips'); await set(undefined, 9); await tekst('Set 2 van 2'); await tik('Lijst');
  await tik('Toevoegen'); await tik(/Roeien/); await kop('Kies een oefening'); await tik(/Roeien/); await set(30, 9); await tekst('Set 2 van 2'); await tik('Lijst'); await rondAf(); await tik('Training hervatten'); await kop('Kies een oefening'); await tekst('in plaats van Lat Pulldown'); await tekst('toegevoegd voor vandaag'); assert.deepEqual((await rijen()).sort(), ['Dips', 'Roeien', 'Shoulder Press']); await tekst('2 van 6 sets');
});
test('S14: een oudere of niet de laatste training kun je niet hervatten', async () => {
  const oud = doe('1.1', 'boven', 'lat', '01', 1, 1), eerste = vandaagGedaan('x', 'boven', 'lat'), later = { ...vandaagGedaan('y', 'benen', 'squat'), start: eerste.start.replace(/:\d\d\+/, ':30+') };
  await begin({ workouts: [oud] }); const knop = t.p.getByRole('button', { name: 'Training hervatten' }); await tik(/^Geschiedenis/); await tik(/Boven/); await kop('Boven'); assert.equal(await knop.count(), 0);
  await begin({ workouts: [eerste, later] }); await tik(/^Geschiedenis/); await tik(/^Boven/); await kop('Boven'); assert.equal(await knop.count(), 0); await terug('Geschiedenis'); await tik(/^Benen/); await kop('Benen'); await knop.waitFor();
});
