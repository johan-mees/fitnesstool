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

test('X4, UC6: een geplande sessie overal vervangen of weghalen, en dan verwijderen', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven'], ['benen', 'boven']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); const was = await inhoud();
  const weg = async () => { await tik('Sessie verwijderen'); await tekst('Boven kan nog niet weg'); await tekst('in week 2 en 3'); };
  await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await weg(); await venster('Vervangen door een andere sessie'); await tekst('In plaats van Boven'); await terug('Boven'); await weg(); await venster('Vervangen door een andere sessie'); await tik(/Benen/); await kop('Boven'); await tekst('Boven vervangen door Benen in week 2 en 3'); assert.deepEqual(await weken(), ['boven benen', 'benen', 'benen benen']);
  await ongedaan(); assert.deepEqual(await inhoud(), was); await weg(); await venster('Overal weghalen'); await tekst('Niet gepland'); assert.deepEqual(await weken(), ['boven benen', '', 'benen']);
  await tik('Sessie verwijderen'); await venster('Ja, verwijderen'); await kop('Programma aanpassen'); await tik(/Sterker/); await tekst('Boven, Benen'); await tekst('nog geen sessies'); await terug('Programma aanpassen'); await tik('Vandaag'); await tik('Andere sessie'); assert.ok(await t.p.getByRole('button', { name: /Boven.*niet meer te doen/ }).isDisabled());
});
test('X9: een workout verwijderen opent de sessie weer, of haalt ze weg als ze niet meer bestaat', async () => {
  const p = programma(['boven', 'benen']); p.weken[0].plekken[0].overgeslagen = true;
  await begin({ programma: p, workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1), doe('1.2', 'benen', 'squat', '02', 1, 2)] }); await kop('Programma klaar'); await tik('Later kiezen'); await kop('Losse sessie');
  const wis = async (x) => { await tik('Geschiedenis'); await tik(x); await tik('Verwijder'); };
  await wis(/Boven/); await tekst('weer open in je programma'); await venster('Ja, verwijderen'); await kop('Geschiedenis'); assert.deepEqual(await weken(), ['boven benen']); await terug('Boven'); await stand('1 van 2 sessies gedaan');
  await tik('Schema'); await tik(/^Benen/); await tik('Sessie verwijderen'); await venster('Ja, verwijderen'); await kop('Programma aanpassen'); const was = await inhoud(); await wis(/Benen/); await tekst('verdwijnt ook uit week 1'); await venster('Ja, verwijderen'); await kop('Geschiedenis'); assert.deepEqual(await weken(), ['boven']); await ongedaan(); assert.deepEqual(await inhoud(), was);
});
test('X7, X8, X11, O1, UC10: een week of gedane sessie weghalen en terughalen', async () => {
  await begin({ programma: programma(['boven'], ['boven', 'benen'], ['benen'], ['boven', 'boven']), workouts: [doe('2.1', 'boven', 'lat', '01', 2, 1), doe('2.2', 'benen', 'squat', '02', 2, 2)] }); const was = await inhoud();
  await open(3); await tik('Week verwijderen'); await tekst('Je sessies blijven bestaan. De weken erna schuiven op.'); await venster('Terug'); assert.deepEqual(await inhoud(), was); await tik('Week verwijderen'); await venster('Ja, verwijderen'); await kop('Sterker'); await tekst('Week 3 verwijderd'); assert.deepEqual(await weken(), ['boven', 'boven benen', 'boven boven']); await ongedaan(); assert.deepEqual(await inhoud(), was);
  await tik(/^Week 2 .*Gedaan/); await tik('Week verwijderen'); await tekst('Je 2 gedane workouts blijven in Geschiedenis.'); await venster('Ja, verwijderen'); await tekst('0 gedaan, 4 open'); await tik('Terug'); await tik('Geschiedenis'); await t.p.getByRole('heading', { name: 'Week 2' }).waitFor(); await tik('Schema'); await tik('Vandaag'); await tik('Instellingen'); await tik(/Ongedaan/); await tik('Terugdraaien'); await tekst('Teruggedraaid: Week 2 verwijderd'); assert.deepEqual(await inhoud(), was);
  await tik('Terug'); await tik('Terug'); await open(2); await plek(1, 'Uit de week halen'); await tekst('Je gedane workout blijft in Geschiedenis, maar telt niet meer mee'); await venster('Ja, weghalen'); await tekst('Boven uit week 2 gehaald'); assert.deepEqual([(await weken())[1], (await opgeslagen()).length], ['benen', 2]);
  await tik('Week eerder'); await kop('Week 1'); await tekst('Week 2 is nu week 1'); assert.deepEqual(await weken(), ['benen', 'boven', 'benen', 'boven boven']); assert.ok(await t.p.getByRole('button', { name: 'Week eerder' }).isDisabled());
});
test('X12, X13, O2: een programma verwijderen laat de rest staan, en is terug te halen', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven']), workouts: [doe('1.2', 'benen', 'squat', '01', 1, 2)] }); const was = await inhoud(); await open();
  await tik('Programma verwijderen'); await tekst('De 2 weken en de teller verdwijnen. Je workout, je oefeningen en je sessies blijven.'); await venster('Ja, verwijderen'); await kop('Programma aanpassen'); assert.deepEqual(await inhoud(), { ...was, programma: null });
  await ongedaan(); assert.deepEqual(await inhoud(), was); await tekst('1 van 3 gedaan'); await open(); await tik('Programma verwijderen'); await venster('Ja, verwijderen'); await kop('Programma aanpassen');
  await tik(/^Boven/); await tik('Sessie verwijderen'); await venster('Ja, verwijderen'); await kop('Programma aanpassen'); await tik('Vandaag'); await kop('Kies een sessie'); await stand('Nog geen programma'); await tik('Voortgang'); await kop('Voortgang');
});
test('X14: zonder weken of sessies zegt de startpagina wat er moet gebeuren', async () => {
  await begin({ programma: programma(['boven']) }); await open(1); await tik('Week verwijderen'); await venster('Ja, verwijderen'); await tekst('Je programma is nog leeg'); await terug('Programma aanpassen'); await stand('Nog geen sessies gepland'); await tekst('Je programma heeft nog geen weken'); await open(); await tik('Week toevoegen'); await kop('Week 1'); await terug('Sterker'); await terug('Programma aanpassen'); await naarStart();
  await tekst('Je programma heeft nog geen sessies'); await open(1); await tik('Sessie toevoegen'); await tik(/Benen/); await kop('Week 1'); await terug('Sterker'); await tik('Naam wijzigen'); await naam('Rustig'); await kop('Rustig'); await terug('Programma aanpassen'); await terug('Benen');
});
test('E28: hoogstens 52 weken en 14 sessies per week', async () => {
  await begin({ programma: programma(Array(14).fill('boven'), ...Array(50).fill(['benen'])) }); await open(1); await tik('Sessie toevoegen'); await tik(/Benen/); await tekst('Een week heeft hoogstens 14 sessies'); await venster('Sluiten'); await terug('Week 1');
  await tik('Week kopiëren'); await t.p.fill('#keer', '5'); await tik(/^Kopiëren$/); await tekst('Vul een getal in van 1 tot 1'); await t.p.fill('#keer', '1'); await tik(/^Kopiëren$/); await kop('Sterker'); await tik('Week toevoegen'); await tekst('Een programma heeft hoogstens 52 weken'); await venster('Sluiten'); assert.equal((await weken()).length, 52);
  await tik(/^Week 2 /); await tik('Week kopiëren'); await tekst('Een programma heeft hoogstens 52 weken'); assert.ok(await t.p.getByRole('button', { name: 'Kopiëren', exact: true }).isDisabled());
});
test('B10, E17: tijdens een workout is het programma niet te wijzigen, en een back-up neemt het mee', async () => {
  await begin({ programma: programma(['boven'], ['benen']) }); const u = t.server.url + 'js/';
  const [weer, f] = await t.p.evaluate(async (u) => {
    const o = await (await import(u + 'opslag.js')).openOpslag(), b = await import(u + 'backup.js'), i = { workouts: await o.workouts.alles(), oefeningen: await o.oefeningen.alles(), sessies: await o.sessies.alles(), programma: await o.programma.lees() };
    const { gemaakt, ...weer } = b.leesBackup(b.maakBackup(i)); await o.workouts.bewaar({ id: 'x', status: 'bezig' }); const f = await o.pas({ tekst: 'x', tijd: 'x', weg: { programma: ['p'] } }).catch((e) => e.message); await o.workouts.verwijder('x'); o.sluit(); return [weer, f];
  }, u); assert.deepEqual(weer, await inhoud()); assert.match(f, /Rond eerst/);
  await tik(/Lat/); await kop('Lat'); assert.equal(await t.p.getByRole('button', { name: 'Schema' }).count(), 0);
});
