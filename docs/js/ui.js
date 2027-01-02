// Hulpjes voor de schermen. Tekst komt altijd als tekst in de pagina, nooit als HTML.
import { UITVOERING } from './model.js';

export function h(tag, eig = {}, ...kinderen) {
  const [naam, ...klassen] = tag.split('.');
  const e = document.createElement(naam);
  if (klassen.length) e.className = klassen.join(' ');
  for (const [k, w] of Object.entries(eig)) {
    if (w === null || w === undefined || w === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), w);
    else if (k === 'value') e.value = w;
    else if (k === 'breedte') e.style.width = w;
    else e.setAttribute(k, w === true ? '' : w);
  }
  e.append(...kinderen.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

export const getal = (n) => String(n).replace('.', ',');
/** "6,8" of "6.8" naar 6.8; NaN bij ongeldige invoer. */
export const leesGetal = (t) => (/^\s*\d+([.,]\d+)?\s*$/.test(t) ? Number(t.trim().replace(',', '.')) : NaN);
export const setTekst = (s) => (s.gewicht === null ? `${s.reps} reps` : `${getal(s.gewicht)} kg × ${s.reps}`);
export function setsTekst(sets) {
  const g = new Set(sets.map((s) => s.gewicht));
  if (g.size > 1) return sets.map(setTekst).join(', ');
  const reps = sets.map((s) => s.reps).join(', ');
  return sets[0].gewicht === null ? `${reps} reps` : `${getal(sets[0].gewicht)} kg × ${reps}`;
}

function dialoog(inhoud, klaar) {
  return new Promise((ok) => {
    const d = h('dialog');
    const sluit = (w) => { d.uitkomst = w; d.close(); };
    d.append(...inhoud(sluit));
    d.addEventListener('close', () => { d.remove(); ok(klaar(d.uitkomst)); });
    document.body.append(d);
    d.showModal();
  });
}
export const vraag = (titel, tekst, ja, nee = 'Terug') => dialoog((sluit) => [
  h('h2', {}, titel), h('p', {}, tekst),
  h('button.knop.hoofd', { type: 'button', onclick: () => sluit(true) }, ja),
  nee && h('button.knop', { type: 'button', onclick: () => sluit(false) }, nee),
].filter(Boolean), (w) => w === true);
/** Een keuze uit meer dan twee mogelijkheden: `opties` is [[tekst, waarde, hoofdknop?], …]. Geeft null bij sluiten. */
export const kiesUit = (titel, tekst, opties) => dialoog((sluit) => [h('h2', {}, titel), h('p', {}, tekst),
  ...opties.map(([t, w, hoofd]) => h(hoofd ? 'button.knop.hoofd' : 'button.knop', { type: 'button', onclick: () => sluit(w) }, t))], (w) => w ?? null);
/** Vraagt een naam. `controle` geeft een fouttekst of null. */
export const vraagNaam = (titel, waarde, max, controle) => dialoog((sluit) => {
  const fout = h('p.fout', { role: 'alert', hidden: true });
  const veld = h('input', { type: 'text', 'aria-label': 'Naam', maxlength: max, autocomplete: 'off', value: waarde, onkeydown: (e) => { if (e.key === 'Enter') bewaar(); } });
  const bewaar = () => {
    const f = controle(veld.value.trim());
    if (!f) return sluit(veld.value.trim());
    fout.textContent = f; fout.hidden = false; veld.focus();
  };
  return [h('h2', {}, titel), h('div.veld', {}, veld), fout,
    h('button.knop.hoofd', { type: 'button', onclick: bewaar }, 'Bewaren'), h('button.knop', { type: 'button', onclick: () => sluit(null) }, 'Terug')];
}, (w) => w ?? null);
export const isVol = (e) => e?.name === 'QuotaExceededError';
/** Zegt wat er niet bewaard is als de telefoon vol is (E56). */
export const meldFout = (e, gevolg = 'Er is niets gewijzigd.', daarna = 'probeer het opnieuw') => isVol(e)
  ? vraag('Je telefoon is vol', `${gevolg} Maak plaats vrij, bijvoorbeeld door foto\u2019s of video\u2019s te wissen, en ${daarna}.`, 'Sluiten', null)
  : vraag('Er ging iets mis', `${e?.message ?? e}. Probeer het opnieuw.`, 'Sluiten', null);
/** Geeft de nieuwe tekst, of null als er niets gewijzigd moet worden. */
export const vraagTekst = (titel, waarde) => dialoog((sluit) => {
  const t = h('textarea', { 'aria-label': titel, maxlength: 200, value: waarde });
  return [h('h2', {}, titel), t,
    h('button.knop.hoofd', { type: 'button', onclick: () => sluit(t.value.trim()) }, 'Bewaren'),
    h('button.knop', { type: 'button', onclick: () => sluit(null) }, 'Terug')];
}, (w) => w ?? null);

/** Zet oefeningen in groepen, zodat een superset samen getoond wordt (E3). */
export function oefeningLijst(oefeningen, rij) {
  const uit = h('ul.lijst');
  let groep = null;
  for (const x of oefeningen) {
    const li = h('li', {}, rij(x));
    if (!x.superset) { groep = null; uit.append(li); continue; }
    if (groep?.naam !== x.superset) {
      groep = { naam: x.superset, ul: h('ul.lijst') };
      uit.append(h('li.superset', {}, h('p', {}, 'Superset: meteen na elkaar'), groep.ul));
    }
    groep.ul.append(li);
  }
  return uit;
}

/** Tijdstip met de eigen tijdzone, bijvoorbeeld 2026-12-29T18:02:00+01:00. */
export function isoLokaal(d) {
  const z = -d.getTimezoneOffset(), p = (n) => String(Math.trunc(Math.abs(n))).padStart(2, '0');
  return new Date(d.getTime() + z * 60000).toISOString().slice(0, 19) + (z < 0 ? '-' : '+') + p(z / 60) + ':' + p(z % 60);
}
export const datumTekst = (iso, jaar = new Date(iso).getFullYear() !== new Date().getFullYear()) =>
  new Date(iso).toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'long', ...(jaar && { year: 'numeric' }) });
