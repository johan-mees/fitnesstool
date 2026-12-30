const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { kop, tik, set, opgeslagen, zet, oud } = t;

test('E4: dubbel tikken bewaart één set, ongeldige invoer geen', async () => {
  await zet([1, 2, 3].map((s) => oud(1, s, 'A', {}))); await t.p.reload(); await kop('Training B');
  await tik(/Hip Abduction.*kies gewicht/); await set(); await t.p.getByText('Vul een gewicht in').waitFor();
  await set('zwaar', 12); assert.deepEqual((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen, []);
  await t.p.fill('#gewicht', '35'); await t.p.waitForTimeout(650);
  await t.p.getByRole('button', { name: 'Set klaar' }).dblclick(); await t.p.getByText('Set 2 van 2').waitFor(); await t.p.waitForTimeout(300);
  assert.equal((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen[0].sets.length, 1);
});
test('E4, E10: knoppen, vorige keer en verhoging', async () => {
  await zet([oud(1, 1, 'A', { 'matrix-perfect-squat': [[40, 12]] }), oud(1, 2, 'B', {})]); await t.p.reload(); await kop('Training A');
  await t.p.getByRole('button', { name: /Squat.*45 kg totaal\s*\+5/ }).click();
  await t.p.getByText('Vorige keer: 40 kg × 12').waitFor(); await t.p.getByText('5 kg erbij').waitFor();
  await tik('Gewicht verlagen'); await tik('Reps verlagen'); await tik('Reps verlagen');
  assert.deepEqual([await t.p.inputValue('#gewicht'), await t.p.inputValue('#reps')], ['40', '10']);
});
test('E6: notitie komt terug en blijft gewone tekst', async () => {
  await tik(/Squat/); await tik('Wijzig'); await t.p.fill('textarea', '<b>stand 4</b>'); await tik("Bewaren"); await t.p.getByText("Notitie: <b>stand 4</b>").waitFor();
  await t.p.reload(); await t.p.getByText('Notitie: <b>stand 4</b>').waitFor();
});
test('E2: andere sessie kiezen, ook training C met lichaamsgewicht', async () => {
  await tik('Andere sessie'); await kop('Kies een sessie');
  await t.p.getByRole('group', { name: 'Week 3' }).getByRole('button', { name: /Training C/ }).click(); await tik('Deze sessie doen'); await kop('Training C');
  await tik(/Knee Raise/); assert.equal(await t.p.locator('#gewicht').count(), 0); await set(undefined, 14);
  assert.equal((await opgeslagen())[0].oefeningen[0].sets[0].gewicht, null);
});
test('E7: annuleren zonder sets, en eerder afronden', async () => {
  await tik(/Squat/); await tik('Lijst'); await tik('Training annuleren'); await tik('Ja, annuleren'); await kop('Training A');
  assert.deepEqual(await opgeslagen(), []);
  await tik(/Squat/); await set(); await set(); await kop('Kies een'); await tik('Training nu afronden'); await t.p.getByText('7 oefeningen').waitFor(); await tik('Ja, afronden'); await tik('Sluiten'); await kop('Training B');
  const [w] = await opgeslagen(); assert.equal(w.oefeningen.length, 8); assert.equal(w.oefeningen.filter((x) => x.sets.length).length, 1);
});
