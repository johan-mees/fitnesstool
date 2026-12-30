const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, set, opgeslagen, zet, oud } = t;
const SQ = 'matrix-perfect-squat';
const vul = async (id, w) => { await t.p.fill('#' + id, String(w)); await t.p.locator('#' + id).blur(); };
const bewaard = () => t.p.getByText('Bewaard', { exact: true }).waitFor();
const echt = (w) => { for (const x of w.oefeningen) x.doel = { sets: 2, min: 8, max: 12, stap: 5, eenheid: 'kg' }; return w; };
const vast = () => [echt(oud(1, 1, 'A', { [SQ]: [[40, 12], [40, 12]] }, '01')), echt(oud(1, 2, 'B', { 'leg-extension': [[52, 9]] }, '03')), echt(oud(1, 3, 'A', { [SQ]: [[45, 9], [45, 8]] }, '05'))];
const laad = async (l = vast()) => { await zet(l); await t.p.reload(); await kop('Training'); };

test('E15: samenvatting met verhoging en record', async () => {
  await laad([vast()[0], oud(1, 2, 'B', {}, '03')]);
  await tik(/Squat/); await set(); await t.p.getByText('Set 2 van 2').waitFor(); await set(); await kop('Kies een');
  await tik('Training nu afronden'); await tik('Ja, afronden'); await kop('Training A zit erop');
  await t.p.getByText('45 → 50 kg').waitFor(); await t.p.getByText('40 → 45 kg').waitFor();
  await tik('Corrigeren'); await kop('Training A'); assert.equal(await t.p.inputValue(`#kg-${SQ}-2`), '45');
  await t.p.goBack(); await kop('Geschiedenis'); await t.p.goBack(); await kop('Training B');
});
test('E11: nieuwste eerst, met alle sets', async () => {
  await tik('Geschiedenis'); await t.p.getByText('Nog geen trainingen').waitFor(); await laad(); await tik('Geschiedenis'); await kop('Geschiedenis');
  const rijen = await t.p.locator('.lijst button').allInnerTexts();
  assert.deepEqual(rijen.map((x) => x.match(/Training (.)/)[1] + x.match(/ (\d) dec/)[1]), ['A5', 'B3', 'A1']);
  await tik(/1 december/); await kop('Training A'); assert.deepEqual([await t.p.inputValue(`#kg-${SQ}-1`), await t.p.inputValue(`#reps-${SQ}-1`), await t.p.inputValue('#minuten')], ['40', '12', '40']);
  await t.p.getByRole('button', { name: 'Terug' }).click(); await kop('Geschiedenis');
});
test('E12, E10: correctie past het voorstel meteen aan en blijft bewaard', async () => {
  await laad([...vast(), oud(2, 1, 'B', {}, '07')]); await t.p.getByRole('button', { name: /Squat.*45 kg.*gelijk/ }).waitFor();
  await tik('Geschiedenis'); await tik(/5 december/); await vul(`reps-${SQ}-1`, 12); await vul(`reps-${SQ}-2`, 12); await bewaard();
  await t.p.goBack(); await kop('Geschiedenis'); await tik('Vandaag'); await kop('Training A'); await t.p.getByRole('button', { name: /Squat.*50 kg.*\+5/ }).waitFor();
  await t.p.close(); await nieuw(); await kop('Training A'); await t.p.getByRole('button', { name: /Squat.*50 kg.*\+5/ }).waitFor();
});
test('E12: ongeldige invoer wijzigt niets, laatste set blijft', async () => {
  await laad(); await tik('Geschiedenis'); await tik(/3 december/);
  await vul('reps-leg-extension-1', 'veel'); await t.p.getByText('Niet bewaard').waitFor();
  await vul('reps-leg-extension-1', ''); await t.p.getByText('minstens één set').waitFor();
  await vul('datum', '2099-01-01'); await t.p.getByText('niet in de toekomst').waitFor();
  assert.deepEqual((await opgeslagen()).find((w) => w.id === '1.2').oefeningen, vast()[1].oefeningen); assert.equal((await opgeslagen()).find((w) => w.id === '1.2').start, vast()[1].start);
});
test('E12: oude training toevoegen komt op de juiste datum', async () => {
  await laad([oud(1, 2, 'B', {}, '03'), echt(oud(1, 3, 'A', { [SQ]: [[45, 9], [45, 8]] }, '05'))]);
  await tik('Geschiedenis'); await tik('Oude training toevoegen'); await kop('Training toevoegen');
  assert.match(await t.p.locator('#sessie option:checked').textContent(), /Week 1, sessie 1: Training A/);
  await vul('datum', '2026-12-01'); await vul('tijd', '19:30'); await vul('minuten', '50'); await tik('Verder naar de sets'); await kop('Training A');
  assert.equal(await t.p.inputValue(`#kg-${SQ}-1`), '40'); assert.equal((await opgeslagen()).length, 2, 'nog niet bewaard');
  await vul(`kg-${SQ}-1`, '42,5'); assert.equal(await t.p.inputValue(`#kg-${SQ}-2`), '42,5');
  // Snel na elkaar invullen mag niets verliezen.
  for (const [id, r] of [[SQ, 12], ['lat-pulldown', 9], ['dumbbell-curl', 10]]) for (const n of [1, 2]) await vul(`reps-${id}-${n}`, r);
  await bewaard(); await t.p.waitForTimeout(200);
  const w = (await opgeslagen()).find((x) => x.nr === 1);
  assert.match(w.start, /^2026-12-01T19:30:00[+-]/); assert.equal((Date.parse(w.einde) - Date.parse(w.start)) / 60000, 50);
  assert.deepEqual(w.oefeningen.filter((x) => x.sets.length).map((x) => [x.id, x.sets.length]), [[SQ, 2], ['lat-pulldown', 2], ['dumbbell-curl', 2]]);
  await t.p.goBack(); await kop('Geschiedenis'); assert.match((await t.p.locator('.lijst button').allInnerTexts()).at(-1), /1 december/);
});
test('E12: toevoegen zonder sets bewaart niets', async () => {
  await tik('Geschiedenis'); await tik('Oude training toevoegen'); await kop('toevoegen'); await tik('Verder naar de sets'); await kop('Training A');
  await t.p.goBack(); await kop('Geschiedenis'); assert.deepEqual(await opgeslagen(), []);
});
test('E12: verwijderen vraagt bevestiging', async () => {
  await laad(); await tik('Geschiedenis'); await tik(/5 december/); await tik('Verwijder'); await t.p.locator('dialog').getByText('Terug').click();
  assert.equal((await opgeslagen()).length, 3);
  await tik('Verwijder'); await tik('Ja, verwijderen'); await kop('Geschiedenis'); assert.equal((await opgeslagen()).length, 2);
});
test('E23: geschiedenis past op een smal scherm', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 }); await laad(); const past = async () => assert.ok(await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await tik('Geschiedenis'); await kop('Geschiedenis'); await past(); await tik(/5 december/); await kop('Training A'); await past(); await t.p.goBack(); await kop('Geschiedenis'); await tik('Oude training'); await kop('toevoegen'); await past();
});
