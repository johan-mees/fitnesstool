// Controles over alle schermen heen: offline, privacy, leesbaarheid en updates.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { start } = require('./server.cjs');
const t = require('./hulp.cjs');
const { nieuw, kop, tik, offlineKlaar, set, opgeslagen, zet, oud } = t;
const terug = async (k) => { await t.p.goBack(); await kop(k); };

/** Bezoekt elk scherm en roept daar `kijk(naam)` aan. */
async function rondgang(kijk) {
  await zet([oud(1, 1, 'A', { 'matrix-perfect-squat': [[40, 12], [40, 12]] }, '01'), oud(1, 2, 'B', { 'leg-extension': [[52, 9]] }, '03'), oud(1, 3, 'A', { 'matrix-perfect-squat': [[45, 9]] }, '05')]);
  await t.p.reload(); await t.p.locator('main.thuis').waitFor(); await kijk('start'); await kop('Training B'); await kijk('vandaag');
  await tik('Andere sessie'); await kop('Kies een sessie'); await kijk('sessies'); await terug('Training B');
  await tik('Geschiedenis'); await kop('Geschiedenis'); await kijk('geschiedenis'); await tik('Oude training'); await kop('toevoegen'); await kijk('toevoegen'); await terug('Geschiedenis');
  await tik(/1 december/); await kop('Training A'); await kijk('detail'); await terug('Geschiedenis');
  await tik('Voortgang'); await kop('van 46'); await kijk('voortgang'); await t.p.locator('main .lijst button').first().click(); await t.p.locator('#hoogste').waitFor(); await kijk('voortgang van een oefening'); await tik('Vandaag'); await kop('Training B');
  await tik('Instellingen'); await kop('Instellingen'); await kijk('instellingen'); await tik('Zo werkt de app'); await kop('Zo werkt'); await kijk('uitleg'); await terug('Instellingen');
  await tik(/Ongedaan/); await kop('Ongedaan'); await kijk('ongedaan leeg'); await terug('Instellingen');
  const [d] = await Promise.all([t.p.waitForEvent('download'), tik('Back-up bewaren')]); assert.equal(await d.failure(), null);
  await terug('Training B'); await tik('Schema'); await kop('Programma aanpassen'); await kijk('schema');
  await tik(/12 weken/); await kop('12 weken'); await kijk('programma'); await tik(/^Week 1 /); await kop('Week 1'); await kijk('week'); await tik(/Training A.*gedaan/); await t.p.locator('dialog').waitFor(); await kijk('plek wijzigen'); await tik('Sluiten');
  await tik('Week kopiëren'); await kop('kopiëren'); await kijk('weekkopie'); await terug('Week 1'); await tik('Sessie toevoegen'); await kop('Kies een sessie'); await kijk('weekkies'); await terug('Week 1'); await terug('12 weken'); await terug('Programma aanpassen'); await tik(/Training B/); await kop('Training B'); await kijk('sessie'); await tik(/Hip/); await kop('Hip'); await kijk('doel');
  await t.p.fill('#sets', '3'); await tik('Bewaren'); await t.p.getByText('Hip Abduction: 2 → 3 sets').waitFor(); await kijk('sessie met balk'); await tik('Oefening toevoegen'); await kop('Kies een'); await kijk('kies'); await tik('Nieuwe oefening'); await kop('Nieuwe'); await kijk('nieuwe oefening');
  await t.p.fill('#naam', 'x'); await tik('Terug'); await t.p.locator('dialog').waitFor(); await kijk('bewaren?'); await tik('Niet bewaren'); await kop('Kies een'); await terug('Training B'); await terug('Programma aanpassen'); await tik(/Dumbbell Curl/); await kop('Dumbbell'); await kijk('oefening bekijken');
  await tik('Oefening verwijderen'); await t.p.getByText('kan nog niet weg').waitFor(); await kijk('weigering'); await tik('Sluiten'); await terug('Programma aanpassen'); await tik('Nieuwe sessie'); await t.p.locator('dialog').waitFor(); await kijk('naam vragen'); await t.p.locator('dialog').getByText('Terug').click();
  await terug('Training B'); await tik('Instellingen'); await tik(/Ongedaan/); await kop('Ongedaan'); await kijk('ongedaan'); await terug('Instellingen'); await terug('Training B');
  await tik('Andere sessie'); await tik('Losse sessie'); await kop('Losse sessie'); await kijk('los'); await tik(/Training C/); await kop('Training C'); await kijk('voorbereiden'); await terug('Losse'); await terug('Kies een sessie'); await terug('Training B');
  await tik(/Leg Extension/); await kop('Leg Extension'); await kijk('oefening'); await tik('Wisselen'); await kop('Wissel Leg'); await kijk('wissel'); await terug('Leg Extension'); await set(); await t.p.getByText('Set 2 van 2').waitFor(); await kijk('oefening met rust');
  await t.p.getByText('Set 1: 52 kg').click(); await t.p.getByText('Set 1 corrigeren').waitFor(); await kijk('corrigeren'); await tik('Terug'); await tik('Lijst'); await kop('Kies een oefening'); await kijk('lijst'); await tik('Toevoegen'); await tik(/Squat/); await t.p.getByText('toegevoegd voor vandaag').first().waitFor(); await kijk('lijst met extra'); await tik('Wisselen'); await t.p.locator('dialog').waitFor(); await kijk('welke wisselen'); await t.p.locator('dialog').getByText('Terug', { exact: true }).click();
  await tik('Training nu'); await t.p.locator('dialog').waitFor(); await kijk('venster'); await tik('Ja, afronden'); await kop('zit erop'); await kijk('klaar');
  await tik('Sluiten'); await tik('Instellingen'); await tik('App leegmaken'); await t.p.locator('dialog').waitFor(); await kijk('leegmaken'); await tik('Verder zonder'); await t.p.getByText('Zeker weten?').waitFor(); await kijk('zeker weten'); await t.p.locator('dialog').getByText('Terug', { exact: true }).click(); await t.p.goBack();
  await t.p.evaluate(async (u) => { const o = await (await import(u)).openOpslag(), p = await o.programma.lees(); p.naam = 'Een programma met lange naam x'; p.weken = p.weken.slice(0, 1); for (const x of p.weken[0].plekken) x.overgeslagen = true; await o.programma.bewaar(p); o.sluit(); }, t.server.url + 'js/opslag.js');
  await t.p.reload(); await kop('Programma klaar'); await kijk('einde'); await terug('lange naam'); await kijk('start na het programma'); await tik(/^Kies hoe/); await tik('Later kiezen'); await kop('lange naam'); await kijk('later'); await tik(/^Start training/); await kop('Losse sessie'); await kijk('los na het programma');
}

