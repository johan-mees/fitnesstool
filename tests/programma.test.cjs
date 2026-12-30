// Scenario's uit specs/5-eisen-samenstellen.md voor weken, programma en overslaan.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
t.zonderInternet = true; // G6: alles hieronder zonder server
const { naarStart, stand, doeLos, leeg, inhoud, nieuw, kop, tik, set, opgeslagen, zet, oud } = t;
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

test('UC2, A6, A7, A11: een programma maken en een week zeven keer kopiëren', async () => {
  await begin(); await kop('Kies een sessie'); await tik(/Boven.*Kies/); await kop('Boven'); await terug('Kies een sessie');
  await tik('Schema'); await tik('Programma maken'); await naam(' '); await tekst('Vul een naam in'); await naam('Sterker in 8 weken'); await kop('Week 1');
  for (const s of [/Boven/, /Benen/, /Boven/]) { await tik('Sessie toevoegen'); await kop('Kies een sessie'); await tik(s); await kop('Week 1'); }
  await tik('Week kopiëren'); await kop('Week 1 kopiëren'); for (let i = 0; i < 6; i++) await tik('Hoeveel keer? verhogen'); await tekst('daarna 8 weken en 24 sessies'); await tik(/^Kopiëren$/); await kop('Sterker'); await tekst('Week 1 7 keer gekopieerd');
  assert.deepEqual(await weken(), Array(8).fill('boven benen boven')); await tekst('0 gedaan, 24 open'); await terug('Programma aanpassen'); await terug('Boven'); await tekst('Week 1, sessie 1 van 3'); await stand('0 van 24 sessies gedaan');
  // A6: dezelfde sessie twee keer in een week, apart te doen.
  await tik(/Lat/); await set(50, 12); await tik('Lijst'); await tik('Training nu'); await tik('Ja, afronden'); await tik('Sluiten'); await kop('Benen'); await stand('1 van 24'); await open(1); assert.deepEqual(await t.p.locator('main .rechts small').allInnerTexts(), ['gedaan', 'open', 'open']);
});
test('UC2, A2: een sessie maken vanuit een week, zonder iets te verliezen', async () => {
  await leeg(); await tik(/^Programma maken/); await naam('Armen'); await kop('Armen'); await terug('Programma aanpassen'); await tik('Programma maken'); await naam('Kort'); await kop('Week 1'); await tik('Sessie toevoegen'); await kop('Kies een sessie');
  assert.ok(await t.p.getByRole('button', { name: /Armen.*heeft nog geen oefeningen/ }).isDisabled(), 'A8');
  await tik('Nieuwe sessie maken'); await naam('Rug'); await kop('Rug'); await tik('Oefening toevoegen'); await t.p.fill('#naam', 'Roeien'); await tik('Bewaren'); await kop('Rug'); await tik('In week 1 zetten'); await kop('Week 1'); await tekst('Rug toegevoegd aan week 1');
  await terug('Kort'); await terug('Programma aanpassen'); await terug('Rug'); await tekst('Week 1, sessie 1 van 1');
});
test('B1 tot B6, S4: eigen volgorde, overslaan en weer openen', async () => {
  await begin({ programma: programma(['boven', 'benen', 'boven'], ['benen']) }); await kop('Boven');
  await tik('Andere sessie'); await tik(/Benen/); await tik('Terug'); await kop('Boven'); // alleen aanduiden wijzigt niets
  await tik('Andere sessie'); await tik(/Benen/); await tik('Deze sessie doen'); await kop('Benen'); await tekst('Week 1, sessie 2 van 3'); await tik(/Squat/); await set(40, 12); await tekst('Set 2 van 2'); await set(40, 12); await tik('Training afronden'); await tik('Sluiten'); await kop('Boven'); await tekst('Week 1, sessie 1 van 3');
  await tik('Andere sessie'); await tik('Overslaan'); await tekst('Boven in week 1 overgeslagen'); await tekst('Week 1, sessie 3 van 3'); await stand('1 van 4 sessies gedaan, 1 overgeslagen');
  await tik('Andere sessie'); await tik(/Boven.*Weer openen/); await tekst('weer geopend'); await terug('Boven'); await tekst('Week 1, sessie 1 van 3');
  await tik('Andere sessie'); await tik('Overslaan'); await tekst('sessie 3 van 3'); await ongedaan(); await tekst('Week 1, sessie 1 van 3'); assert.deepEqual(await weken(), ['boven benen boven', 'benen']);
  await tik('Voortgang'); await kop('1 van 4 sessies'); assert.equal(await t.p.locator('.weken i').count(), 4);
});
test('D1, O6: een sessie wijzigen geldt voor de open sessies, en is ongedaan te maken', async () => {
  await begin({ programma: programma(...Array(4).fill(['boven', 'boven', 'boven'])), workouts: [1, 2, 3].map((n) => doe(`1.${n}`, 'boven', 'lat', `0${n}`, 1, n)) }); const was = await inhoud();
  await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await t.p.fill('#sets', '3'); await tik('Bewaren'); await tekst('Geldt voor de 9 sessies die nog open staan'); assert.deepEqual((await inhoud()).workouts, was.workouts); await ongedaan(); await tekst('2 × 8–12'); assert.deepEqual(await inhoud(), was);
});
test('B3, B4, E29: na een pauze van weken gaat het programma verder bij dezelfde open sessie', async () => {
  const p = programma(['boven', 'benen'], ['boven']), w = doe('1.2', 'benen', 'squat', '01', 1, 2); w.start = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 19) + '+00:00';
  await begin({ programma: p, workouts: [w] }); await kop('Boven'); await tekst('Week 1, sessie 1 van 2'); await t.p.close(); await nieuw(); await stand('1 van 3 sessies gedaan'); await tik(/Lat/); await kop('Lat'); assert.equal((await opgeslagen()).find((x) => x.status === 'bezig').plek, '1.1');
});
test('UC4, D2, D6, D7, S4: één week anders, achteraan toevoegen, en gedaan kan niet vervangen worden', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven', 'benen']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] });
  await open(2); await plek(1, 'Vervangen'); await tekst('Week 2, in plaats van Boven'); assert.equal(await t.p.getByRole('button', { name: /Boven/ }).count(), 0); await tik(/Benen/); await kop('Week 2'); await tekst('Boven vervangen door Benen in week 2'); assert.deepEqual(await weken(), ['boven benen', 'benen benen']);
  await terug('Sterker'); await tik(/^Week 1 .*Bezig.*1 van 2/); await kop('Week 1'); await tik('Sessie toevoegen'); await tik(/Boven/); await kop('Week 1'); assert.deepEqual(await weken(), ['boven benen boven', 'benen benen']);
  await t.p.locator('main .lijst button').first().click(); await tekst('Je kunt ze niet meer vervangen'); assert.equal(await t.p.locator('dialog').getByText('Vervangen', { exact: true }).count(), 0); assert.equal(await t.p.locator('dialog').getByText('Overslaan').count(), 0); await venster('Omlaag'); await tekst('omlaag gezet'); assert.deepEqual(await weken(), ['benen boven boven', 'benen benen']); await tekst('gedaan');
  // Overslaan en weer openen horen bij het trainen (E42).
  await t.p.locator('main .lijst button').first().click(); assert.deepEqual(await t.p.locator('dialog button').allInnerTexts(), ['Vervangen', 'Omlaag', 'Uit de week halen', 'Sluiten']); await venster('Sluiten');
  await tik('Vandaag'); await tik('Andere sessie'); await tik('Overslaan'); assert.deepEqual(await weken(), ['benen- boven boven', 'benen benen']); await open(1); await t.p.locator('main .lijst button').first().click(); await tekst('Weer openen doe je bij het trainen'); assert.deepEqual(await t.p.locator('dialog button').allInnerTexts(), ['Vervangen', 'Omlaag', 'Uit de week halen', 'Sluiten']);
});
