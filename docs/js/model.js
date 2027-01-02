// Oefeningen, sessies en programma: hoe ze eruitzien en wat er mag (E26–E28). Geen schermen of opslag.
//   oefening   { id, naam, eenheid, perKant, notitie?, verwijderd? }
//   sessie     { id, naam, oefeningen: [{ id, sets, min, max, startgewicht, stap, rustSec, superset }], herschikt?, verwijderd? }
//   programma  { id, naam, weken: [{ id, plekken: [{ id, sessie, overgeslagen? }] }] }
// `superset` koppelt een oefening aan de volgende. `herschikt` is het tijdstip waarop de volgorde laatst wijzigde. `verwijderd` staat op wat uit de keuzelijst is maar nog resultaten heeft.
// Of een plek gedaan is, wordt niet bewaard: dat blijkt uit de workouts die ernaar verwijzen.
export const EENHEDEN = ['kg', 'kg/kant', 'kg/hand', 'kg/arm', 'kg/been', 'kg totaal', 'lichaamsgewicht'];
export const GRENZEN = { sets: [1, 10], reps: [1, 100], startgewicht: [0, 500], stap: [0, 50], rustSec: [0, 600] };
export const MAX = { oefeningNaam: 60, sessieNaam: 30, programmaNaam: 30, notitie: 300, oefeningen: 30, weken: 52, plekken: 14 };

/** Hoofdletters en spaties vooraan of achteraan tellen niet mee. */
export const zelfdeNaam = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const isGetal = (x, [a, b]) => typeof x === 'number' && x >= a && x <= b;
const isGeheel = (x, grens) => Number.isInteger(x) && isGetal(x, grens);
const fout = (veld, tekst, extra) => ({ veld, tekst, ...extra });

function naamFout(x, max, anderen = []) {
  if (typeof x.naam !== 'string' || !x.naam.trim()) return fout('naam', 'Vul een naam in');
  if (x.naam.trim().length > max) return fout('naam', `Gebruik hoogstens ${max} tekens`);
  if (!x.verwijderd && anderen.some((y) => y.id !== x.id && !y.verwijderd && zelfdeNaam(x.naam, y.naam))) return fout('naam', 'Die naam bestaat al');
  return null;
}

