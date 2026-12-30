// Scenario's P1 tot P16 uit specs/7-eisen-voortgang.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
t.zonderInternet = true; // P16: alles hieronder zonder server
const kop = (x) => t.p.locator('h1', { hasText: x }).waitFor(), tik = (x) => t.p.getByRole('button', { name: x }).first().click();
const tekst = (x) => t.p.getByText(x).first().waitFor(), uit = (id) => t.p.textContent(id);
const O = (id, naam, eenheid = 'kg') => ({ id, naam, eenheid, perKant: false });
const OEF = () => [O('squat', 'Squat'), O('press', 'Shoulder Press', 'kg/kant'), O('knee', 'Knee Raise', 'lichaamsgewicht'), O('roei', 'Roeien'), O('dips', 'Dips', 'lichaamsgewicht'), { ...O('oud', 'Oude oefening'), verwijderd: true }, { ...O('ongebruikt', 'Nooit gedaan'), verwijderd: true }];
/** doe(dag, uur, { oefening: [[gewicht, reps], …] }) */
const doe = (dag, uur, oefs, sessie = 'benen') => ({ id: `${dag} ${uur}`, sessie, naam: sessie, programma: null, week: null, nr: null, plek: null, status: 'klaar', start: `${dag}T${uur}:00Z`, einde: null,
  oefeningen: Object.entries(oefs).map(([id, sets]) => ({ id, naam: id, doel: { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })) })) });
