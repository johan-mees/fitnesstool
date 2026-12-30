// Scenario's uit specs/5-eisen-samenstellen.md voor oefeningen, sessies, losse sessies en ongedaan maken.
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

test('A1, A2, UC1: van een lege app naar een eerste training', async () => {
  await leeg(); await kop('Welkom'); assert.equal(await t.p.locator('.lijst').count(), 0); await t.p.getByRole('button', { name: 'Back-up terugzetten' }).waitFor();
  await tik(/^Programma maken/); await naam('Boven'); await kop('Boven'); await tekst('nog leeg');
  await tik('Oefening toevoegen'); await kop('Nieuwe oefening'); await t.p.fill('#naam', 'Bankdrukken'); await tik('Bewaren'); await kop('Boven'); assert.deepEqual(await rijen(), ['Bankdrukken']);
  await tik('Oefening toevoegen'); await kop('Kies een oefening'); await t.p.fill('#zoek', 'Lat'); await tekst('Niets gevonden'); await tik('Nieuwe oefening maken'); assert.equal(await t.p.inputValue('#naam'), 'Lat'); await tik('Bewaren'); await kop('Boven');
  await tik(/Bankdrukken/); await t.p.fill('#startgewicht', '40'); await t.p.fill('#sets', '1'); await tik('Bewaren'); await tekst('1 × 8–12, stap 2,5 kg, rust 90 s');
  await doeLos(/^Boven/); await kop('Boven'); await t.p.getByRole('button', { name: /Bankdrukken.*40 kg/ }).waitFor(); await t.p.getByRole('button', { name: /Lat.*kies gewicht/ }).waitFor();
  await terug('Kies een sessie'); await tik(/Boven.*Kies/); await kop('Boven'); await tekst('Losse sessie');
  await tik(/Bankdrukken/); await set(); await kop('Kies een oefening'); await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('Boven zit erop'); await tekst('Losse sessie'); await tik('Sluiten'); await kop('Kies een sessie');
  const [w] = await opgeslagen(); assert.deepEqual([w.plek, w.week, w.programma, w.naam], [null, null, null, 'Boven']);
  await tik('Geschiedenis'); await kop('Geschiedenis'); await tekst('Losse sessie'); await tik('Voortgang'); await kop('Voortgang'); await tik(/40 kg/); await tik('Gewicht'); assert.equal(await t.p.textContent('#hoogste'), '40 kg');
});
test('UC1: halverwege stoppen toont de volgende stap', async () => {
  await leeg(); await tik(/^Programma maken/); await naam('Armen'); await kop('Armen'); await t.p.close(); await nieuw(); await kop('Bijna klaar'); await tekst('Armen heeft nog geen oefeningen'); await tik('Schema'); await tik(/Armen/); await kop('Armen'); await terug('Programma aanpassen'); await terug('Bijna klaar');
});
test('A3, A4: ongeldige naam en reps worden geweigerd', async () => {
  await begin(); await tik('Schema'); await tik('Nieuwe oefening'); await t.p.fill('#naam', 'squat '); await tik('Bewaren'); await tekst('Die naam bestaat al'); await t.p.fill('#naam', ''); await tik('Bewaren'); await tekst('Vul een naam in');
  await terug('Programma aanpassen'); await tik('Nieuwe sessie'); await naam(' BOVEN'); await tekst('Die naam bestaat al'); await venster('Terug');
  await tik(/^Boven/); await kop('Boven'); await tik(/Lat/); await kop('Lat'); await t.p.fill('#min', '12'); await t.p.fill('#max', '8'); await tik('Bewaren'); await tekst('mag niet hoger zijn'); assert.equal(await t.p.getAttribute('#min', 'aria-invalid'), 'true');
  await t.p.fill('#min', '6'); await tik('Bewaren'); await tekst('2 × 6–8');
});
test('A5: een oefening kan maar één keer in een sessie', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await tik('Oefening toevoegen'); const lat = t.p.getByRole('button', { name: /Lat Pulldown.*zit al in deze sessie/ }); assert.ok(await lat.isDisabled());
  await tik(/Squat/); await kop('Boven'); assert.deepEqual(await rijen(), ['Lat Pulldown', 'Shoulder Press', 'Squat']);
});
test('A8: een sessie zonder oefeningen is niet te starten', async () => {
  await begin({ sessies: [...basis().sessies, { id: 'cardio', naam: 'Cardio', oefeningen: [] }] }); await kop('Kies een sessie'); assert.ok(await t.p.getByRole('button', { name: /Cardio.*nog geen oefeningen/ }).isDisabled());
});
test('A9, D8: superset maken, doen en weer losmaken', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await kop('Lat'); await tekst('Superset: meteen verder met Shoulder Press'); await tik('Superset'); await tekst('Superset met Shoulder Press'); assert.equal(await t.p.locator('#rustSec').count(), 0);
  await t.p.goBack(); await tekst('Superset: meteen na elkaar'); await doeLos(/^Boven/); await tik(/Lat/); await set(); await kop('Shoulder Press'); assert.equal(await t.p.locator('.rust').count(), 0); await set(); await kop('Lat Pulldown'); await t.p.locator('.rust').waitFor(); await tekst('Set 2 van 2'); await set(); await kop('Shoulder Press'); assert.equal(await t.p.locator('.rust').count(), 0); await set(); await kop('Alles gedaan');
  await tik('Training afronden'); await tik('Sluiten'); await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await tik('Uit deze sessie halen'); await kop('Boven'); assert.equal(await t.p.locator('.superset').count(), 0); await ongedaan(); await t.p.locator('.superset').waitFor();
});
test('A10: niet bewaard formulier, ook met de terugknop van Android', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await tik(/Lat/); await kop('Lat');
  await tik('Terug'); await kop('Boven'); await tik(/Lat/); await kop('Lat'); // zonder wijziging geen vraag
  await t.p.fill('#sets', '4'); await t.p.goBack(); await tekst('Wijzigingen bewaren?'); await venster('Verder invullen'); assert.equal(await t.p.inputValue('#sets'), '4'); await kop('Lat');
  await t.p.goBack(); await venster('Niet bewaren'); await kop('Boven'); await tekst('2 × 8–12'); await tik(/Lat/); await t.p.fill('#sets', '4'); await tik('Terug'); await venster('Bewaren'); await kop('Boven'); await tekst('4 × 8–12');
  await tik(/Lat/); await kop('Lat'); await t.p.fill('#sets', '99'); await tik('Terug'); await venster('Bewaren'); await tekst('Vul 1 tot 10 sets in'); await kop('Lat'); await t.p.goBack(); await venster('Niet bewaren'); await kop('Boven'); await terug('Programma aanpassen'); await terug('Kies een sessie');
});
test('A10, E36: terug sluit eerst een open venster en laat het scherm staan', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); const dicht = () => t.p.locator('dialog').waitFor({ state: 'detached' });
  await tik('Naam wijzigen'); await t.p.locator('dialog').waitFor(); await t.p.goBack(); await dicht(); await kop('Boven'); await doeLos(/^Boven/); await tik(/Lat/); await kop('Lat'); await tik('Wijzig'); await t.p.locator('dialog textarea').fill('x'); await t.p.goBack(); await dicht(); await kop('Lat'); await tekst('Nog geen notitie');
  await tik('Wijzig'); await t.p.locator('dialog textarea').fill('stand 4'); await venster('Bewaren'); await tekst('Notitie: stand 4'); await terug('Kies een oefening');
});
test('terugknop: na starten gaat één keer terug naar de lijst, en na afronden naar de startpagina', async () => {
  await begin(); await doeLos(/^Boven/); await tekst('Tik op de oefening waarmee'); await tik(/Lat/); await kop('Lat'); await t.p.waitForTimeout(100); assert.equal(await t.p.evaluate(() => history.state.diep), 2); await terug('Kies een oefening');
  await tik(/Lat/); await set(50, 9); await tekst('Set 2 van 2'); await terug('Kies een oefening'); await tik('Training nu'); await tik('Ja, afronden'); await kop('zit erop'); await terug('Kies een sessie'); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await terug('Programma aanpassen'); await terug('Kies een sessie');
});
test('B7, E30: een losse sessie verandert de teller niet, wel het voorstel', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven']) }); await stand('0 van 3 sessies gedaan'); await tik('Andere sessie'); await tik('Losse sessie'); await tik(/Benen/); await kop('Benen');
  await tik(/Squat/); await set(40, 12); await tekst('Set 2 van 2'); await set(40, 12); await kop('Alles gedaan'); await tik('Training afronden'); await tik('Sluiten'); await stand('0 van 3 sessies gedaan'); await kop('Boven'); await tekst('Week 1, sessie 1 van 2');
  await tik('Andere sessie'); await t.p.getByRole('group', { name: 'Week 1' }).getByRole('button', { name: /Benen/ }).click(); await tik('Deze sessie doen'); await t.p.getByRole('button', { name: /Squat.*45 kg.*\+5/ }).waitFor();
});