// Elke controle geeft null, of de eerste fout als { veld, tekst }.
export function oefeningFout(o, oefeningen = []) {
  return naamFout(o, MAX.oefeningNaam, oefeningen)
    ?? (EENHEDEN.includes(o.eenheid) ? null : fout('eenheid', 'Kies een eenheid'))
    ?? (typeof o.perKant === 'boolean' ? null : fout('perKant', 'Kies aan of uit'))
    ?? (o.notitie === undefined || (typeof o.notitie === 'string' && o.notitie.length <= MAX.notitie) ? null : fout('notitie', `Gebruik hoogstens ${MAX.notitie} tekens`));
}
export function sessieFout(s, sessies = [], oefeningen = []) {
  const f = naamFout(s, MAX.sessieNaam, sessies);
  if (f) return f;
  if (s.herschikt !== undefined && Number.isNaN(Date.parse(s.herschikt))) return fout('oefeningen', 'De volgorde klopt niet');
  if (!Array.isArray(s.oefeningen) || s.oefeningen.length > MAX.oefeningen) return fout('oefeningen', `Een sessie heeft hoogstens ${MAX.oefeningen} oefeningen`);
  for (const [i, x] of s.oefeningen.entries()) {
    const van = { oefening: x.id }, oef = oefeningen.find((y) => y.id === x.id);
    if (!oef || (oef.verwijderd && !s.verwijderd)) return fout('oefeningen', 'Deze oefening bestaat niet', van);
    if (s.oefeningen.findIndex((y) => y.id === x.id) !== i) return fout('oefeningen', 'Deze oefening staat al in de sessie', van);
    if (!isGeheel(x.sets, GRENZEN.sets)) return fout('sets', 'Vul 1 tot 10 sets in', van);
    if (!isGeheel(x.min, GRENZEN.reps)) return fout('min', 'Vul reps in van 1 tot 100', van);
    if (!isGeheel(x.max, GRENZEN.reps)) return fout('max', 'Vul reps in van 1 tot 100', van);
    if (x.min > x.max) return fout('min', '"Van" mag niet hoger zijn dan "tot"', van);
    if (x.startgewicht !== null && !isGetal(x.startgewicht, GRENZEN.startgewicht)) return fout('startgewicht', 'Vul een gewicht in van 0 tot 500 kg, of laat het leeg', van);
    if (!isGetal(x.stap, GRENZEN.stap)) return fout('stap', 'Vul een stap in van 0 tot 50 kg', van);
    if (!isGeheel(x.rustSec, GRENZEN.rustSec)) return fout('rustSec', 'Vul een rusttijd in van 0 tot 600 seconden', van);
    if (x.superset && (i === s.oefeningen.length - 1 || s.oefeningen[i - 1]?.superset)) return fout('superset', 'Een superset heeft twee oefeningen na elkaar', van);
  }
  return null;
}
/** `gedaan(plekId)` zegt of er een workout bij die plek hoort. */
export function programmaFout(p, sessies = [], gedaan = () => false) {
  const f = naamFout(p, MAX.programmaNaam);
  if (f) return f;
  if (!Array.isArray(p.weken) || p.weken.length > MAX.weken) return fout('weken', `Een programma heeft hoogstens ${MAX.weken} weken`);
  for (const [i, w] of p.weken.entries()) {
    const van = { week: i + 1 };
    if (!Array.isArray(w.plekken) || w.plekken.length > MAX.plekken) return fout('plekken', `Een week heeft hoogstens ${MAX.plekken} sessies`, van);
    for (const x of w.plekken) {
      const s = sessies.find((y) => y.id === x.sessie);
      if (!s || (!gedaan(x.id) && s.verwijderd)) return fout('plekken', 'Deze sessie bestaat niet', van);
      if (!gedaan(x.id) && !s.oefeningen.length) return fout('plekken', 'Deze sessie heeft nog geen oefeningen', van);
    }
  }
  return null;
}

/** Oordeel over de uitvoering van een oefening in een workout (E48). Ontbreekt het, dan is er niets ingevuld. */
export const UITVOERING = { goed: 'Goed', twijfel: 'Twijfel', niet: 'Niet goed' };
export const repsTekst = (x, perKant) => `${x.min === x.max ? x.max : `${x.min}–${x.max}`} ${perKant ? 'per kant' : 'reps'}`;

/** De oefeningen van een sessie met alles wat de schermen en rekenregels nodig hebben. `oefeningen` is een Map op id. */
export function oefeningenVoor(sessie, oefeningen) {
  return (sessie?.oefeningen ?? []).flatMap((x, i, l) => {
    const o = oefeningen.get(x.id);
    if (!o) return [];
    return [{
      ...x, naam: o.naam, eenheid: o.eenheid, perKant: o.perKant, sessie: sessie.id,
      reps: repsTekst(x, o.perKant), lichaamsgewicht: o.eenheid === 'lichaamsgewicht',
      // Beide helften van een superset krijgen dezelfde waarde.
      superset: x.superset ? x.id : l[i - 1]?.superset ? l[i - 1].id : null,
    }];
  });
}
/** Wat er van een oefening in de workout bewaard wordt. Latere wijzigingen veranderen dat niet (E34). */
export const uitvoering = ({ id, naam, sets, min, max, stap, eenheid, voor }, gedaan = []) => ({ id, naam, ...(voor && { voor }), doel: { sets, min, max, stap, eenheid }, sets: gedaan });
export const zetUitvoering = (x, k) => { if (k) x.uitvoering = k; else delete x.uitvoering; };
/** De verschillende gewichten van een oefening in een workout, van licht naar zwaar. Alleen bij meer dan één valt er te kiezen (E58). */
export const keuzeGewichten = (x) => { const l = [...new Set((x?.sets ?? []).map((s) => s.gewicht).filter((g) => typeof g === 'number'))].sort((a, b) => a - b); return l.length > 1 ? l : []; };
/** Zet of wist het gewicht voor de volgende keer. Een gewicht dat niet (meer) te kiezen valt, vervalt. */
export const zetVolgende = (x, g = x.volgende) => { if (keuzeGewichten(x).includes(g)) x.volgende = g; else delete x.volgende; };
/** Zet een afgeronde workout weer op bezig (E43). Wat gewisseld of toegevoegd was, wordt teruggevonden uit wat bewaard is. */
export function hervatWorkout(w, sessie) {
  const plan = new Set((sessie?.oefeningen ?? []).map((x) => x.id)), wissels = {}, extra = [];
  for (const x of w.oefeningen) {
    if (plan.has(x.id)) continue;
    if (x.voor && plan.has(x.voor)) wissels[x.voor] = x.id; else extra.push(x.id);
  }
  return { ...w, status: 'bezig', einde: null, actief: null, rust: null, oefeningen: w.oefeningen.filter((x) => x.sets.length), ...(Object.keys(wissels).length && { wissels }), ...(extra.length && { extra }) };
}
/**
 * De oefeningen van een lopende workout: `wissels` is { oude id: nieuwe id } en `extra` een lijst id's (E31).
 * Een andere oefening neemt sets, reps, rusttijd en superset over. Zonder `sessie` geldt voor het gewicht de laatste keer, zonder verhoging.
 */
