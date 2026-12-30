const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { kop, tik, zet, oud } = t;
const SQ = 'matrix-perfect-squat';
const naar = async (l) => { if (l) { await zet(l); await t.p.reload(); await kop('Training'); } await tik('Voortgang'); await kop('van 46 sessies'); };
const squat = async () => { await tik(/Squat.*kg totaal/i); await kop('Squat'); await tik('Gewicht'); };
const vast = () => [oud(1, 1, 'A', { [SQ]: [[40, 12], [42.5, 9]] }, '01'), oud(1, 3, 'A', { [SQ]: [[45, 9]] }, '05'), oud(2, 2, 'A', { [SQ]: [[50, 8]] }, '09'), oud(3, 4, 'C', { 'knee-raise': [[null, 10]] }, '08')];

test('E13, E14: leesbaar zonder en met één workout', async () => {
  await naar(); await kop('0 van 46 sessies'); await t.p.getByText('Na je eerste training').waitFor();
  await t.p.goBack(); await kop('Training A');
  await naar([vast()[0]]); await kop('1 van 46 sessies'); await squat(); assert.equal(await t.p.textContent('#hoogste'), '42,5 kg totaal');
  await t.p.getByText('twee keer gedaan').waitFor(); assert.equal(await t.p.locator('.grafiek').count(), 0); await t.p.getByText('40 kg × 12, 42,5 kg × 9').waitFor();
});
test('E13, E14: cijfers, grafiek en aanwijzen kloppen met de workouts', async () => {
  await naar(vast()); await kop('4 van 46 sessies'); await t.p.getByText('Schema van 12 weken').waitFor(); assert.equal(await t.p.locator('.weken .gedaan').count(), 4); await squat();
  assert.equal(await t.p.textContent('#hoogste'), '50 kg totaal'); assert.equal(await t.p.textContent('#verschil'), '+7,5 kg sinds de eerste keer');
  assert.equal(await t.p.locator('.stip').count(), 3);
  // Hoger gewicht staat hoger in beeld, op schaal.
  const y = await t.p.locator('.stip').evaluateAll((l) => l.map((e) => Number(e.getAttribute('cy')))); assert.ok(Math.abs((y[0] - y[1]) / (y[1] - y[2]) - 0.5) < 0.01, String(y));
  assert.match(await t.p.textContent('#punt'), /50 kg × 8/);
  await t.p.locator('.grafiek').tap({ position: { x: 55, y: 60 } }); assert.match(await t.p.textContent('#punt'), /42,5 kg × 9.*1 december/);
  await t.p.locator('.grafiek').press('ArrowRight'); assert.match(await t.p.textContent('#punt'), /45 kg × 9.*5 december/);
  await t.p.goBack(); await tik(/Knee Raise/); await kop('Knee Raise'); assert.equal(await t.p.textContent('#hoogste'), '10 reps');
  await t.p.goBack(); await kop('46 sessies'); await tik(/^Leg Press/i); await t.p.getByText('nog niet gedaan').waitFor();
});
test('E12: na een correctie klopt de grafiek meteen', async () => {
  await naar(vast()); await tik('Geschiedenis'); await kop('Geschiedenis'); await tik(/9 december/); await t.p.fill(`#kg-${SQ}-1`, '60'); await t.p.locator(`#kg-${SQ}-1`).blur(); await t.p.getByText('Bewaard', { exact: true }).waitFor();
  await t.p.goBack(); await kop('Geschiedenis'); await tik('Voortgang'); await kop('46 sessies'); await squat(); assert.equal(await t.p.textContent('#hoogste'), '60 kg totaal');
});
test('E23: volle grafiek en menu passen op een smal scherm', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 });
  await naar(Array.from({ length: 12 }, (_, i) => [1, 2, 3].map((s) => oud(i + 1, s, (i + s) % 2 ? 'B' : 'A', { 'dumbbell-curl': [[10 + i, 12]] }, String(1 + Math.floor((i * 3 + s) / 2)).padStart(2, '0')))).flat());
  await kop('36 van 46'); await tik(/^Dumbbell Curl/i); await tik('Gewicht'); assert.equal(await t.p.locator('.stip').count(), 36);
  assert.ok(await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('nav button')].every((b) => b.scrollWidth <= b.clientWidth)));
  const vak = (await t.p.locator('.grafiek text[text-anchor]').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]))).sort((a, b) => a[0] - b[0]); assert.ok(vak.every((v, i) => !i || v[0] > vak[i - 1][1]));
});
