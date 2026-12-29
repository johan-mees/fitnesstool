// Hulpjes voor de schermen. Tekst komt altijd als tekst in de pagina, nooit als HTML.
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
// In het schema staat "kg totaal*"; de ster heeft daar geen uitleg en wordt niet getoond.
export const eenheid = (oef) => oef.eenheid.replace('*', '');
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
export const meldFout = (e) => vraag('Er ging iets mis', `${e?.message ?? e}. Probeer het opnieuw.`, 'Sluiten', null);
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
export const sessieTekst = (s) => `Week ${s.week}, ${s.sessie === 4 ? 'extra sessie' : 'sessie ' + s.sessie}`;
export const aantal = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;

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

export const menu = (app, nu) => h('nav', { 'aria-label': 'Menu' }, [['vandaag', 'Vandaag'], ['geschiedenis', 'Geschiedenis'], ['voortgang', 'Voortgang'], ['instellingen', 'Instellingen']].map(([s, t]) =>
  h('button', { type: 'button', 'aria-current': s === nu && 'page', onclick: () => { if (s !== nu) (s === 'vandaag' ? app.terug() : app.toon(s)); } }, t)));