async function begin(workouts) {
  await t.p.clock.setFixedTime(new Date('2026-12-30T12:00:00Z'));
  await t.p.evaluate(async ([u, d]) => { const o = await (await import(u)).openOpslag(); await o.vervang(d, { tekst: 'x', tijd: '2026-01-01' }); o.sluit(); }, [t.server.url + 'js/opslag.js',
    { workouts, oefeningen: OEF(), sessies: [{ id: 'benen', naam: 'Benen', oefeningen: [{ id: 'squat', sets: 2, min: 8, max: 12, startgewicht: 40, stap: 5, rustSec: 90, superset: false }] }, { id: 'boven', naam: 'Boven', oefeningen: [] }], programma: null }]);
  await t.p.reload(); await t.p.locator('main.thuis').waitFor(); await tik(/^Voortgang/); await kop('Voortgang');
}
const rij = (groep, naam) => t.p.locator(`#groep-${groep} button`, { hasText: naam });
const past = async () => assert.ok(await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

test('P1, P2, E44: de geschatte 1RM stijgt met de reps, het gewicht blijft gelijk', async () => {
  await begin([doe('2026-12-02', '18:00', { squat: [[40, 8]] }), doe('2026-12-04', '18:00', { squat: [[40, 11]] })]); await rij('vroeg', 'Squat').click(); await kop('Squat');
  assert.equal(await uit('#hoogste'), '54,5 kg'); assert.equal(await uit('#verschil'), '+4 kg sinds de eerste keer'); await tekst('Een schatting');
  const y = () => t.p.locator('.stip').evaluateAll((l) => l.map((e) => Number(e.getAttribute('cy')))); let [a, b] = await y(); assert.ok(b < a);
  assert.deepEqual(await t.p.locator('.grafiek text[text-anchor]').allTextContents(), ['4 dec', '2 dec']);
  await tik('Gewicht'); assert.equal(await uit('#hoogste'), '40 kg'); assert.equal(await uit('#verschil'), 'gelijk aan de eerste keer'); [a, b] = await y(); assert.equal(a, b);
  assert.equal(await t.p.locator('.wissel [aria-pressed=true]').textContent(), 'Gewicht'); assert.equal(await t.p.locator('main .uitleg').count(), 0);
  // Een andere oefening openen begint weer met de schatting.
  await t.p.goBack(); await rij('vroeg', 'Squat').click(); assert.equal(await uit('#hoogste'), '54,5 kg');
});
test('P4, P15, E46: lichaamsgewicht in reps, en één keer gedaan', async () => {
  await begin([doe('2026-12-02', '18:00', { knee: [[null, 8]], roei: [[30, 10]] }), doe('2026-12-04', '18:00', { knee: [[null, 14], [null, 9]] })]);
  await rij('vroeg', 'Knee Raise').click(); await kop('Knee'); assert.equal(await uit('#hoogste'), '14 reps'); assert.equal(await t.p.locator('.wissel').count(), 0); assert.equal(await t.p.locator('.records li').count(), 1); assert.match(await t.p.textContent('.records'), /4 december/);
  await tik('Terug'); await rij('vroeg', 'Roeien').click(); await tekst('twee keer gedaan'); assert.equal(await t.p.locator('.grafiek').count(), 0); assert.equal(await uit('#record-1rm'), '40 kg'); assert.equal(await uit('#record-gewicht'), '30 kg'); assert.equal(await uit('#record-reps'), '10');
});
test('P5, P6, P7, P8, E45: alle oefeningen in groepen', async () => {
  const dagen = ['02', '04', '07', '09', '11'], press = [10, 12, 12, 11, 12], squat = [8, 9, 9, 9, 12];
  await begin(dagen.map((d, i) => doe(`2026-12-${d}`, '18:00', { press: [[15, press[i]]], squat: [[i === 4 ? 45 : 40, squat[i]]], knee: [[null, 8 + i]], ...(i < 3 && { oud: [[20, 10]] }) })));
  assert.match(await rij('stil', 'Shoulder Press').innerText(), /15 → 15 kg\/kant\s+\+5%/); assert.match(await rij('vooruit', 'Squat').innerText(), /40 → 45 kg\s+\+24%/); assert.match(await rij('vooruit', 'Knee').innerText(), /8 → 12 reps\s+\+4 reps/);
  assert.match(await rij('vroeg', 'Oude oefening').innerText(), /3 keer gedaan/); assert.equal(await rij('niet', 'Dips').count(), 1); assert.equal(await t.p.getByText('Nooit gedaan').count(), 0);
  assert.deepEqual(await t.p.locator('main > h2').allTextContents(), ['Trainingsdagen', 'Staat stil', 'Gaat vooruit', 'Nog te vroeg', 'Nog niet gedaan']);
  // Terug uit een oefening: de lijst staat nog op dezelfde plaats.
  const dips = rij('niet', 'Dips'); await dips.scrollIntoViewIfNeeded(); const was = await t.p.evaluate(() => scrollY); assert.ok(was > 100);
  await dips.click(); await tekst('nog niet gedaan'); assert.equal(await t.p.evaluate(() => scrollY), 0); await t.p.goBack(); await kop('Voortgang'); assert.equal(await t.p.evaluate(() => scrollY), was);
});
test('P9, P10: records volgen elke correctie en verwijdering, ook na ongedaan maken', async () => {
  await begin([doe('2026-12-02', '18:00', { squat: [[50, 8]] }), doe('2026-12-04', '18:00', { squat: [[50, 8]] }), doe('2026-12-07', '18:00', { squat: [[60, 8]] })]);
  const record = async (kg, dag) => { await rij('vroeg', 'Squat').click(); assert.equal(await uit('#record-gewicht'), kg); assert.match(await t.p.textContent('.records li'), dag); await t.p.goBack(); await kop('Voortgang'); };
  await record('60 kg', /7 december/);
  await tik(/^7 december/); await kop('Benen'); await t.p.fill('#kg-squat-1', '45'); await t.p.locator('#kg-squat-1').blur(); await t.p.getByText('Bewaard', { exact: true }).waitFor(); await t.p.goBack(); await kop('Voortgang'); await record('50 kg', /2 december/);
  await tik(/^2 december/); await tik('Verwijder'); await tik('Ja, verwijderen'); await kop('Voortgang'); assert.equal(await t.p.locator('.dagen button').count(), 2); await tik('Ongedaan maken'); await tekst(/^Teruggedraaid/); assert.equal(await t.p.locator('.dagen button').count(), 3); await record('50 kg', /2 december/);
});
test('P11, P12, P13, E47: de kalender toont en opent mijn trainingsdagen', async () => {
  await begin([doe('2026-11-30', '18:00', { squat: [[40, 8]] }), doe('2026-12-02', '18:00', { squat: [[40, 8]] }), doe('2026-12-04', '17:05', { squat: [[40, 8]] }), doe('2026-12-04', '19:10', { press: [[15, 8]] }, 'boven')]);
  assert.equal(await uit('#maand'), 'December 2026'); assert.deepEqual(await t.p.locator('.dagen button').allTextContents(), ['2', '4']); await tekst('3 trainingen deze maand'); assert.equal(await uit('.dagen .nu'), '30');
  // 1 december 2026 is een dinsdag.
  assert.equal(await t.p.locator('.dagen > *').evaluateAll((l) => (l.findIndex((e) => e.textContent === '1') - 7) % 7), 1);
  assert.ok(await t.p.getByRole('button', { name: 'Volgende maand' }).isDisabled());
  await tik(/^4 december/); await tekst('Je trainde twee keer.'); assert.equal(await t.p.locator('dialog .knop').count(), 3); await tik('Sluiten'); await kop('Voortgang'); await tik(/^4 december/); await tik(/^Boven, /); await kop('Boven'); await tik('Terug'); await kop('Voortgang');
  await tik('Vorige maand'); assert.equal(await uit('#maand'), 'November 2026'); await tekst('1 training in deze maand'); assert.ok(await t.p.getByRole('button', { name: 'Vorige maand' }).isDisabled());
  await tik(/^30 november/); await kop('Benen'); await t.p.goBack(); await kop('Voortgang'); assert.equal(await uit('#maand'), 'November 2026');
  // Vanuit Geschiedenis gaat Terug weer naar Geschiedenis.
  await t.p.goBack(); await tik(/^Geschiedenis/); await kop('Geschiedenis'); await tik(/2 december/); await kop('Benen'); await tik('Terug'); await kop('Geschiedenis'); await tik('Terug'); await tik(/^Voortgang/); assert.equal(await uit('#maand'), 'December 2026');
});
test('P14: zonder trainingen staat er alleen uitleg', async () => {
  await begin([]); await tekst('Na je eerste training'); assert.equal(await t.p.locator('.kalender, .grafiek, main .lijst').count(), 0);
});
test('P16: alles past op een smalle telefoon', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 });
  await begin(Array.from({ length: 28 }, (_, i) => doe(`2026-12-${String(i + 1).padStart(2, '0')}`, '18:00', { squat: [[100 + i * 2.5, 8]], knee: [[null, 8 + i]] })));
  await past(); await rij('vooruit', 'Squat').click(); await kop('Squat'); await past(); await tik('Gewicht'); await past();
  const vak = (await t.p.locator('.grafiek text[text-anchor]').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]))).sort((a, b) => a[0] - b[0]); assert.ok(vak.length > 2 && vak.every((v, i) => !i || v[0] > vak[i - 1][1])); assert.ok(vak.at(-1)[1] <= 320);
});
