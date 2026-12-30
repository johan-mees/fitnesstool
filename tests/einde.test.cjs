// Scenario's uit specs/5-eisen-samenstellen.md voor wisselen tijdens een workout, het einde van het programma en leegmaken.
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

const klaarmaken = async (kg, reps) => { await set(kg, reps); await tekst('Set 2 van 2'); await set(kg, reps); };
const rondAf = async () => { await tik(/^Training (nu )?afronden$/); await t.p.locator('dialog, .feest').first().waitFor(); if (await t.p.locator('dialog').count()) await tik('Ja, afronden'); await kop('zit erop'); };

test('B8, UC8, C9: een oefening wisselen geldt alleen voor deze keer', async () => {
  const b = basis(); b.oefeningen.push(O('legpress', 'Leg Press', 'kg/been'), O('dips', 'Dips', 'lichaamsgewicht'));
  await begin({ ...b, programma: programma(['boven', 'boven', 'boven']), workouts: [gedaan('a', 'benen', 'legpress', [[80, 12], [80, 12]], '01')] }); const was = await inhoud();
  await tik(/Shoulder/); await kop('Shoulder Press'); await tik('Wisselen'); await kop('Wissel Shoulder Press'); await tekst('Doel blijft 2 × 6–10 reps, rust 90 s'); assert.ok(await t.p.getByRole('button', { name: /Lat Pulldown.*zit al in/ }).isDisabled()); await tekst('nog niet gedaan'); await terug('Shoulder Press');
  await tik('Wisselen'); await tik(/Leg Press.*laatste keer 80 kg/); await kop('Leg Press'); await tekst('Shoulder Press gewisseld voor Leg Press'); await tekst('Doel: 6–10 reps'); await tekst('Laatst in Benen'); assert.equal(await t.p.inputValue('#gewicht'), '80', 'zonder verhoging');
  await t.p.close(); await nieuw(); await kop('Leg Press'); // blijft na sluiten
  await klaarmaken(80, 10); await kop('Kies een oefening'); await tekst('in plaats van Shoulder Press'); await tik(/Lat/); await klaarmaken(50, 9); await kop('Alles gedaan'); await rondAf(); await tik('Sluiten'); await kop('Boven');
  const nu = await inhoud(); assert.deepEqual([nu.sessies, nu.oefeningen, nu.programma], [was.sessies, was.oefeningen, was.programma]); const w = nu.workouts.find((x) => x.plek === '1.1'); assert.deepEqual(w.oefeningen.map((x) => [x.id, x.voor, x.doel.max]), [['legpress', 'press', 10], ['lat', undefined, 12]]); assert.deepEqual([w.wissels, w.extra, w.actief], [undefined, undefined, undefined]);
  assert.deepEqual(await rijen(), ['Shoulder Press', 'Lat Pulldown'], 'de eigen oefening staat er weer, op dezelfde plaats');
  // Nog eens wisselen: opnieuw het gewicht van de laatste keer, zonder verhoging.
  await tik(/Shoulder/); await tik('Wisselen'); await tik(/Leg Press/); await kop('Leg Press'); assert.equal(await t.p.inputValue('#gewicht'), '80');
  await tik('Wisselen'); await tik(/Dips/); await kop('Dips'); assert.equal(await t.p.locator('#gewicht').count(), 0); await tik('Wisselen'); await tik(/Shoulder Press/); await kop('Shoulder Press'); assert.equal((await opgeslagen()).find((x) => x.status === 'bezig').wissels.press, undefined, 'terug naar de eigen oefening');
});
test('B9, S3: na een set kan wisselen niet meer; toevoegen wel, maar alleen wat al bestaat', async () => {
  const b = basis(); b.oefeningen.push(O('planken', 'Planken', 'lichaamsgewicht')); await begin(b); await tik(/Boven/); await tik(/Lat/); await set(50, 12); await tekst('Set 2 van 2'); assert.equal(await t.p.getByRole('button', { name: 'Wisselen' }).count(), 0); await tik('Lijst'); await kop('Kies een oefening');
  await tik('Wisselen'); await tekst('zolang je er nog geen set'); assert.deepEqual(await t.p.locator('dialog button').allInnerTexts(), ['Shoulder Press', 'Terug']); await venster('Terug');
  await tik('Toevoegen'); await kop('Oefening toevoegen'); assert.equal(await t.p.getByRole('button', { name: /Nieuwe oefening/ }).count(), 0); await t.p.fill('#zoek', 'xyz'); await tekst('Niets gevonden.'); await tekst('Maak ze na je training'); await t.p.fill('#zoek', 'plan'); await tik(/Planken/); await kop('Kies een oefening'); await tekst('Planken toegevoegd voor vandaag');
  await tik('Toevoegen'); await tik(/Squat/); await kop('Kies een oefening'); await tekst('1 van 8 sets gedaan'); await tik('Wisselen'); await venster('Squat'); await tik('Toch niet doen'); await tekst('1 van 6 sets'); await tik(/Planken/); await kop('Planken'); await t.p.fill('#reps', '30'); await set(); await tekst('Set 1: 30 reps');
  await tik('Lijst'); await rondAf(); const x = await inhoud(); assert.deepEqual(x.workouts[0].oefeningen.map((y) => [y.naam, y.sets.length]), [['Lat Pulldown', 1], ['Planken', 1], ['Shoulder Press', 0]]); assert.deepEqual(x.sessies.find((s) => s.id === 'boven'), basis().sessies[0]); assert.deepEqual(x.oefeningen, [...b.oefeningen].sort((y, z) => (y.id < z.id ? -1 : 1)));
  await tik('Corrigeren'); await kop('Boven'); await t.p.locator('legend', { hasText: 'Planken' }).waitFor(); await terug('Geschiedenis'); await tik('Voortgang'); await kop('Voortgang');
});
test('E31: wisselen binnen een superset houdt het koppel', async () => {
  const b = basis(); b.sessies[0].oefeningen[0].superset = true; await begin(b); await tik(/Boven/); await tik(/Lat/); await tik('Wisselen'); await tik(/Squat/); await kop('Squat'); await tekst('meteen na elkaar met Shoulder Press'); await set(30, 8); await kop('Shoulder Press'); assert.equal(await t.p.locator('.rust').count(), 0); await set(); await kop('Squat'); await t.p.locator('.rust').waitFor();
  // Een back-up met een wissel midden in de workout is geldig, maar niet als de oefening ontbreekt.
  const r = await t.p.evaluate(async (u) => { const o = await (await import(u + 'opslag.js')).openOpslag(), b = await import(u + 'backup.js'), i = { workouts: await o.workouts.alles(), oefeningen: await o.oefeningen.alles(), sessies: await o.sessies.alles(), programma: null }; o.sluit(); b.leesBackup(b.maakBackup(i)); i.workouts[0].wissels.lat = 'weg'; try { b.leesBackup(b.maakBackup(i)); return 'aanvaard'; } catch (e) { return e.message; } }, t.server.url + 'js/'); assert.match(r, /beschadigd/);
});
test('F1, F3, UC9: het programma afronden en herhalen met de laatste gewichten', async () => {
  await begin({ programma: programma(['boven'], ['boven']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); await kop('Boven');
  await tik(/Lat/); await klaarmaken(65, 12); await rondAf(); await tik('Sluiten'); await kop('Programma klaar'); assert.deepEqual(await t.p.locator('.cijfers b').allInnerTexts(), ['2', '2', '0']); await tekst('40 → 65 kg'); const was = await inhoud();
  await tik('Herhalen met'); await ongedaan(); assert.deepEqual(await inhoud(), was); await tik('Herhalen met'); await kop('Boven'); await tekst('Week 1, sessie 1 van 1'); await t.p.getByRole('button', { name: /Lat.*70 kg.*\+5/ }).waitFor(); await stand('0 van 2 sessies gedaan'); assert.deepEqual((await inhoud()).workouts, was.workouts);
  await tik('Instellingen'); await tik(/Ongedaan/); await tik('Terugdraaien'); await tekst('Teruggedraaid'); await naarStart(); await kop('Programma klaar'); assert.deepEqual(await inhoud(), was);
});
test('F2, F6, F8: overslaan beëindigt ook; later kiezen, losse sessie, en een week erbij', async () => {
  await begin({ programma: programma(['boven']) }); await tik('Andere sessie'); await tik('Overslaan'); await stand('Klaar: 0 gedaan, 1 overgeslagen'); await ongedaan(); await kop('Boven'); await tik('Andere sessie'); await tik('Overslaan'); await kop('Programma klaar'); assert.deepEqual(await t.p.locator('.cijfers b').allInnerTexts(), ['1', '0', '1']);
  await tik('Later kiezen'); await kop('Losse sessie'); await t.p.close(); await nieuw(); await kop('Losse sessie');
  await tik(/Benen.*Kies/); await kop('Benen'); await tik(/Squat/); await klaarmaken(40, 9); await rondAf(); await tik('Sluiten'); await tik(/^Kies hoe je verdergaat/); await kop('Programma klaar'); await terug('Losse sessie');
  await open(); await tik('Week toevoegen'); await kop('Week 2'); await tik('Sessie toevoegen'); await tik(/Benen/); await kop('Week 2'); await terug('Sterker'); await terug('Programma aanpassen'); await terug('Benen'); await tekst('Week 2, sessie 1 van 1');
});
test('F4: aanpassen en herhalen laat de vorige ronde in Geschiedenis', async () => {
  const s = basis().sessies; s[1].verwijderd = true; await begin({ sessies: s, programma: programma(['boven', 'benen']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1), doe('1.2', 'benen', 'squat', '02', 1, 2)] });
  await kop('Programma klaar'); await tik('Aanpassen en herhalen'); await kop('Sterker'); await tekst('0 gedaan, 1 open'); assert.deepEqual(await weken(), ['boven'], 'een verwijderde sessie gaat niet mee'); await tik(/^Week 1 /); await tik('Sessie toevoegen'); await tik(/Boven/); await kop('Week 1'); assert.deepEqual(await weken(), ['boven boven']);
  await terug('Sterker'); await terug('Programma aanpassen'); await tik('Geschiedenis'); await kop('Geschiedenis'); assert.equal(await t.p.locator('main .lijst li').count(), 2); await terug('Boven'); await stand('0 van 2');
});
test('F5, F7: een nieuw programma, aan het einde en halverwege', async () => {
  await begin({ programma: programma(['boven', 'benen']), workouts: [doe('1.1', 'boven', 'lat', '01', 1, 1)] }); const was = await inhoud(); await open();
  await tik('Opnieuw beginnen'); await tekst('Er staat nog 1 sessie open. De teller begint opnieuw bij 0.'); await venster('Terug'); await tik('Nieuw programma'); await tekst('Nieuw programma beginnen?'); await venster('Terug'); assert.deepEqual(await inhoud(), was);
  await tik('Opnieuw beginnen'); await venster('Ja, opnieuw beginnen'); await tekst('0 gedaan, 2 open'); await ongedaan(); assert.deepEqual(await inhoud(), was); await terug('Programma aanpassen'); await terug('Benen');
  await tik('Andere sessie'); await tik('Overslaan'); await kop('Programma klaar'); const af = await inhoud(); await tik('Nieuw programma'); await naam('Kracht'); await kop('Week 1'); await tekst('Deze week is nog leeg'); const nu = await inhoud(); assert.deepEqual([nu.workouts, nu.oefeningen, nu.sessies], [was.workouts, was.oefeningen, was.sessies]); assert.deepEqual([nu.programma.naam, await weken()], ['Kracht', ['']]);
  await ongedaan(); assert.deepEqual(await inhoud(), af); await kop('Sterker');
});
test('O10, E39: de app leegmaken biedt eerst een back-up aan en vraagt twee keer', async () => {
  await begin({ programma: programma(['boven']), workouts: [doe('9.9', 'boven', 'lat', '01', 1, 1)] }); const was = await inhoud(); await tik('Instellingen');
  await tik('App leegmaken'); await venster('Terug'); await tik('App leegmaken'); await venster('Verder zonder back-up'); await tekst('Je workout verdwijnt. Dit kun je niet ongedaan maken.'); await venster('Terug'); assert.deepEqual(await inhoud(), was);
  await tik('App leegmaken'); const [d] = await Promise.all([t.p.waitForEvent('download'), venster('Eerst een back-up bewaren')]); const f = await d.path(); await venster('Ja, alles wissen'); await kop('Welkom'); assert.deepEqual(await inhoud(), { workouts: [], oefeningen: [], sessies: [], programma: null }); assert.equal(await t.p.locator('.ongedaan').count(), 0);
  await t.p.setInputFiles('#herstel', f); await venster('Ja, vervangen'); await venster('Sluiten'); await kop('Boven'); assert.deepEqual(await inhoud(), was);
});
test('E39: delen van de back-up annuleren wist niets', async () => {
  await begin(); const was = await inhoud(); await t.p.evaluate(() => { navigator.canShare = () => true; navigator.share = async () => { throw new DOMException('x', 'AbortError'); }; }); await tik('Instellingen'); await tik('App leegmaken'); await venster('Eerst een back-up bewaren'); await t.p.waitForTimeout(300); assert.equal(await t.p.locator('dialog').count(), 0); assert.deepEqual(await inhoud(), was);
});
