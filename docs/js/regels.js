// Rekenregels: alleen berekenen, geen schermen of opslag.
import { plekken, keuzeGewichten } from './model.js';

const tijd = (w) => Date.parse(w.start);
const rond = (n) => Math.round(n * 100) / 100;
const klaar = (workouts) => workouts.filter((w) => w.status === 'klaar').sort((a, b) => tijd(a) - tijd(b));
const gewichten = (oef) => (oef?.sets ?? []).map((s) => s.gewicht).filter((g) => typeof g === 'number');
const hoogste = (oef) => { const g = gewichten(oef); return g.length ? Math.max(...g) : null; };

/** Alle plekken van het programma met hun status, en de tellers (E13, E29). Een herhaalde sessie telt één keer. */
export function programmaVoortgang(programma, workouts) {
  const klaarPlek = new Set(klaar(workouts).map((w) => w.plek));
  const l = plekken(programma).map((p) => ({ ...p, gedaan: klaarPlek.has(p.plek), overgeslagen: p.overgeslagen && !klaarPlek.has(p.plek) }));
  return { plekken: l, totaal: l.length, gedaan: l.filter((p) => p.gedaan).length, overgeslagen: l.filter((p) => p.overgeslagen).length };
}
/** Eerste open plek, of null als het programma leeg of afgelopen is (E29). */
export const volgendePlek = (programma, workouts) => programmaVoortgang(programma, workouts).plekken.find((p) => !p.gedaan && !p.overgeslagen) ?? null;

/**
 * Gewichtsvoorstel (E32). `oef` komt uit oefeningenVoor(). Het eerste wat van toepassing is:
 * 1. het gewicht dat toen in dezelfde sessie gekozen is, zonder stap (`gekozen`, E59); anders de vorige keer daar, plus de stap als het doel van toen gehaald is; 2. het startgewicht;
 * 3. de laatste keer in een andere sessie, zonder verhoging (`elders`); 4. niets.
 * Met `voor` (tijdstip) tellen alleen workouts van vóór dat moment.
 * Met `opVorm` gaat het gewicht niet omhoog na twijfel of een slechte uitvoering; `remt` geeft dan dat oordeel (E49).
 */
export function voorstel(workouts, oef, voor = Infinity, opVorm = false) {
  const grens = typeof voor === 'string' ? Date.parse(voor) : voor;
  const eerder = klaar(workouts).reverse().filter((w) => tijd(w) < grens)
    .map((w) => ({ w, x: w.oefeningen.find((y) => y.id === oef.id && y.sets.length) })).filter((e) => e.x);
  const hier = eerder.find((e) => e.w.sessie === oef.sessie), elders = eerder.find((e) => e.w.sessie !== oef.sessie);
  const uit = (gewicht, e, verhoogd = false, remt = null, gekozen = false) => ({ gewicht, verhoogd, remt, gekozen, vorige: e ? { start: e.w.start, sets: e.x.sets, uitvoering: e.x.uitvoering ?? null } : null, elders: e && e !== hier ? { sessie: e.w.sessie, naam: e.w.naam } : null });
  if (oef.lichaamsgewicht) return uit(null, hier ?? elders);
  const g = gewichten(hier?.x);
  if (keuzeGewichten(hier?.x).includes(hier?.x.volgende)) return uit(hier.x.volgende, hier, false, null, true);
  if (g.length) {
    const { doel, sets } = hier.x;
    const gehaald = oef.stap > 0 && sets.length >= doel.sets && sets.every((s) => s.reps >= doel.max);
    const remt = gehaald && opVorm && ['twijfel', 'niet'].includes(hier.x.uitvoering) ? hier.x.uitvoering : null, verhoogd = gehaald && !remt;
    return uit(rond(Math.min(...g) + (verhoogd ? oef.stap : 0)), hier, verhoogd, remt);
  }
  if (oef.startgewicht !== null) return uit(oef.startgewicht, hier);
  const e = gewichten(elders?.x);
  return e.length ? uit(Math.min(...e), elders) : uit(null, hier);
}