test('E19, E21: alle schermen werken zonder internet en er gaat nooit iets naar buiten', async () => {
  const verzoeken = []; t.ctx.on('request', (r) => { if (!/^(blob|data):/.test(r.url()) && (r.method() !== 'GET' || r.postData() || !r.url().startsWith(t.server.url) || r.url().includes('?'))) verzoeken.push(`${r.method()} ${r.url()}`); });
  await offlineKlaar(); await t.p.close(); await t.server.stop(); await nieuw(); await kop('Training A');
  await rondgang(async () => {});
  assert.deepEqual(verzoeken, []);
  assert.deepEqual(await t.ctx.cookies(), []);
  t.server = await start(path.join(t.map, 'docs'));
});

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

test('E23: contrast, knopgrootte en breedte op elk scherm, ook op een smalle telefoon', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 });
  const fout = [];
  await rondgang(async (naam) => fout.push(...await nakijken(naam)));
  assert.deepEqual(fout, []);
});

test('E23, E24: de schermen van een lege app, en elk leeg scherm heeft een volgende stap', async () => {
  await t.p.setViewportSize({ width: 320, height: 640 }); await t.leeg(); await kop('Welkom'); const fout = [], kijk = async (n) => fout.push(...await nakijken(n)), dia = (x) => t.p.locator('dialog').getByText(x, { exact: true }).click(), naam = async (x) => { await t.p.locator('dialog input').fill(x); await dia('Bewaren'); };
  await kijk('welkom'); await tik('Zo werkt de app'); await kop('Zo werkt'); await terug('Welkom'); await tik(/^Programma maken/); await naam('Bovenlichaam en benen samen x'); await kop('Bovenlichaam'); await kijk('lege sessie'); await tik('Oefening toevoegen'); await kop('Nieuwe oefening'); await terug('Bovenlichaam'); await terug('Programma aanpassen'); await kijk('schema zonder oefening');
  await terug('Bijna klaar'); await kijk('bijna klaar'); await tik('Geschiedenis'); await kop('Geschiedenis'); await kijk('lege geschiedenis'); await tik('Voortgang'); await kop('Voortgang'); await kijk('lege voortgang'); await tik('Schema'); await tik('Programma maken'); await naam('Een programma met lange naam x'); await kop('Week 1'); await kijk('lege week');
  await tik('Sessie toevoegen'); await kop('Kies een'); await kijk('alleen een lege sessie'); await terug('Week 1'); await terug('Een programma'); await kijk('leeg programma'); await terug('Programma aanpassen'); await tik(/Bovenlichaam/); await tik('Oefening toevoegen'); await t.p.fill('#naam', 'Eenbenige Roemeense deadlift met lange halter aan de kabelmachine'.slice(0, 60)); await tik('Bewaren'); await kop('Bovenlichaam'); await kijk('lange namen');
  await terug('Programma aanpassen'); await terug('Een programma'); await kijk('start met een leeg programma'); await tik('Schema'); await tik(/Een programma/); await tik(/^Week 1/); await tik('Sessie toevoegen'); await tik(/Bovenlichaam/); await kop('Week 1'); await terug('Een programma'); await kijk('programma'); await terug('Programma aanpassen'); await tik(/^Bovenlichaam/); await tik('Kopiëren'); await naam('Kopie'); await kop('Kopie'); await terug('Programma aanpassen'); await tik(/^Bovenlichaam/); await tik('Sessie verwijderen'); await t.p.getByText('kan nog niet weg').waitFor(); await kijk('nog gepland'); await dia('Vervangen door een andere sessie'); await kop('Kies een'); await kijk('overal vervangen');
  assert.deepEqual(fout, []);
});

test('E16, E20: sluiten met een wachtende update midden in een workout verliest niets', async () => {
  await offlineKlaar(); await t.p.reload(); await offlineKlaar();
  await tik(/Lat Pulldown/); await set(55, 11); await t.p.getByText('Set 2 van 2').waitFor(); const was = await opgeslagen();
  const f = path.join(t.map, 'docs/js/schermen/oefening.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('Nog geen notitie', 'Nieuwe versie'));
  execFileSync('node', [path.join(t.map, 'tools/versie.cjs')]);
  await t.p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); for (let i = 0; i < 50 && !r.waiting; i++) await new Promise((ok) => setTimeout(ok, 100)); if (!r.waiting) throw new Error('geen update'); });
  await t.p.close(); await nieuw(); await t.p.getByText('Set 2 van 2').waitFor(); assert.deepEqual(await opgeslagen(), was);
  await set(55, 10); await kop('Kies een oefening');
});