export function metWissels(lijst, { wissels = {}, extra = [] }, oefeningen) {
  const maak = (rij, o, bij) => ({ ...rij, id: o.id, naam: o.naam, eenheid: o.eenheid, perKant: o.perKant, sessie: null, startgewicht: null, stap: nieuweRij(o).stap, reps: repsTekst(rij, o.perKant), lichaamsgewicht: o.eenheid === 'lichaamsgewicht', ...bij });
  return [
    ...lijst.map((x) => (wissels[x.id] ? maak(x, oefeningen.get(wissels[x.id]), { voor: x.id }) : x)),
    ...extra.map((id) => { const o = oefeningen.get(id); return maak({ ...nieuweRij(o), superset: null }, o, { extra: true }); }),
  ];
}

/** Alle geplande sessies op volgorde: [{ plek, week, nr, sessie, overgeslagen }]. */
export const plekken = (programma) => (programma?.weken ?? []).flatMap((w, i) =>
  w.plekken.map((p, j) => ({ plek: p.id, week: i + 1, nr: j + 1, sessie: p.sessie, overgeslagen: !!p.overgeslagen })));

// ---- Een sessie wijzigen. Elke functie geeft een nieuwe sessie en laat de oude ongemoeid. ----
const metLijst = (s, doe) => { const l = structuredClone(s.oefeningen); return { ...s, oefeningen: doe(l) ?? l }; };
const plaats = (l, id) => l.findIndex((x) => x.id === id);
const ontkoppel = (l, i) => { if (l[i]) l[i].superset = false; if (l[i - 1]) l[i - 1].superset = false; };

export const nieuweRij = (oef) => ({ id: oef.id, sets: 2, min: 8, max: 12, startgewicht: null, stap: oef.eenheid === 'lichaamsgewicht' ? 0 : 2.5, rustSec: 90, superset: false });
export const voegOefeningToe = (s, oef) => metLijst(s, (l) => { l.push(nieuweRij(oef)); });
export const haalOefeningWeg = (s, id) => metLijst(s, (l) => { const i = plaats(l, id); ontkoppel(l, i); l.splice(i, 1); });
/** Eén plaats omhoog (-1) of omlaag (+1). De eigen koppeling vervalt; over een ander koppel springt ze in één keer. */
export const verplaats = (s, id, richting, nu) => ({ ...metLijst(s, (l) => {
  const i = plaats(l, id);
  ontkoppel(l, i);
  const [x] = l.splice(i, 1);
  let j = i + richting;
  if (l[j - 1]?.superset) j += richting;
  l.splice(Math.max(0, Math.min(l.length, j)), 0, x);
}), herschikt: nu });
/** Koppelen kan alleen met de volgende oefening, en als geen van beide al gekoppeld is. */
export function kanKoppelen(s, id) {
  const l = s.oefeningen, i = plaats(l, id);
  return i < l.length - 1 && !l[i].superset && !l[i - 1]?.superset && !l[i + 1].superset;
}
export const koppel = (s, id) => metLijst(s, (l) => { l[plaats(l, id)].superset = true; });
export const maakLos = (s, id) => metLijst(s, (l) => { ontkoppel(l, plaats(l, id)); });

