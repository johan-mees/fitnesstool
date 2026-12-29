const { test } = require('node:test');
const assert = require('node:assert/strict');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, set, opgeslagen, zet, oud } = t;

test('E3, E4, E7: volledige training A in willekeurige volgorde', async () => {
  const volgorde = [/Abdominal/, /Shoulder/, /Squat/, /Curl.*10 kg/, /Lat Pulldown/, /Leg Curl/, /Pushdown/, /Liggende/];
  for (const x of volgorde) { await tik(x); await set(); await t.p.getByText('Set 2 van 2').waitFor(); await set(); await t.p.locator('h1', { hasText: /Kies een|Alles/ }).waitFor(); }
  await kop('Alles gedaan'); await tik('Training afronden'); await tik('Sluiten'); await kop('Training B');
  const [w] = await opgeslagen();
  assert.equal(w.status, 'klaar'); assert.ok(w.einde >= w.start); assert.equal('actief' in w, false);
  assert.deepEqual(w.oefeningen.map((x) => x.id), ['matrix-abdominal-crunch', 'shoulder-press', 'matrix-perfect-squat', 'dumbbell-curl', 'lat-pulldown', 'single-leg-leg-curl', 'cable-triceps-pushdown', 'matrix-supine-chest-press']);
  assert.equal(w.oefeningen[2].sets[0].gewicht, 40);
});
test('E3: superset in training B gaat meteen door', async () => {
  await zet([oud(1, 1, 'A', { 'lat-pulldown': [[52, 9]] })]); await t.p.reload(); await kop('Training B');
  await tik(/Dumbbell Curl/); await kop('Dumbbell Curl'); await set(); await kop('Cable Triceps Pushdown'); await set(); await kop('Kies een oefening');
  assert.deepEqual((await opgeslagen()).find((w) => w.status === 'bezig').oefeningen.map((x) => x.id), ['dumbbell-curl', 'cable-triceps-pushdown']);
});
test('E16, E3: onderbreken, sluiten en hervatten', async () => {
  await zet([1, 2, 3].map((s) => oud(1, s, 'A', {}))); await zet([oud(2, 1, 'B', {})]); await t.p.reload(); await kop('Training A');
  await tik(/Squat/); await set(42.5, 10); await t.p.getByText('Set 2 van 2').waitFor();
  assert.equal(await t.p.inputValue('#gewicht'), '42,5', 'set 2 neemt het gewicht over');
  await t.p.close(); await nieuw(); await kop('Matrix Perfect Squat'); await t.p.getByText('Set 2 van 2').waitFor();
  await tik('Lijst'); await tik(/Lat Pulldown/); await set(); await set(); await kop('Kies een oefening');
  await tik(/Squat.*Ga verder/); await t.p.getByText('Set 2 van 2').waitFor();
});
test('E5: set corrigeren en wissen', async () => {
  await tik(/Squat/); await set(40, 11); await set(40, 10); await kop('Kies een'); await tik(/^Corrigeer/); await t.p.getByText('Set 2 corrigeren').waitFor(); await tik('Set wissen'); await tik(/Set 1: 40 kg/); await t.p.getByText('Set 1 corrigeren').waitFor();
  await set('41,5', 9);
  await t.p.getByRole('button', { name: /Set 1: 41,5 kg × 9/ }).click(); await tik('Set wissen'); await t.p.getByText('Set 1 van 2').waitFor();
  assert.deepEqual((await opgeslagen())[0].oefeningen, []);
});