export const sessieTekst = (s) => (s.week ? `Week ${s.week}, sessie ${s.nr}` : 'Losse sessie');
export const aantal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;

/** Drie knoppen voor de uitvoering (E48). Nog eens op dezelfde tikken haalt de keuze weg: dan krijgt `kies` null. */
export const oordeel = (naam, waarde, kies) => h('div.oordeel', { role: 'group', 'aria-label': `Uitvoering van ${naam}` }, Object.entries(UITVOERING).map(([k, t]) =>
  h(`button.${k}`, { type: 'button', 'aria-pressed': String(k === waarde), onclick: () => kies(k === waarde ? null : k) }, t)));
/** Knoppen met de gewichten om de volgende keer mee te beginnen (E58), of niets als er niets te kiezen valt. */
export const gewichtKeuze = (naam, gewichten, waarde, anders, eenheid, kies) => [
  h('div.kiesgewicht', { role: 'group', 'aria-label': `Gewicht voor de volgende keer van ${naam}` }, gewichten.map((g) =>
    h('button', { type: 'button', 'data-kg': String(g), 'aria-pressed': String(g === waarde), onclick: () => kies(g === waarde ? null : g) }, `${getal(g)} ${eenheid}`))),
  waarde === null && h('p.stil.anders', {}, `Kies je niets, dan wordt het ${getal(anders)} ${eenheid}.`),
];
/** ", twijfel" of niets. */
export const vormTekst = (x) => (x ? `, ${UITVOERING[x].toLowerCase()}` : '');

/** Een getal met grote knoppen; lees() geeft NaN bij ongeldige invoer. */
export function stapper({ id, label, waarde, stap, min, max, eenheid: na, geheel }) {
  const veld = h('input', { id, type: 'text', inputmode: geheel ? 'numeric' : 'decimal', autocomplete: 'off', placeholder: '–', value: waarde === null ? '' : getal(waarde), onfocus: (e) => e.target.select() });
  const lees = () => {
    const n = leesGetal(veld.value);
    return n >= min && n <= max && (!geheel || Number.isInteger(n)) ? n : NaN;
  };
  const wijzig = (d) => { const n = leesGetal(veld.value); veld.value = getal(Math.min(max, Math.max(min, Math.round(((n || 0) + d) * 100) / 100))); };
  const knop = (d, t, naam) => h('button', { type: 'button', 'aria-label': `${label} ${naam}`, onclick: () => wijzig(d) }, t);
  return { veld, lees, deel: h('div.stapper', {}, h('label', { for: id }, label),
    h('div', {}, knop(-stap, '−', 'verlagen'), h('div', {}, veld, h('span.stil', {}, na)), knop(stap, '+', 'verhogen'))) };
}
