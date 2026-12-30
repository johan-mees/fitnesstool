import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { zetOm } from '../docs/js/omzetten.js';
import { oefeningenVoor, plekken, oefeningFout, sessieFout, programmaFout } from '../docs/js/model.js';
const bron = JSON.parse(fs.readFileSync(new URL('./bron-trainingslog.json', import.meta.url)));
const leeg = (x = {}) => ({ workouts: [], notities: {}, aanpassingen: {}, ...x });
const kaart = (l) => new Map(l.map((x) => [x.id, x]));

test('E1, E25: het programma is gelijk aan het Trainingslog, met 2 sets vanaf week 1', () => {
  const { oefeningen, sessies, programma } = zetOm(leeg()), l = plekken(programma), s = kaart(sessies), o = kaart(oefeningen);
  const eigen = bron.map((_, i) => l.filter((p) => p.week === i + 1).map((p) => oefeningenVoor(s.get(p.sessie), o).map((x) => ({ n: x.naam, t: s.get(p.sessie).naam.at(-1), rr: x.reps.replace(' reps', ''), top: x.max, c: x.sets, sec: x.rustSec, u: x.eenheid, step: x.stap, g: x.startgewicht }))));
  const verwacht = bron.map((w) => w.map((d) => d.map(({ rust, ...x }) => ({ ...x, c: rust === 'superset' ? 1 : 2, u: x.u.replace('*', '') }))));
  assert.deepEqual(eigen, verwacht); assert.equal(l.length, 46);
  assert.deepEqual([...oefeningen.map((x) => oefeningFout(x, oefeningen)), ...sessies.map((x) => sessieFout(x, sessies, oefeningen)), programmaFout(programma, sessies)].filter(Boolean), []);
});
test('E25: aanpassingen en notities gaan mee', () => {
  const r = zetOm(leeg({ notities: { 'lat-pulldown': 'stand 4' }, aanpassingen: { 'B/dumbbell-curl': { startgewicht: 12, stap: 1, rustSec: 50 }, 'A/matrix-perfect-squat': { startgewicht: 0 } } }));
  const x = (s, id) => { const { startgewicht, stap, rustSec } = r.sessies[s].oefeningen.find((y) => y.id === id); return [startgewicht, stap, rustSec]; };
  assert.deepEqual([x(1, 'dumbbell-curl'), x(0, 'dumbbell-curl'), x(0, 'matrix-perfect-squat')], [[12, 1, 50], [10, 2, 45], [0, 5, 120]]);
  assert.deepEqual(r.oefeningen.filter((o) => o.notitie).map((o) => [o.id, o.notitie]), [['lat-pulldown', 'stand 4']]);
});
test('E25: een voorbije training C wordt niet alsnog voorgesteld, een latere wel', () => {
  const w = (week, sessie, training) => ({ id: `${week}.${sessie}`, week, sessie, training, status: 'klaar', start: '2027-01-01T10:00:00+01:00', einde: null, oefeningen: [] });
  const over = (...l) => plekken(zetOm(leeg({ workouts: l })).programma).filter((p) => p.overgeslagen).map((p) => p.plek);
  assert.deepEqual(over(), []); assert.deepEqual(over(w(3, 3, 'A')), []);
  assert.deepEqual(over(w(3, 4, 'C'), w(5, 1, 'A')), ['4.4']);
});