/** Het gewicht voor de volgende keer als er niets gekozen wordt (E58). `x` is de oefening in `workout`. */
export const zonderKeuze = (workout, x, oef, opVorm) => voorstel([{ ...workout, status: 'klaar', oefeningen: [{ ...x, volgende: undefined }] }], oef, Infinity, opVorm).gewicht;

/** Oefeningen in de volgorde van de vorige keer, tenzij de sessie daarna herschikt is; supersets blijven bij elkaar (E3, D9). */
export function inVolgorde(workouts, oefeningen, herschikt) {
  const vorige = klaar(workouts).filter((w) => w.sessie === oefeningen[0]?.sessie && !(herschikt && tijd(w) < Date.parse(herschikt))).pop();
  const plaats = (x) => { const i = vorige ? vorige.oefeningen.findIndex((y) => (y.id === x.id || y.voor === x.id) && y.sets.length) : -1; return i < 0 ? Infinity : i; };
  const groepen = [];
  for (const x of oefeningen) {
    const g = x.superset && groepen.find((y) => y[0].superset === x.superset);
    if (g) g.push(x); else groepen.push([x]);
  }
  const eerste = (g) => Math.min(...g.map(plaats));
  return groepen.map((g, i) => ({ g, i, p: eerste(g) }))
    .sort((a, b) => (a.p === b.p ? a.i - b.i : a.p - b.p)).flatMap((x) => x.g);
}

/** Afgeronde workouts, oudste eerst. */
export const inVolgordeVanTijd = (workouts) => klaar(workouts);

/** Per workout het zwaarste gewicht van één oefening, over alle sessies (E14). Bij lichaamsgewicht: de meeste reps. */
export function oefeningVoortgang(workouts, id, opReps = false) {
  const punten = klaar(workouts).flatMap((w) => {
    const oef = w.oefeningen.find((x) => x.id === id), sets = oef?.sets ?? [];
    const waarde = !opReps ? hoogste(oef) : sets.length ? Math.max(...sets.map((s) => s.reps)) : null;
    return waarde === null ? [] : [{ start: w.start, week: w.week, sessie: w.sessie, naam: w.naam, uitvoering: oef.uitvoering ?? null, sets, waarde, schatting: opReps ? null : Math.max(...sets.map(schat).filter((x) => x !== null)) }];
  });
  if (!punten.length) return { punten, hoogste: null, verschil: null };
  const top = Math.max(...punten.map((p) => p.waarde));
  return { punten, hoogste: top, verschil: rond(top - punten[0].waarde) };
}

/** Geschatte 1RM van een set volgens Epley (E44), of null zonder gewicht. Pas bij het tonen afronden: anders verdwijnt vooruitgang bij lichte gewichten. */
export const schat = ({ gewicht, reps }) => (typeof gewicht !== 'number' ? null : reps <= 1 ? gewicht : rond(gewicht * (1 + reps / 30)));
export const halveKilo = (n) => Math.round(n * 2) / 2;
/** Gaat een oefening vooruit (E45)? Vanaf 4 keer: was een van de laatste 3 keer beter dan alles daarvoor? */
export function oefeningStand(workouts, id, opReps = false) {
  const { punten } = oefeningVoortgang(workouts, id, opReps), w = punten.map((p) => (opReps ? p.waarde : p.schatting)), keer = w.length;
  if (!keer) return { keer, groep: 'niet' };
  const groep = keer < 4 ? 'vroeg' : Math.max(...w.slice(-3)) > Math.max(...w.slice(0, -3)) ? 'vooruit' : 'stil';
  return { keer, groep, van: punten[0].waarde, naar: punten.at(-1).waarde, eerste: w[0], beste: Math.max(...w) };
}
/** Records van een oefening (E46). Bij gelijke waarden telt de eerste keer; bij het gewicht gaan eerst de meeste reps voor. */
export function records(workouts, id, opReps = false) {
  const alle = oefeningVoortgang(workouts, id, opReps).punten.flatMap((p) => p.sets.filter((s) => opReps || typeof s.gewicht === 'number').map((set) => ({ set, start: p.start, waarde: schat(set) })));
  const beste = (beter) => alle.reduce((a, b) => (a && !beter(b, a) ? a : b), null);
  return {
    gewicht: opReps ? null : beste((b, a) => b.set.gewicht > a.set.gewicht || (b.set.gewicht === a.set.gewicht && b.set.reps > a.set.reps)),
    schatting: opReps ? null : beste((b, a) => b.waarde > a.waarde), reps: beste((b, a) => b.set.reps > a.set.reps),
  };
}