/** [4, 5, 6, 8] wordt "week 4 tot 6 en 8". */
export function wekenTekst(weken) {
  const reeksen = [];
  for (const w of [...new Set(weken)].sort((a, b) => a - b)) { const r = reeksen.at(-1); if (r && w === r[1] + 1) r[1] = w; else reeksen.push([w, w]); }
  const l = reeksen.flatMap(([a, b]) => (b === a ? [`${a}`] : b === a + 1 ? [`${a}`, `${b}`] : [`${a} tot ${b}`]));
  return `week ${l.length > 1 ? `${l.slice(0, -1).join(', ')} en ${l.at(-1)}` : l[0]}`;
}

// ---- Een programma wijzigen. Ook hier blijft het oude programma ongemoeid. ----
const nieuwId = () => crypto.randomUUID();
const metWeken = (p, doe) => { const l = structuredClone(p.weken); return { ...p, weken: doe(l) ?? l }; };
const schuif = (l, i, richting) => { const j = i + richting; if (i >= 0 && l[j]) [l[i], l[j]] = [l[j], l[i]]; };
const nieuweWeek = (sessies = []) => ({ id: nieuwId(), plekken: sessies.map((sessie) => ({ id: nieuwId(), sessie })) });

export const nieuwProgramma = (naam) => ({ id: nieuwId(), naam, weken: [nieuweWeek()] });
export const voegWeekToe = (p) => metWeken(p, (l) => { l.push(nieuweWeek()); });
/** Zet `keer` kopieën achteraan. Alles in een kopie staat open; `magMee(sessieId)` laat verwijderde of lege sessies weg. */
export const kopieerWeek = (p, id, keer, magMee = () => true) => metWeken(p, (l) => {
  const sessies = l[plaats(l, id)].plekken.map((x) => x.sessie).filter(magMee);
  for (let i = 0; i < keer; i++) l.push(nieuweWeek(sessies));
});
export const haalWeekWeg = (p, id) => metWeken(p, (l) => l.filter((w) => w.id !== id));
export const verplaatsWeek = (p, id, richting) => metWeken(p, (l) => schuif(l, plaats(l, id), richting));
export const voegPlekToe = (p, weekId, sessie) => metWeken(p, (l) => { l[plaats(l, weekId)].plekken.push({ id: nieuwId(), sessie }); });
export const verplaatsPlek = (p, id, richting) => metWeken(p, (l) => { for (const w of l) schuif(w.plekken, plaats(w.plekken, id), richting); });
export const haalPlekkenWeg = (p, ids) => metWeken(p, (l) => { for (const w of l) w.plekken = w.plekken.filter((x) => !ids.includes(x.id)); });
export const vervangSessie = (p, ids, sessie) => metWeken(p, (l) => { for (const w of l) for (const x of w.plekken) if (ids.includes(x.id)) x.sessie = sessie; });
/** Een nieuwe ronde: alles staat weer open. Workouts horen bij de vorige ronde (E33). */
export const nieuweRonde = (p, magMee = () => true) => metWeken(p, (l) => l.map((w) => nieuweWeek(w.plekken.map((x) => x.sessie).filter(magMee))));
export const zetOvergeslagen = (p, id, aan) => metWeken(p, (l) => { for (const w of l) for (const x of w.plekken) if (x.id === id) { if (aan) x.overgeslagen = true; else delete x.overgeslagen; } });
