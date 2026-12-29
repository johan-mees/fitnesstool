const { test, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium, devices } = require('playwright');
const { start } = require('./server.cjs');

let browser, server, ctx, p, map, fouten;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());
beforeEach(async () => {
  // Kopie van docs/, zodat de updatetest bestanden kan wijzigen.
  map = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-'));
  for (const d of ['docs', 'tools']) fs.cpSync(path.join(__dirname, '..', d), path.join(map, d), { recursive: true });
  server = await start(path.join(map, 'docs'));
  ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'nl-BE' });
  p = await ctx.newPage(); fouten = [];
  p.on('pageerror', (e) => fouten.push(e.message));
  p.on('console', (m) => m.type() === 'error' && fouten.push(m.text()));
});
afterEach(async () => { await ctx.close(); await server.stop(); fs.rmSync(map, { recursive: true }); });
const wacht = (id, tekst) => p.waitForFunction(([i, t]) => document.getElementById(i).textContent.includes(t), [id, tekst]);
const open = async () => { await p.goto(server.url); await wacht('offline', 'Klaar voor offline gebruik'); };

test('E19: opent zonder server, met lettertypes en zonder fouten', async () => {
  await open(); await server.stop();
  const q = await ctx.newPage(); await q.goto(server.url);
  assert.equal(await q.textContent('h1'), 'Testversie');
  assert.ok(await q.evaluate(async () => (await document.fonts.load('800 20px "Sofia Sans Condensed"')).length === 1 && (await document.fonts.load('16px "Instrument Sans"')).length === 1));
  assert.deepEqual(fouten, []);
  server = await start(path.join(map, 'docs'));
});

test('E20: voldoet aan de installatie-eisen van Chrome', async () => {
  await open();
  const cdp = await ctx.newCDPSession(p);
  const { errors, data } = await cdp.send('Page.getAppManifest');
  assert.deepEqual(errors, []); assert.ok(data);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(installabilityErrors.filter((e) => e.errorId !== 'in-incognito'), []);
});

test('E16: tekst blijft bewaard na sluiten', async () => {
  await open(); await p.fill('#tekst', 'stoel op stand 4'); await p.click('#bewaar'); await wacht('bewaarstatus', 'Bewaard');
  await p.close(); p = await ctx.newPage(); await p.goto(server.url); await wacht('bewaarstatus', 'Teruggevonden');
  assert.equal(await p.inputValue('#tekst'), 'stoel op stand 4');
});

test('E9: timer klopt na een pauze en geeft geen laat alarm', async () => {
  await p.clock.install();
  await p.addInitScript(() => { window.trillingen = 0; navigator.vibrate = () => { window.trillingen++; return true; }; });
  await p.goto(server.url);
  await p.click('#start'); await p.clock.runFor(5300); // het scherm ververst elke 0,2 s
  assert.equal(await p.textContent('#tijd'), '0:15');
  await p.clock.fastForward(8000); await p.clock.runFor(200);
  assert.match(await p.textContent('#tijd'), /0:0[67]/);
  await p.clock.runFor(8000);
  assert.equal(await p.textContent('#timerstatus'), 'Rust voorbij');
  assert.equal(await p.evaluate(() => window.trillingen), 1);
  await p.click('#start'); await p.clock.fastForward(60000); await p.clock.runFor(200);
  assert.match(await p.textContent('#timerstatus'), /geleden/);
  assert.equal(await p.evaluate(() => window.trillingen), 1);
});

test('E17: testbestand downloaden en openen; ongeldig bestand geweigerd', async () => {
  await open();
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#download')]);
  assert.equal(d.suggestedFilename(), 'fitnesstool-test.txt');
  await p.setInputFiles('#bestand', await d.path()); await wacht('bestandstatus', 'Bestand herkend');
  await p.setInputFiles('#bestand', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('nee') });
  await wacht('bestandstatus', 'geen testbestand');
});

test('E20: update komt binnen en behoudt gegevens', async () => {
  await open(); await p.fill('#tekst', 'blijft'); await p.click('#bewaar'); await wacht('bewaarstatus', 'Bewaard');
  const f = path.join(map, 'docs/index.html');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('Testversie', 'Nieuwe versie'));
  execFileSync('node', [path.join(map, 'tools/versie.cjs')]);
  await p.reload();
  await p.waitForFunction(() => document.querySelector('h1')?.textContent === 'Nieuwe versie');
  await wacht('bewaarstatus', 'Teruggevonden');
  assert.equal(await p.inputValue('#tekst'), 'blijft');
});

test('E23: past zonder zijwaarts schuiven op een smal scherm', async () => {
  await p.setViewportSize({ width: 320, height: 640 }); await open();
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});
