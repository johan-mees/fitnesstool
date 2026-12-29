const { test, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { chromium } = require('playwright');
const { start } = require('./server.cjs');
let browser, server, ctx, p;
before(async () => { browser = await chromium.launch(); server = await start(path.join(__dirname, '..', 'docs')); });
after(async () => { await browser.close(); await server.stop(); });
const open = async () => { p = await ctx.newPage(); await p.goto(server.url + 'manifest.webmanifest'); await p.evaluate(async (u) => { window.o = await (await import(u)).openOpslag(); }, server.url + 'js/opslag.js'); };
beforeEach(async () => { ctx = await browser.newContext(); await open(); });
afterEach(() => ctx.close());

test('E16: gegevens blijven na sluiten', async () => {
  await p.evaluate(async () => {
    await o.workouts.bewaar({ id: 'a', status: 'bezig', oefeningen: [{ id: 'x', sets: [{ gewicht: 45, reps: 12 }] }] });
    await o.notities.bewaar('x', 'stoel op stand 4');
    await o.aanpassingen.bewaar('B/x', { stap: 1 });
    await o.instellingen.bewaar('laatsteBackup', '2026-12-29');
  });
  await p.close(); await open();
  assert.deepEqual(await p.evaluate(async () => [(await o.workouts.bezig()).oefeningen[0].sets, await o.notities.alles(), await o.aanpassingen.alles(), await o.instellingen.lees('laatsteBackup')]),
    [[{ gewicht: 45, reps: 12 }], { x: 'stoel op stand 4' }, { 'B/x': { stap: 1 } }, '2026-12-29']);
});
test('E16: hoogstens één workout bezig, ook gelijktijdig', async () => {
  const r = await p.evaluate(async () => {
    const uit = (await Promise.allSettled(['a', 'b'].map((id) => o.workouts.bewaar({ id, status: 'bezig' })))).map((x) => x.reason?.message ?? 'ok');
    await o.workouts.bewaar({ id: 'a', status: 'bezig', x: 1 });
    await o.workouts.bewaar({ id: 'a', status: 'klaar' });
    await o.workouts.bewaar({ id: 'b', status: 'bezig' });
    return [uit, (await o.workouts.alles()).map((w) => w.id + w.status)];
  });
  assert.deepEqual(r, [['ok', 'Er is al een workout bezig'], ['aklaar', 'bbezig']]);
});
test('E12: wijzigen en verwijderen', async () => {
  assert.deepEqual(await p.evaluate(async () => {
    await o.workouts.bewaar({ id: 'a', status: 'klaar', v: 1 }); await o.workouts.bewaar({ id: 'a', status: 'klaar', v: 2 });
    const v = (await o.workouts.lees('a')).v; await o.workouts.verwijder('a'); await o.notities.bewaar('x', 'y'); await o.notities.verwijder('x');
    return [v, await o.workouts.alles(), await o.notities.alles(), await o.workouts.bezig()];
  }), [2, [], {}, null]);
});
