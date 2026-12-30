// Scenario's uit specs/5-eisen-samenstellen.md voor oefeningen, sessies, losse sessies en ongedaan maken.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { leeg, inhoud, nieuw, kop, tik, set, opgeslagen, zet, oud } = t;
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
  await tik('Zelf opbouwen'); await naam('Boven'); await kop('Boven'); await tekst('nog leeg');
  await tik('Oefening toevoegen'); await kop('Nieuwe oefening'); await t.p.fill('#naam', 'Bankdrukken'); await tik('Bewaren'); await kop('Boven'); assert.deepEqual(await rijen(), ['Bankdrukken']);
  await tik('Oefening toevoegen'); await kop('Kies een oefening'); await t.p.fill('#zoek', 'Lat'); await tekst('Niets gevonden'); await tik('Nieuwe oefening maken'); assert.equal(await t.p.inputValue('#naam'), 'Lat'); await tik('Bewaren'); await kop('Boven');
  await tik(/Bankdrukken/); await t.p.fill('#startgewicht', '40'); await t.p.fill('#sets', '1'); await tik('Bewaren'); await tekst('1 × 8–12, stap 2,5 kg, rust 90 s');
  await tik('Nu trainen'); await kop('Boven'); await t.p.getByRole('button', { name: /Bankdrukken.*40 kg/ }).waitFor(); await t.p.getByRole('button', { name: /Lat.*kies gewicht/ }).waitFor();
  await terug('Boven'); await tekst('Niet gepland'); await terug('Schema'); await terug('Kies een sessie'); await tik(/Boven.*Start/); await kop('Boven'); await tekst('Losse sessie');
  await tik(/Bankdrukken/); await set(); await kop('Kies een oefening'); await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('Boven zit erop'); await tekst('Losse sessie'); await tik('Sluiten'); await kop('Kies een sessie');
  const [w] = await opgeslagen(); assert.deepEqual([w.plek, w.week, w.programma, w.naam], [null, null, null, 'Boven']);
  await tik('Geschiedenis'); await kop('Geschiedenis'); await tekst('Losse sessie'); await tik('Voortgang'); await kop('Voortgang'); assert.equal(await t.p.textContent('#hoogste'), '40 kg');
});
test('UC1: halverwege stoppen toont de volgende stap', async () => {
  await leeg(); await tik('Zelf opbouwen'); await naam('Armen'); await kop('Armen'); await t.p.close(); await nieuw(); await kop('Bijna klaar'); await tekst('Armen heeft nog geen oefeningen'); await tik('Oefeningen toevoegen'); await kop('Armen'); await terug('Schema'); await terug('Bijna klaar');
});
test('A3, A4: ongeldige naam en reps worden geweigerd', async () => {
  await begin(); await tik('Schema'); await tik('Nieuwe oefening'); await t.p.fill('#naam', 'squat '); await tik('Bewaren'); await tekst('Die naam bestaat al'); await t.p.fill('#naam', ''); await tik('Bewaren'); await tekst('Vul een naam in');
  await terug('Schema'); await tik('Nieuwe sessie'); await naam(' BOVEN'); await tekst('Die naam bestaat al'); await venster('Terug');
  await tik(/^Boven/); await kop('Boven'); await tik(/Lat/); await kop('Lat'); await t.p.fill('#min', '12'); await t.p.fill('#max', '8'); await tik('Bewaren'); await tekst('mag niet hoger zijn'); assert.equal(await t.p.getAttribute('#min', 'aria-invalid'), 'true');
  await t.p.fill('#min', '6'); await tik('Bewaren'); await tekst('2 × 6–8');
});
test('A5: een oefening kan maar één keer in een sessie', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await tik('Oefening toevoegen'); const lat = t.p.getByRole('button', { name: /Lat Pulldown.*zit al in deze sessie/ }); assert.ok(await lat.isDisabled());
  await tik(/Squat/); await kop('Boven'); assert.deepEqual(await rijen(), ['Lat Pulldown', 'Shoulder Press', 'Squat']);
});
test('A8: een sessie zonder oefeningen is niet te starten', async () => {
  await begin({ sessies: [...basis().sessies, { id: 'cardio', naam: 'Cardio', oefeningen: [] }] }); assert.ok(await t.p.getByRole('button', { name: /Cardio.*nog geen oefeningen/ }).isDisabled());
});
test('A9, D8: superset maken, doen en weer losmaken', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await kop('Lat'); await tekst('Superset: meteen verder met Shoulder Press'); await tik('Superset'); await tekst('Superset met Shoulder Press'); assert.equal(await t.p.locator('#rustSec').count(), 0);
  await t.p.goBack(); await tekst('Superset: meteen na elkaar'); await tik('Nu trainen'); await tik(/Lat/); await set(); await kop('Shoulder Press'); assert.equal(await t.p.locator('.rust').count(), 0); await set(); await kop('Lat Pulldown'); await t.p.locator('.rust').waitFor(); await tekst('Set 2 van 2'); await set(); await kop('Shoulder Press'); assert.equal(await t.p.locator('.rust').count(), 0); await set(); await kop('Alles gedaan');
  await tik('Training afronden'); await tik('Sluiten'); await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await tik('Uit deze sessie halen'); await kop('Boven'); assert.equal(await t.p.locator('.superset').count(), 0); await ongedaan(); await t.p.locator('.superset').waitFor();
});
test('A10: niet bewaard formulier, ook met de terugknop van Android', async () => {
  await begin(); await tik('Schema'); await tik(/^Boven/); await kop('Boven'); await tik(/Lat/); await kop('Lat');
  await tik('Terug'); await kop('Boven'); await tik(/Lat/); await kop('Lat'); // zonder wijziging geen vraag
  await t.p.fill('#sets', '4'); await t.p.goBack(); await tekst('Wijzigingen bewaren?'); await venster('Verder invullen'); assert.equal(await t.p.inputValue('#sets'), '4'); await kop('Lat');
  await t.p.goBack(); await venster('Niet bewaren'); await kop('Boven'); await tekst('2 × 8–12'); await tik(/Lat/); await t.p.fill('#sets', '4'); await tik('Terug'); await venster('Bewaren'); await kop('Boven'); await tekst('4 × 8–12');
  await tik(/Lat/); await kop('Lat'); await t.p.fill('#sets', '99'); await tik('Terug'); await venster('Bewaren'); await tekst('Vul 1 tot 10 sets in'); await kop('Lat'); await t.p.goBack(); await venster('Niet bewaren'); await kop('Boven'); await terug('Schema'); await terug('Kies een sessie');
});
test('B7, E30: een losse sessie verandert de teller niet, wel het voorstel', async () => {
  await begin({ programma: programma(['boven', 'benen'], ['boven']) }); await kop('Boven'); await tekst('0 van 3 sessies gedaan'); await tik('Andere sessie'); await tik('Losse sessie'); await tik(/Benen/); await kop('Benen');
  await tik(/Squat/); await set(40, 12); await tekst('Set 2 van 2'); await set(40, 12); await kop('Alles gedaan'); await tik('Training afronden'); await tik('Sluiten'); await kop('Boven'); await tekst('0 van 3 sessies gedaan'); await tekst('Week 1, sessie 1 van 2');
  await tik('Andere sessie'); await t.p.getByRole('group', { name: 'Week 1' }).getByRole('button', { name: /Benen/ }).click(); await t.p.getByRole('button', { name: /Squat.*45 kg.*\+5/ }).waitFor();
});
test('C10: een kopie begint bij het huidige voorstel', async () => {
  await begin({ workouts: [gedaan('a', 'boven', 'lat', [[50, 12], [50, 12]], '10')] }); await tik('Schema'); await tik(/^Boven/); await tik('Kopiëren'); assert.equal(await t.p.locator('dialog input').inputValue(), 'Boven kopie'); await venster('Bewaren'); await kop('Boven kopie');
  await t.p.getByRole('button', { name: /Lat.*55 kg/ }).waitFor(); await t.p.getByRole('button', { name: /Shoulder.*15 kg/ }).waitFor(); const x = await inhoud(); assert.equal(x.sessies.find((s) => s.id === 'boven').oefeningen[0].startgewicht, 50); await tik('Kopiëren'); assert.equal(await t.p.locator('dialog input').inputValue(), 'Boven kopie kopie'); await venster('Terug');
  await tik('Nu trainen'); await t.p.getByRole('button', { name: /Lat.*55 kg.*start/ }).waitFor();
});
test('D3, D4, D5: naam overal, eenheid alleen zonder resultaten', async () => {
  await begin({ workouts: [gedaan('a', 'boven', 'lat', [[50, 12]], '10')] }); await tik('Schema'); await tik(/Lat Pulldown/); await kop('Lat'); assert.ok(await t.p.isDisabled('#eenheid')); assert.ok(await t.p.isDisabled('#perKant')); await tekst('De eenheid ligt vast');
  await t.p.fill('#naam', 'Kabeltrekken'); await tik('Bewaren'); await tekst('Lat Pulldown heet nu Kabeltrekken'); await tik('Geschiedenis'); await tik(/10 december/); await t.p.locator('legend', { hasText: 'Kabeltrekken' }).waitFor(); await terug('Geschiedenis'); await tik('Voortgang'); assert.match(await t.p.locator('#oefening option:checked').textContent(), /Kabeltrekken/);
  await tik('Schema'); await tik(/^Boven/); await tik('Naam wijzigen'); await naam('Bovenlichaam'); await kop('Bovenlichaam'); await terug('Schema'); await tik('Geschiedenis'); await tekst('Bovenlichaam');
  await tik('Schema'); await tik(/^Squat/); await t.p.selectOption('#eenheid', 'lichaamsgewicht'); await tik('Reps per kant'); await tik('Bewaren'); await kop('Schema'); await tik(/^Benen/); await tekst('2 × 8–12 per kant, rust 90 s'); const s = (await inhoud()).sessies.find((x) => x.id === 'benen').oefeningen[0]; assert.deepEqual([s.startgewicht, s.stap], [null, 0]);
});
test('D9: een nieuwe volgorde gaat voor die van de vorige keer', async () => {
  const w = gedaan('a', 'boven', 'press', [[15, 8]], '10'); w.oefeningen.push({ ...w.oefeningen[0], id: 'lat' }); await begin({ workouts: [w], sessies: [{ id: 'boven', naam: 'Boven', oefeningen: [R('lat', 50), R('press', 15), R('squat', 40)] }] });
  await tik(/Boven/); assert.deepEqual(await rijen(), ['Shoulder Press', 'Lat Pulldown', 'Squat']); await terug('Kies een sessie');
  await tik('Schema'); await tik(/^Boven/); await tik(/Squat/); await tik('Omhoog'); await tekst('oefening 2 van 3'); await tik('Omhoog'); await tekst('oefening 1 van 3'); assert.ok(await t.p.getByRole('button', { name: 'Omhoog' }).isDisabled()); await t.p.goBack(); await kop('Boven'); await terug('Schema'); await tik('Vandaag'); await tik(/Boven/); assert.deepEqual(await rijen(), ['Squat', 'Lat Pulldown', 'Shoulder Press']);
});
test('X1, X10, X15: verwijderen kan pas als niets de oefening nog nodig heeft', async () => {
  await begin({ sessies: [...basis().sessies, { id: 'rug', naam: 'Rug', oefeningen: [R('lat', 40)] }] }); const was = await inhoud(); await tik('Schema'); await tik(/Lat Pulldown/); await tekst('Zit in'); await tik('Oefening verwijderen'); await tekst('Ze zit in 2 sessies'); await venster('Open Boven'); await kop('Boven');
  await tik('Sessie verwijderen'); await venster('Terug'); assert.deepEqual(await inhoud(), was, 'annuleren wijzigt niets');
  await tik('Sessie verwijderen'); await venster('Ja, verwijderen'); await kop('Schema'); await tekst('Boven verwijderd'); await tik(/^Rug/); await tik('Sessie verwijderen'); await venster('Ja, verwijderen'); await kop('Schema');
  await tik(/Lat Pulldown/); await tik('Oefening verwijderen'); await venster('Ja, verwijderen'); await kop('Schema'); const x = await inhoud(); assert.deepEqual([x.sessies.map((s) => s.id), x.oefeningen.map((o) => o.id)], [['benen'], ['press', 'squat']]);
});
test('X2, X3, O3: verwijderde oefening met resultaten blijft in de grafiek en is terug te halen', async () => {
  const ws = [gedaan('a', 'boven', 'los', [[20, 12]], '10'), gedaan('b', 'boven', 'los', [[25, 12]], '12')]; await begin({ workouts: ws, oefeningen: [...basis().oefeningen, O('los', 'Curl')] });
  const weg = async () => { await tik('Schema'); await tik(/^Curl/); await tik('Oefening verwijderen'); await tekst('Je 2 resultaten blijven'); await venster('Ja, verwijderen'); await kop('Schema'); assert.equal(await t.p.getByRole('button', { name: /^Curl/ }).count(), 0); };
  await weg(); await tik('Voortgang'); assert.equal(await t.p.textContent('#hoogste'), '25 kg'); assert.equal(await t.p.locator('.stip').count(), 2); await tik('Geschiedenis'); await tik(/12 december/); await t.p.locator('legend', { hasText: 'Curl' }).waitFor(); await terug('Geschiedenis');
  await tik('Schema'); await tik('Nieuwe oefening'); await t.p.fill('#naam', 'curl'); await tik('Bewaren'); await tekst('Curl terughalen?'); await venster('Terughalen'); await kop('Schema'); await t.p.getByRole('button', { name: /^Curl/ }).waitFor();
  await weg(); await ongedaan(); await t.p.getByRole('button', { name: /^Curl/ }).waitFor(); assert.equal((await inhoud()).oefeningen.length, 4);
  await weg(); await tik('Nieuwe oefening'); await t.p.fill('#naam', 'Curl'); await tik('Bewaren'); await venster('Nieuwe oefening maken'); await kop('Schema'); assert.equal((await inhoud()).oefeningen.length, 5);
});
test('X4, X5, X6: een geplande sessie kan niet weg of leeg; een gedane wel', async () => {
  await begin({ programma: programma(['benen', 'boven'], ['boven']), workouts: [gedaan('a', 'benen', 'squat', [[40, 12]], '10', { plek: '1.1', week: 1, nr: 1, programma: 'Sterker' })] });
  await tik('Schema'); await tik(/^Boven/); await tekst('Nog 2 keer gepland, in week 1 en 2'); await tik('Sessie verwijderen'); await tekst('Boven kan nog niet weg'); await venster('Sluiten'); await tik(/Lat/); await tik('Uit deze sessie halen'); await kop('Boven'); await tik(/Shoulder/); await kop('Shoulder'); await tik('Uit deze sessie halen'); await tekst('Shoulder Press kan nog niet weg'); await venster('Sluiten'); await terug('Boven'); await terug('Schema');
  await tik(/^Benen/); await kop('Benen'); await tik('Sessie verwijderen'); await tekst('Je workout blijft'); await venster('Ja, verwijderen'); await kop('Schema'); await tik('Geschiedenis'); await tik(/Benen/); await kop('Benen'); assert.equal(await t.p.inputValue('#kg-squat-1'), '40');
});
test('O4, O7: stap voor stap terug, ook na sluiten', async () => {
  await begin({ sessies: [{ id: 'boven', naam: 'Boven', oefeningen: [R('squat', 40), R('lat', 47.5, { sets: 3 }), R('press', 15)] }] }); const was = await inhoud(); await tik('Schema'); await tik(/^Boven/); await tik(/Lat/); await tik('Uit deze sessie halen'); await tekst('Lat Pulldown uit Boven gehaald'); await terug('Schema'); await tik(/^Lat/); await tik('Oefening verwijderen'); await venster('Ja, verwijderen'); await kop('Schema');
  await t.p.close(); await nieuw(); await tik('Instellingen'); await tekst('2 wijzigingen'); await tik(/Ongedaan maken/); await kop('Ongedaan'); assert.deepEqual(await t.p.locator('.regels b').allInnerTexts(), ['Lat Pulldown verwijderd', 'Lat Pulldown uit Boven gehaald']);
  await tik('Terugdraaien'); await tekst('Teruggedraaid: Lat Pulldown verwijderd'); await tik('Terugdraaien'); await tekst('Er is niets om'); assert.deepEqual(await inhoud(), was);
});
test('O5: verwijderde en gewijzigde workout terug, en correcties samen één stap', async () => {
  await begin({ programma: programma(['benen', 'boven']), workouts: [gedaan('a', 'benen', 'squat', [[40, 12], [40, 9]], '10', { plek: '1.1', week: 1, nr: 1, programma: 'Sterker' })] }); const was = await inhoud(); await tekst('1 van 2 sessies gedaan');
  await tik('Geschiedenis'); await tik(/Benen/); await tik('Verwijder'); await tekst('weer open in je programma'); await venster('Ja, verwijderen'); await kop('Geschiedenis'); assert.equal((await opgeslagen()).length, 0); await ongedaan(); assert.deepEqual(await inhoud(), was);
  await tik(/Benen/); await kop('Benen'); for (const [id, v] of [['reps-squat-1', '10'], ['kg-squat-2', '42,5'], ['reps-squat-2', '8']]) { await t.p.fill('#' + id, v); await t.p.locator('#' + id).blur(); } await tekst('Benen van do 10 december gewijzigd'); await t.p.waitForTimeout(200); assert.equal((await opgeslagen())[0].oefeningen[0].sets[1].gewicht, 42.5);
  await ongedaan(); assert.equal(await t.p.inputValue('#kg-squat-2'), '40'); assert.deepEqual(await inhoud(), was);
});
test('O8: na een workout kun je niet verder terug', async () => {
  await begin(); await tik('Schema'); await tik(/^Benen/); await tik(/Squat/); await t.p.fill('#sets', '3'); await tik('Bewaren'); await tekst('Squat: 2 → 3 sets'); await tik('Nu trainen'); await tik(/Squat/); await set(); await tekst('Set 2 van 3'); assert.equal(await t.p.locator('.ongedaan').count(), 0); await tik('Lijst'); await tik('Training nu'); await tik('Ja, afronden'); await tik('Sluiten');
  await tik('Instellingen'); await tekst('0 wijzigingen'); await tik(/Ongedaan maken/); await tekst('Er is niets om'); assert.equal(await t.p.getByRole('button', { name: 'Terugdraaien' }).count(), 0);
});
test('O9: een teruggezette back-up ongedaan maken', async () => {
  await begin({ workouts: [gedaan('a', 'benen', 'squat', [[40, 12]], '10')] }); const was = await inhoud(); await tik('Instellingen'); const b = { app: 'fitnesstool', soort: 'back-up', versie: 2, gemaakt: '2026-12-20T10:00:00+01:00', ...basis(), oefeningen: [O('x', 'Iets anders')], sessies: [] };
  await t.p.setInputFiles('#herstel', { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from(JSON.stringify(b)) }); await venster('Ja, vervangen'); await venster('Sluiten'); await tekst('Laatste back-up: zo 20 december'); assert.equal((await inhoud()).oefeningen.length, 1); await ongedaan(); await tekst('nog geen back-up'); assert.deepEqual(await inhoud(), was);
});
test('E38: hoogstens 20 stappen, en gelijktijdig wijzigen tijdens een workout kan niet', async () => {
  await begin(); const r = await t.p.evaluate(async (u) => {
    const o = await (await import(u)).openOpslag(); for (let i = 0; i < 25; i++) await o.pas({ tekst: `stap ${i}`, tijd: '2026-01-01', zet: { sessies: [{ id: 'boven', naam: `n${i}`, oefeningen: [] }] } });
    const n = (await o.stappen()).map((s) => s.tekst); let k = 0; while (await o.draaiTerug()) k++; const naam = (await o.sessies.alles()).find((s) => s.id === 'boven').naam;
    await o.workouts.bewaar({ id: 'w', status: 'bezig' }); const f = await o.pas({ tekst: 'x', tijd: 'x', weg: { sessies: ['boven'] } }).catch((e) => e.message), over = (await o.sessies.alles()).length; o.sluit(); return [n.length, n[0], k, naam, f, over];
  }, t.server.url + 'js/opslag.js'); assert.deepEqual(r, [20, 'stap 5', 20, 'n4', 'Rond eerst je workout af', 2]);
});
test('E12: een oude losse training toevoegen, en dat ongedaan maken', async () => {
  await begin(); await tik('Geschiedenis'); await tik('Oude training'); await kop('toevoegen'); await t.p.selectOption('#sessie', { label: 'Benen' }); await tik('Verder naar de sets'); await kop('Benen'); await t.p.fill('#reps-squat-1', '12'); await t.p.locator('#reps-squat-1').blur(); await tekst(/Benen van .* toegevoegd/); assert.equal((await opgeslagen())[0].plek, null);
  await ongedaan(); await kop('Geschiedenis'); assert.deepEqual(await opgeslagen(), []);
});
