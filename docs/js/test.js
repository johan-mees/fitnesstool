// Fase 0: testscherm om de mogelijkheden van de telefoon te controleren.
const $ = (id) => document.getElementById(id);
const meld = (id, tekst, soort = 'stil') => { $(id).textContent = tekst; $(id).className = soort; };

// ---- Offline gebruik en updates ----
async function startOffline() {
  if (!('serviceWorker' in navigator)) return meld('offline', 'Deze browser ondersteunt geen offline gebruik', 'fout');
  const hadVersie = !!navigator.serviceWorker.controller;
  let herladen = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadVersie && !herladen) { herladen = true; location.reload(); }
  });
  try {
    const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    // In deze testversie is er nooit een workout bezig, dus een update mag meteen.
    const activeer = (w) => w?.postMessage('activeer');
    if (hadVersie) activeer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nieuw = reg.installing;
      nieuw?.addEventListener('statechange', () => { if (nieuw.state === 'installed' && hadVersie) activeer(nieuw); });
    });
    await navigator.serviceWorker.ready;
    meld('offline', 'Klaar voor offline gebruik', 'goed');
    const namen = (await caches.keys()).filter((n) => n.startsWith('fitnesstool-app-'));
    $('versie').textContent = 'Versie ' + namen.map((n) => n.replace('fitnesstool-app-', '')).join(', ');
  } catch (e) {
    meld('offline', 'Offline gebruik lukt niet: ' + e.message, 'fout');
  }
}

// ---- Installeren ----
const alsApp = matchMedia('(display-mode: standalone)');
const toonModus = () => { $('geinstalleerd').textContent = alsApp.matches ? 'Geopend als app' : 'Geopend in de browser'; };
alsApp.addEventListener('change', toonModus);
toonModus();
let installatie = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installatie = e; $('installeer').hidden = false; });
addEventListener('appinstalled', () => { $('installeer').hidden = true; });
$('installeer').onclick = async () => { $('installeer').hidden = true; await installatie?.prompt(); installatie = null; };

// ---- Timer: bewaart het eindtijdstip, zodat de tijd blijft kloppen ----
const DUUR = 20;
let einde = 0;
const klok = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function tik() {
  if (!einde) return;
  const rest = einde - Date.now();
  if (rest > 0) { $('tijd').textContent = klok(Math.ceil(rest / 1000)); return; }
  const opTijd = rest > -1500 && document.visibilityState === 'visible';
  einde = 0;
  $('tijd').textContent = klok(0);
  $('start').textContent = 'Start opnieuw';
  if (opTijd) navigator.vibrate?.([300, 150, 300]);
  meld('timerstatus', opTijd ? 'Rust voorbij' : `Rust voorbij, ${Math.round(-rest / 1000)} s geleden`, 'goed');
}
$('start').onclick = () => {
  einde = Date.now() + DUUR * 1000;
  $('start').textContent = 'Begin opnieuw bij 20';
  meld('timerstatus', 'De timer loopt');
  tik();
};
setInterval(tik, 200);

// ---- Trillen ----
$('tril').onclick = () => {
  const ok = navigator.vibrate?.([300, 150, 300]);
  meld('trilstatus', ok ? 'Trilopdracht gegeven. Voelde je iets?' : 'Trillen wordt hier niet ondersteund', ok ? 'stil' : 'fout');
};

// ---- Scherm aan houden ----
let wilWakker = false, slot = null;
async function houdWakker() {
  if (!wilWakker || slot || document.visibilityState !== 'visible') return;
  try {
    const nieuw = await navigator.wakeLock.request('screen');
    if (!wilWakker) return void nieuw.release();
    slot = nieuw;
    slot.addEventListener('release', () => { slot = null; });
    meld('wakkerstatus', 'Het scherm blijft aan', 'goed');
  } catch (e) {
    wilWakker = false; toonWakker();
    meld('wakkerstatus', 'Dit lukt niet op deze telefoon: ' + e.message, 'fout');
  }
}
const toonWakker = () => { $('wakker').setAttribute('aria-pressed', wilWakker); $('wakker').textContent = wilWakker ? 'Zet uit' : 'Zet aan'; };
$('wakker').onclick = async () => {
  wilWakker = !wilWakker; toonWakker();
  if (wilWakker) return houdWakker();
  await slot?.release();
  meld('wakkerstatus', 'Het scherm gaat weer vanzelf uit');
};
document.addEventListener('visibilitychange', () => { tik(); houdWakker(); });

// ---- Tekst bewaren in een aparte testdatabase ----
const db = new Promise((ok, nok) => {
  const v = indexedDB.open('fitnesstool-test', 1);
  v.onupgradeneeded = () => v.result.createObjectStore('test');
  v.onsuccess = () => ok(v.result);
  v.onerror = () => nok(v.error);
});
async function bewaar(sleutel, waarde) {
  const t = (await db).transaction('test', 'readwrite');
  t.objectStore('test').put(waarde, sleutel);
  return new Promise((ok, nok) => { t.oncomplete = ok; t.onerror = t.onabort = () => nok(t.error); });
}
async function lees(sleutel) {
  const v = (await db).transaction('test').objectStore('test').get(sleutel);
  return new Promise((ok, nok) => { v.onsuccess = () => ok(v.result); v.onerror = () => nok(v.error); });
}
$('bewaar').onclick = async () => {
  try {
    await bewaar('tekst', { tekst: $('tekst').value, tijd: Date.now() });
    const vast = await navigator.storage?.persist?.();
    meld('bewaarstatus', 'Bewaard. ' + (vast ? 'Android ruimt dit niet vanzelf op.' : 'Android geeft nog geen garantie tegen opruimen.'), 'goed');
  } catch (e) { meld('bewaarstatus', 'Bewaren lukt niet: ' + e.message, 'fout'); }
};
lees('tekst').then((r) => {
  if (!r) return;
  $('tekst').value = r.tekst;
  meld('bewaarstatus', 'Teruggevonden, bewaard op ' + new Date(r.tijd).toLocaleString('nl-BE'), 'goed');
}).catch((e) => meld('bewaarstatus', 'Lezen lukt niet: ' + e.message, 'fout'));

// ---- Bestand delen, downloaden en openen ----
// Als .txt, omdat niet elke Android-browser het delen van .json toelaat.
const maakBestand = () => new File(
  [JSON.stringify({ app: 'fitnesstool', soort: 'test', gemaakt: new Date().toISOString() }, null, 2)],
  'fitnesstool-test.txt', { type: 'text/plain' });
$('deel').onclick = async () => {
  const files = [maakBestand()];
  if (!navigator.canShare?.({ files })) return meld('bestandstatus', 'Delen wordt hier niet ondersteund. Gebruik Downloaden.', 'fout');
  try { await navigator.share({ files }); meld('bestandstatus', 'Bestand gedeeld', 'goed'); }
  catch (e) { meld('bestandstatus', e.name === 'AbortError' ? 'Delen geannuleerd' : 'Delen lukt niet: ' + e.message, e.name === 'AbortError' ? 'stil' : 'fout'); }
};
$('download').onclick = () => {
  const f = maakBestand(), a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  meld('bestandstatus', 'Download gestart');
};
$('bestand').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d?.app !== 'fitnesstool' || d.soort !== 'test') throw 0;
    meld('bestandstatus', 'Bestand herkend, gemaakt op ' + new Date(d.gemaakt).toLocaleString('nl-BE'), 'goed');
  } catch { meld('bestandstatus', 'Dit is geen testbestand van deze app', 'fout'); }
};

startOffline();
