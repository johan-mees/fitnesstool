// Rekenregels: alleen berekenen, geen schermen of opslag.
import { SESSIES } from './schema.js';

const tijd = (w) => Date.parse(w.start);
const rond = (n) => Math.round(n * 100) / 100;
const klaar = (workouts) => workouts.filter((w) => w.status === 'klaar').sort((a, b) => tijd(a) - tijd(b));
const zelfde = (s) => (w) => w.week === s.week && w.sessie === s.sessie;
const gewichten = (oef) => (oef?.sets ?? []).map((s) => s.gewicht).filter((g) => typeof g === 'number');
const hoogste = (oef) => { const g = gewichten(oef); return g.length ? Math.max(...g) : null; };

/** Eerste verplichte sessie die nog niet gedaan is, of null als alles klaar is (E2). */
export function volgendeSessie(workouts) {
  const gedaan = klaar(workouts);
  return SESSIES.find((s) => !s.optioneel && !gedaan.some(zelfde(s))) ?? null;
}

/**
 * Gewichtsvoorstel (E10). `oef` komt uit oefeningenVoor().
 * Met `voor` (tijdstip) tellen alleen workouts van vóór dat moment.
 */
export function voorstel(workouts, oef, voor = Infinity) {
  const grens = typeof voor === 'string' ? Date.parse(voor) : voor;
  const eerder = klaar(workouts).reverse()
    .filter((w) => w.training === oef.training && tijd(w) < grens)
    .map((w) => ({ start: w.start, oef: w.oefeningen.find((x) => x.id === oef.id && x.sets.length) }))
    .find((x) => x.oef);
  const vorige = eerder ? { start: eerder.start, sets: eerder.oef.sets } : null;
  if (oef.lichaamsgewicht) return { gewicht: null, verhoogd: false, vorige };
  const g = gewichten(eerder?.oef);
  if (!g.length) return { gewicht: oef.startgewicht, verhoogd: false, vorige };
  const { doel, sets } = eerder.oef;
  const verhoogd = oef.stap > 0 && sets.length >= doel.sets && sets.every((s) => s.reps >= doel.max);
  return { gewicht: rond(Math.min(...g) + (verhoogd ? oef.stap : 0)), verhoogd, vorige };
}

/** Oefeningen in de volgorde van de vorige keer; supersets blijven bij elkaar (E3). */
export function inVolgorde(workouts, oefeningen) {
  const vorige = klaar(workouts).filter((w) => w.training === oefeningen[0]?.training).pop();
  const plaats = (x) => { const i = vorige ? vorige.oefeningen.findIndex((y) => y.id === x.id && y.sets.length) : -1; return i < 0 ? Infinity : i; };
  const groepen = [];
  for (const x of oefeningen) {
    const g = x.superset && groepen.find((y) => y[0].superset === x.superset);
    if (g) g.push(x); else groepen.push([x]);
  }
  const eerste = (g) => Math.min(...g.map(plaats));
  return groepen.map((g, i) => ({ g, i, p: eerste(g) }))
    .sort((a, b) => (a.p === b.p ? a.i - b.i : a.p - b.p)).flatMap((x) => x.g);
}

/** Gedane sessies in het schema; een herhaalde sessie telt één keer (E13). */
export function schemaVoortgang(workouts) {
  const gedaan = klaar(workouts);
  const sessies = SESSIES.map((s) => ({ ...s, gedaan: gedaan.some(zelfde(s)) }));
  const tel = (f) => sessies.filter(f).length;
  return {
    sessies,
    verplicht: tel((s) => !s.optioneel && s.gedaan), totaalVerplicht: tel((s) => !s.optioneel),
    extra: tel((s) => s.optioneel && s.gedaan), totaalExtra: tel((s) => s.optioneel),
  };
}

/** Afgeronde workouts, oudste eerst. */
export const inVolgordeVanTijd = (workouts) => klaar(workouts);

/** Per workout het zwaarste gewicht van één oefening, over alle trainingen (E14). Bij lichaamsgewicht: de meeste reps. */
export function oefeningVoortgang(workouts, id, opReps = false) {
  const punten = klaar(workouts).flatMap((w) => {
    const oef = w.oefeningen.find((x) => x.id === id), sets = oef?.sets ?? [];
    const waarde = !opReps ? hoogste(oef) : sets.length ? Math.max(...sets.map((s) => s.reps)) : null;
    return waarde === null ? [] : [{ start: w.start, week: w.week, training: w.training, sets, waarde }];
  });
  if (!punten.length) return { punten, hoogste: null, verschil: null };
  const top = Math.max(...punten.map((p) => p.waarde));
  return { punten, hoogste: top, verschil: rond(top - punten[0].waarde) };
}

/** Samenvatting na een workout (E15). `oefeningen` zijn die van dezelfde training, met aanpassingen. */
export function samenvatting(workout, workouts, oefeningen) {
  const eerder = klaar(workouts).filter((w) => w.id !== workout.id && tijd(w) < tijd(workout));
  const gedaan = workout.oefeningen.filter((x) => x.sets.length);
  const zwaarder = [], records = [];
  for (const x of gedaan) {
    const oef = oefeningen.find((y) => y.id === x.id);
    const v = oef && voorstel([{ ...workout, status: 'klaar' }], oef);
    if (v?.verhoogd) zwaarder.push({ id: x.id, naam: x.naam, van: Math.min(...gewichten(x)), naar: v.gewicht });
    const nu = hoogste(x), was = oefeningVoortgang(eerder, x.id).hoogste;
    // De allereerste keer is geen record: er is niets om mee te vergelijken.
    if (nu !== null && was !== null && nu > was) records.push({ id: x.id, naam: x.naam, was, nu });
  }
  return {
    minuten: workout.einde ? Math.round((Date.parse(workout.einde) - tijd(workout)) / 60000) : null,
    sets: gedaan.reduce((n, x) => n + x.sets.length, 0), oefeningen: gedaan.length, zwaarder, records,
  };
}
