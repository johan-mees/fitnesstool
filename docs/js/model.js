// Oefeningen, sessies en programma: hoe ze eruitzien en wat er mag (E26–E28). Geen schermen of opslag.
//   oefening   { id, naam, eenheid, perKant, notitie?, verwijderd? }
//   sessie     { id, naam, oefeningen: [{ id, sets, min, max, startgewicht, stap, rustSec, superset }], verwijderd? }
//   programma  { id, naam, weken: [{ id, plekken: [{ id, sessie, overgeslagen? }] }] }
// `superset` koppelt een oefening aan de volgende. `verwijderd` staat op wat uit de keuzelijst is maar nog resultaten heeft.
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
export const uitvoering = ({ id, naam, sets, min, max, stap, eenheid }, gedaan = []) => ({ id, naam, doel: { sets, min, max, stap, eenheid }, sets: gedaan });

/** Alle geplande sessies op volgorde: [{ plek, week, nr, sessie, overgeslagen }]. */
export const plekken = (programma) => (programma?.weken ?? []).flatMap((w, i) =>
  w.plekken.map((p, j) => ({ plek: p.id, week: i + 1, nr: j + 1, sessie: p.sessie, overgeslagen: !!p.overgeslagen })));