/** Is elke geplande sessie gedaan of overgeslagen? Een programma zonder sessies is niet afgelopen maar leeg (E33). */
/** Hoeveel trainingen nog in geen back-up staan, als de laatste ouder is dan 14 dagen (E57). Anders 0. */
export function zonderBackup(workouts, laatste, nu) {
  const l = klaar(workouts), nieuw = laatste ? l.filter((w) => tijd(w) > Date.parse(laatste)) : l;
  return nieuw.length && nu - (laatste ? Date.parse(laatste) : tijd(l[0])) > 14 * 86400000 ? nieuw.length : 0;
}

export const isAfgelopen = ({ totaal, gedaan, overgeslagen }) => totaal > 0 && gedaan + overgeslagen === totaal;
/** Per oefening het zwaarste gewicht van de eerste en van de laatste keer in deze ronde. */
export function rondeOverzicht(programma, workouts) {
  const ids = new Set(plekken(programma).map((p) => p.plek)), ronde = klaar(workouts).filter((w) => ids.has(w.plek));
  const oefs = new Map(ronde.flatMap((w) => w.oefeningen.filter((x) => x.sets.length).map((x) => [x.id, x])));
  return [...oefs.values()].map((x) => {
    const { punten } = oefeningVoortgang(ronde, x.id, x.doel.eenheid === 'lichaamsgewicht');
    return punten.length ? { id: x.id, naam: x.naam, van: punten[0].waarde, naar: punten.at(-1).waarde } : null;
  }).filter(Boolean);
}

/** Samenvatting na een workout (E15). `oefeningen` zijn die van dezelfde sessie. */
export function samenvatting(workout, workouts, oefeningen, opVorm = false) {
  const eerder = klaar(workouts).filter((w) => w.id !== workout.id && tijd(w) < tijd(workout));
  const gedaan = workout.oefeningen.filter((x) => x.sets.length);
  const zwaarder = [], records = [], vorm = [], gekozen = [];
  for (const x of gedaan) {
    const oef = oefeningen.find((y) => y.id === x.id);
    const v = oef && voorstel([{ ...workout, status: 'klaar' }], oef, Infinity, opVorm);
    if (opVorm && x.uitvoering) vorm.push({ id: x.id, naam: x.naam, uitvoering: x.uitvoering, blijft: v?.remt ? v.gewicht : null });
    if (v?.gekozen) gekozen.push({ id: x.id, naam: x.naam, gewicht: v.gewicht });
    if (v?.verhoogd) zwaarder.push({ id: x.id, naam: x.naam, van: Math.min(...gewichten(x)), naar: v.gewicht });
    const nu = hoogste(x), was = oefeningVoortgang(eerder, x.id).hoogste;
    // De allereerste keer is geen record: er is niets om mee te vergelijken.
    if (nu !== null && was !== null && nu > was) records.push({ id: x.id, naam: x.naam, was, nu });
  }
  return {
    minuten: workout.einde ? Math.round((Date.parse(workout.einde) - tijd(workout)) / 60000) : null,
    sets: gedaan.reduce((n, x) => n + x.sets.length, 0), oefeningen: gedaan.length, zwaarder, records, vorm, gekozen,
  };
}
