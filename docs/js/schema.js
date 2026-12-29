// Het schema van 12 weken (E1). Bron: het Trainingslog, maar met 2 sets vanaf week 1.
// g = startgewicht; null betekent dat de gebruiker zelf een gewicht kiest.
const o = (id, naam, reps, rust, rustSec, eenheid, stap, g = null, extra = {}) => {
  const [min, max = min] = reps.match(/\d+/g).map(Number);
  return { id, naam, reps, min, max, rust, rustSec, eenheid, stap, startgewicht: g, lichaamsgewicht: eenheid === 'lichaamsgewicht', superset: null, ...extra };
};
const SUPER = { superset: 'armen', altijdEenSet: true };

export const TRAININGEN = {
  A: [
    o('matrix-supine-chest-press', 'Liggende Chest Press (Matrix Supine)', '6–10', '120 s', 120, 'kg/kant', 2.5, 27.5),
    o('matrix-perfect-squat', 'Matrix Perfect Squat', '8–12', '120 s', 120, 'kg totaal*', 5, 40),
    o('lat-pulldown', 'Lat Pulldown', '7–11', '90–120 s', 90, 'kg', 7, 52),
    o('single-leg-leg-curl', 'Single-leg Leg Curl', '7–10', '60–90 s', 60, 'kg/been', 4, 32),
    o('shoulder-press', 'Plate-loaded Shoulder Press', '6–10', '90 s', 90, 'kg/kant', 2.5, 15),
    o('dumbbell-curl', 'Dumbbell Curl', '8–12', '45–60 s', 45, 'kg/hand', 2, 10),
    o('cable-triceps-pushdown', 'Cable Triceps Pushdown', '8–12', '45–60 s', 45, 'kg', 2.3, 6.8),
    o('matrix-abdominal-crunch', 'Matrix Abdominal Crunch', '10–15', '60 s', 60, 'kg', 5, 64),
  ],
  B: [
    o('hip-abduction', 'Hip Abduction', '12–20', '60–90 s', 60, 'kg', 5),
    o('zittende-chest-press', 'Zittende Plate-loaded Chest Press', '7–11', '120 s', 120, 'kg/kant', 2.5, 20),
    o('seated-row', 'Seated Row neutraal/verticaal', '7–11', '90–120 s', 90, 'kg', 7, 52),
    o('leg-extension', 'Leg Extension', '9–13', '75–90 s', 75, 'kg', 7, 52),
    o('cable-lateral-raise', 'Cable Lateral Raise', '10–15', '45–60 s', 45, 'kg/arm', 1.1, 3.4),
    o('calf-extension', 'Calf Extension', '10–15', '60 s', 60, 'kg', 7, 92),
    o('dumbbell-curl', 'Dumbbell Curl', '8–12', 'superset', 60, 'kg/hand', 2, 10, SUPER),
    o('cable-triceps-pushdown', 'Cable Triceps Pushdown', '8–12', 'superset', 60, 'kg', 2.3, 6.8, SUPER),
    o('matrix-back-extension', 'Matrix Back Extension', '10–15', '60–75 s', 60, 'kg', 5, 92),
  ],
  C: [
    o('romanian-deadlift', 'Romanian Deadlift (dumbbells)', '8–10', '120 s', 120, 'kg/hand', 2),
    o('incline-dumbbell-press', 'Incline Dumbbell Press', '8–12', '120 s', 120, 'kg/hand', 2),
    o('chest-supported-row', 'Chest-supported Row', '8–12', '90 s', 90, 'kg', 5),
    o('leg-press', 'Leg Press', '10–15', '120 s', 120, 'kg', 5),
    o('reverse-pec-deck', 'Reverse Pec Deck', '12–20', '60 s', 60, 'kg', 2.5),
    o('cable-lateral-raise', 'Cable Lateral Raise', '12–20', '60 s', 60, 'kg/arm', 1.1),
    o('pallof-press', 'Pallof Press', '10 per kant', '45 s', 45, 'kg', 1.1),
    o('knee-raise', 'Hanging / Lying Knee Raise', '10–15', '45 s', 45, 'lichaamsgewicht', 0),
  ],
};

export const WEKEN = 12;
export const VERPLICHT_PER_WEEK = 3;

/** Alle 46 sessies in volgorde. Sessie 4 is de optionele training C. */
export const SESSIES = [];
for (let week = 1; week <= WEKEN; week++) {
  const [x, y] = week % 2 ? ['A', 'B'] : ['B', 'A'];
  [x, y, x].forEach((training, i) => SESSIES.push({ week, sessie: i + 1, training, optioneel: false }));
  if (week >= 3) SESSIES.push({ week, sessie: 4, training: 'C', optioneel: true });
}

export const aanpasSleutel = (training, id) => `${training}/${id}`;

/** Oefeningen van een sessie, met aantal sets en eigen aanpassingen (E22). */
export function oefeningenVoor({ training }, aanpassingen = {}) {
  return TRAININGEN[training].map(({ altijdEenSet, ...oef }) => {
    const { startgewicht, stap, rustSec } = aanpassingen[aanpasSleutel(training, oef.id)] ?? {};
    return {
      ...oef, training,
      sets: altijdEenSet ? 1 : 2,
      startgewicht: startgewicht ?? oef.startgewicht,
      stap: stap ?? oef.stap,
      rustSec: rustSec ?? oef.rustSec,
    };
  });
}
