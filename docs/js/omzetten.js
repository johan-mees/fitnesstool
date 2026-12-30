// Zet gegevens van de eerste versie (vast schema) om naar eigen oefeningen, sessies en programma (E25).
// Dezelfde omzetting geldt voor de database en voor oude back-ups.
import { TRAININGEN, SESSIES, aanpasSleutel } from './oud-schema.js';

const PROGRAMMA = 'Schema van 12 weken';
const sessieId = (training) => `training-${training.toLowerCase()}`;
const zonderSter = (eenheid) => eenheid?.replace('*', '');

export function zetWorkoutOm({ week, sessie, training, ...rest }) {
  if (!TRAININGEN[training]) throw new Error(`Onbekende training: ${training}`);
  return {
    ...rest, sessie: sessieId(training), naam: `Training ${training}`, programma: PROGRAMMA, week, nr: sessie, plek: `${week}.${sessie}`,
    oefeningen: rest.oefeningen.map((x) => (x.doel?.eenheid ? { ...x, doel: { ...x.doel, eenheid: zonderSter(x.doel.eenheid) } } : x)),
  };
}

/** { workouts, notities, aanpassingen } naar { workouts, oefeningen, sessies, programma }. */
export function zetOm({ workouts, notities, aanpassingen }) {
  const oefeningen = [...new Map(Object.values(TRAININGEN).flat().map((x) => [x.id, {
    id: x.id, naam: x.naam, eenheid: zonderSter(x.eenheid), perKant: /per kant/.test(x.reps),
    ...(notities[x.id] && { notitie: notities[x.id] }),
  }])).values()];
  const sessies = Object.entries(TRAININGEN).map(([t, l]) => ({
    id: sessieId(t), naam: `Training ${t}`,
    oefeningen: l.map((x, i) => {
      const a = aanpassingen[aanpasSleutel(t, x.id)] ?? {};
      return {
        id: x.id, sets: x.altijdEenSet ? 1 : 2, min: x.min, max: x.max,
        startgewicht: a.startgewicht ?? x.startgewicht, stap: a.stap ?? x.stap, rustSec: Math.round(a.rustSec ?? x.rustSec),
        superset: !!x.superset && l[i + 1]?.superset === x.superset,
      };
    }),
  }));
  const nieuw = workouts.map(zetWorkoutOm);
  // De training C was vrijwillig. Wie er al voorbij is, krijgt ze niet alsnog voorgesteld.
  const gedaan = new Set(nieuw.filter((w) => w.status === 'klaar').map((w) => w.plek));
  const laatste = SESSIES.findLastIndex((s) => gedaan.has(`${s.week}.${s.sessie}`));
  const weken = [];
  for (const [i, s] of SESSIES.entries()) {
    const plek = `${s.week}.${s.sessie}`;
    (weken[s.week - 1] ??= { id: `week-${s.week}`, plekken: [] }).plekken
      .push({ id: plek, sessie: sessieId(s.training), ...(s.optioneel && i < laatste && !gedaan.has(plek) && { overgeslagen: true }) });
  }
  return { workouts: nieuw, oefeningen, sessies, programma: { id: 'programma-1', naam: PROGRAMMA, weken } };
}
