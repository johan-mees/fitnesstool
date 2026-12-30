// Rusttimer (E8, E9). Bewaart het eindtijdstip, zodat de tijd klopt na het wisselen van app.
import { h } from './ui.js';
import { kanTrillen } from './toestel.js';

const OUD = 10 * 60000; // een rust die al lang voorbij is, wordt niet meer getoond
export const nieuweRust = (sec) => ({ einde: Date.now() + sec * 1000, duur: sec });
export function verschuifRust({ einde, duur }, sec) {
  const nu = Date.now(), nieuw = Math.max(nu, Math.max(nu, einde) + sec * 1000);
  if (nieuw === nu) stil = nieuw; // zelf ingekort tot nul: niet trillen
  return { einde: nieuw, duur: Math.max(duur, Math.ceil((nieuw - nu) / 1000)) };
}

export function rustBlok(app, groot) {
  const r = app.workout?.rust;
  if (!r || Date.now() - r.einde > OUD) return null;
  const knop = (tekst, doe) => h('button', { type: 'button', onclick: doe }, tekst);
  const blok = h(groot ? 'section.rust.groot' : 'section.rust', { 'aria-label': 'Rust' },
    h('div.stand', {}, h('span.titel', { role: 'status' }), h('span.tijd')),
    h('div.balk', {}, h('i')),
    h('div.knoppen', {}, knop('−15 s', () => app.verschuifRust(-15)), knop('+15 s', () => app.verschuifRust(15)), knop('Overslaan', app.slaRustOver)));
  werkBij(blok, r);
  return blok;
}
function werkBij(blok, { einde, duur }) {
  const sec = Math.max(0, Math.ceil((einde - Date.now()) / 1000)), titel = blok.querySelector('.titel');
  const tekst = sec ? 'Rust' : 'Rust voorbij';
  if (titel.textContent !== tekst) titel.textContent = tekst;
  blok.querySelector('.tijd').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  blok.querySelector('.balk i').style.width = `${Math.min(100, sec / duur * 100)}%`;
  blok.classList.toggle('voorbij', !sec);
  blok.querySelector('.knoppen button:last-child').textContent = sec ? 'Overslaan' : 'Sluiten';
}

let stil = 0; // eindtijdstip waarvoor al gewaarschuwd is
/** `voorbij` waarschuwt op toestellen die niet kunnen trillen. */
export function startTimer(rust, voorbij) {
  const tik = () => {
    const r = rust(), blok = document.querySelector('.rust');
    if (!r) return;
    if (blok) werkBij(blok, r);
    const over = Date.now() - r.einde;
    if (over < 0 || stil === r.einde) return;
    stil = r.einde;
    // Kom je te laat terug, dan geen alarm meer.
    if (over >= 1500 || document.visibilityState !== 'visible') return;
    if (kanTrillen()) navigator.vibrate([400, 150, 400, 150, 400]); else voorbij();
  };
  setInterval(tik, 200);
  document.addEventListener('visibilitychange', tik);
}

// ---- Scherm aan houden tijdens een workout ----
let wil = false, slot = null, vraagt = false;
export async function houdWakker(aan = wil) {
  wil = aan;
  if (!wil) { const s = slot; slot = null; return s?.release().catch(() => {}); }
  if (slot || vraagt || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  vraagt = true;
  try {
    const s = await navigator.wakeLock.request('screen');
    s.addEventListener('release', () => { if (slot === s) slot = null; });
    slot = s;
    if (!wil) houdWakker(false);
  } catch { /* bijvoorbeeld bij een bijna lege batterij: dan gaat het scherm gewoon uit */ }
  finally { vraagt = false; }
}
document.addEventListener('visibilitychange', () => { houdWakker(); });
