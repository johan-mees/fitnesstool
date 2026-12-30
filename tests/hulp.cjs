const { before, after, beforeEach, afterEach } = require('node:test');
// Gedeelde voorbereiding: elk testbestand krijgt een eigen browser, server en kopie van docs/.
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium, devices } = require('playwright');
const { start } = require('./server.cjs');

let browser, server, ctx, p, map, fouten;
const t = exports;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());
beforeEach(async () => {
  map = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-'));
  for (const d of ['docs', 'tools']) fs.cpSync(path.join(__dirname, '..', d), path.join(map, d), { recursive: true });
  server = await start(path.join(map, 'docs'));
  ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'nl-BE' });
  ctx.setDefaultTimeout(5000); fouten = [];
  await vul(); await nieuw();
  // Scenario's met deze vlag draaien helemaal zonder internet (G6).
  if (t.zonderInternet) { await offlineKlaar(); await server.stop(); }
});
afterEach(async () => { await ctx.close(); if (!t.zonderInternet) await server.stop(); fs.rmSync(map, { recursive: true }); assert.deepEqual(fouten, []); });
/** Zet het schema van 12 weken klaar, of maakt de app leeg. */
async function vul(leeg = false) {
  p = await ctx.newPage(); await p.goto(server.url + 'manifest.webmanifest');
  await p.evaluate(async ([u, leeg]) => {
    const { zetOm } = await import(u + 'omzetten.js'), o = await (await import(u + 'opslag.js')).openOpslag();
    await o.vervang(leeg ? { workouts: [], oefeningen: [], sessies: [], programma: null } : zetOm({ workouts: [], notities: {}, aanpassingen: {} }), { tekst: 'x', tijd: '2026-01-01' });
    o.sluit();
  }, [server.url + 'js/', leeg]);
  await p.evaluate(() => new Promise((ok) => { const v = indexedDB.open('fitnesstool'); v.onsuccess = () => { const t = v.result.transaction('ongedaan', 'readwrite'); t.objectStore('ongedaan').clear(); t.oncomplete = () => { v.result.close(); ok(); }; }; }));
  await p.close();
}
async function nieuw() {
  p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(e.message));
  p.on('console', (m) => m.type() === 'error' && fouten.push(m.text()));
  await p.goto(server.url); await p.waitForSelector('h1');
}
const kop = (t) => p.locator('h1', { hasText: t }).waitFor();
const tik = (t) => p.getByRole('button', { name: t }).first().click();
const offlineKlaar = () => p.getByText('Klaar voor offline gebruik').waitFor();
/** Bewaart een set zoals een mens: niet binnen de beveiliging tegen dubbel tikken. */
async function set(gewicht, reps) {
  if (gewicht !== undefined) await p.fill('#gewicht', String(gewicht));
  if (reps !== undefined) await p.fill('#reps', String(reps));
  await p.waitForTimeout(650); await tik(/^(Set klaar|Correctie bewaren)$/);
}
const opgeslagen = () => p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(); const w = await o.workouts.alles(); o.sluit(); return w; }, server.url + 'js/opslag.js');
/** Workouts uit oud() staan in de vorm van de eerste versie en worden eerst omgezet. */
const zet = (lijst) => p.evaluate(async ([u, l]) => { const { zetWorkoutOm } = await import(u + 'omzetten.js'), o = await (await import(u + 'opslag.js')).openOpslag(); for (const w of l) await o.workouts.bewaar(w.training ? zetWorkoutOm(w) : w); o.sluit(); }, [server.url + 'js/', lijst]);
const oud = (week, sessie, training, oefs, dag = '01') => ({ id: `${week}.${sessie}`, week, sessie, training, status: 'klaar', start: `2026-12-${dag}T18:00:00+01:00`, einde: `2026-12-${dag}T18:40:00+01:00`,
  oefeningen: Object.entries(oefs).map(([id, sets]) => ({ id, naam: id, doel: { sets: sets.length, min: 8, max: 12 }, sets: sets.map(([gewicht, reps]) => ({ gewicht, reps })) })) });

/** Actuele pagina, context en server; deze wisselen per test. */
Object.defineProperties(t, Object.fromEntries(Object.entries({
  p: [() => p, (v) => { p = v; }], ctx: [() => ctx], server: [() => server, (v) => { server = v; }], map: [() => map],
}).map(([k, [get, set]]) => [k, { get, set }])));
/** Wat er in de database staat, zonder de stappen om terug te gaan. */
const inhoud = () => p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(); const r = { workouts: await o.workouts.alles(), oefeningen: await o.oefeningen.alles(), sessies: await o.sessies.alles(), programma: await o.programma.lees() }; o.sluit(); return r; }, server.url + 'js/opslag.js');
const leeg = async () => { await p.close(); await vul(true); await nieuw(); };
Object.assign(t, { inhoud, leeg, nieuw, kop, tik, offlineKlaar, set, opgeslagen, zet, oud });
