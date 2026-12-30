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
// De app opent op de startpagina. Zoekt een test iets dat daar niet staat, dan gaat de hulp eerst verder met trainen.
// Wat de startpagina zelf doet, staat in start.test.cjs, zonder deze hulp.
const thuis = () => p.locator('main.thuis');
async function voorbijStart(doel) {
  await doel.or(thuis()).first().waitFor();
  if (await doel.count()) return;
  await p.waitForTimeout(60);
  if (await doel.count() || !await thuis().count()) return;
  for (const naam of [/^Start training/, /^Kies hoe je verdergaat/]) { const k = p.getByRole('button', { name: naam }); if (await k.count()) return k.click(); }
}
async function kop(t) { const k = p.locator('h1', { hasText: t }); await voorbijStart(k); await k.first().waitFor(); }
/** Terug tot de startpagina. Wacht eerst even, zoals een mens, tot de vorige tik verwerkt is. */
async function naarStart() { await p.waitForTimeout(100); for (let i = 0; i < 8 && !await thuis().count(); i++) { if (!await p.evaluate(() => history.state?.diep)) break; const was = await p.locator('h1').textContent(); await p.goBack(); await p.waitForFunction((w) => document.querySelector('main.thuis') || document.querySelector('h1')?.textContent !== w, was); } await thuis().waitFor(); }
const MENU = { Vandaag: null, Schema: /^Programma (aanpassen|maken)/, Geschiedenis: /^Geschiedenis/, Voortgang: /^Voortgang/, Instellingen: /^Instellingen/ };
async function tik(t) {
  if (t in MENU) { await naarStart(); if (MENU[t]) await p.getByRole('button', { name: MENU[t] }).click(); return; }
  const k = p.getByRole('button', { name: t }); await voorbijStart(k); await k.first().click();
}
/** Controleert de teller op de startpagina. */
async function stand(t) { await naarStart(); await p.locator('header').getByText(t).waitFor(); }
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
/** Van de startpagina naar een losse sessie. */
async function doeLos(naam) { await naarStart(); const k = p.getByRole('button', { name: /^Losse sessie/ }); await (await k.count() ? k : p.getByRole('button', { name: /^Start training/ })).click(); await p.getByRole('button', { name: naam }).click(); }
/** Zoekt slecht leesbare tekst, te kleine knoppen en een scherm dat zijwaarts schuift. */
const nakijken = async (naam) => (await t.p.evaluate(() => {
    const uit = [], getallen = (c) => c.match(/[\d.]+/g).map(Number);
    const licht = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
    const achter = (e) => { for (; e; e = e.parentElement) { const c = getallen(getComputedStyle(e).backgroundColor); if (c[3] !== 0) return c; } return [21, 23, 28]; };
    const zicht = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 0;
    const wortel = document.querySelector('dialog') ?? document.body;
    for (const e of wortel.querySelectorAll('*')) {
      if (!zicht(e) || ['OPTION', 'OPTGROUP', 'SCRIPT'].includes(e.tagName)) continue;
      const tekst = e.matches('input, select') ? 'invoer' : [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('');
      if (tekst) {
        const s = getComputedStyle(e), a = licht(getallen(e.closest('svg') ? s.fill : s.color)), b = licht(achter(e)), c = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        if (c < 4.5) uit.push(`contrast ${c.toFixed(1)}: ${tekst}`);
        if (!e.closest('svg') && parseFloat(s.fontSize) < 13) uit.push(`te klein: ${tekst}`);
      }
      if (e.matches('button, select, input:not([type=file])')) { const r = e.getBoundingClientRect(); if (r.height < 43.5 || r.width < 36) uit.push(`knop ${Math.round(r.width)}×${Math.round(r.height)}: ${e.textContent || e.id}`); }
    }
    if (document.documentElement.scrollWidth > innerWidth) uit.push('schuift zijwaarts');
    return uit;
  })).map((x) => `${naam}: ${x}`);
Object.assign(t, { nakijken, naarStart, stand, doeLos, inhoud, leeg, nieuw, kop, tik, offlineKlaar, set, opgeslagen, zet, oud });
