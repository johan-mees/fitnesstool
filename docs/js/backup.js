// Back-up en CSV (E17, E18): alleen tekst maken en controleren, geen schermen of opslag.
import { SESSIES, TRAININGEN, aanpasSleutel } from './schema.js';
import { isoLokaal } from './ui.js';

const VERSIE = 1;
export const maakBackup = ({ workouts, notities, aanpassingen }, nu = new Date()) =>
  JSON.stringify({ app: 'fitnesstool', soort: 'back-up', versie: VERSIE, gemaakt: isoLokaal(nu), workouts, notities, aanpassingen }, null, 1);

const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const tekst = (x) => typeof x === 'string' && x.length > 0 && x.length < 300;
const tussen = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
const geheel = (x, a, b) => Number.isInteger(x) && tussen(x, a, b);
const datum = (x) => tekst(x) && !Number.isNaN(Date.parse(x));

const setOk = (s) => isObject(s) && (s.gewicht === null || tussen(s.gewicht, 0, 500)) && geheel(s.reps, 1, 100);
const oefOk = (x) => isObject(x) && tekst(x.id) && tekst(x.naam) && isObject(x.doel) && geheel(x.doel.sets, 1, 20)
  && geheel(x.doel.min, 1, 100) && geheel(x.doel.max, 1, 100) && Array.isArray(x.sets) && x.sets.every(setOk);
const workoutOk = (w) => isObject(w) && tekst(w.id) && ['klaar', 'bezig'].includes(w.status)
  && SESSIES.some((s) => s.week === w.week && s.sessie === w.sessie && s.training === w.training)
  && datum(w.start) && (w.einde === null || (datum(w.einde) && Date.parse(w.einde) >= Date.parse(w.start)))
  && Array.isArray(w.oefeningen) && w.oefeningen.every(oefOk) && new Set(w.oefeningen.map((x) => x.id)).size === w.oefeningen.length;
const sleutels = new Set(Object.entries(TRAININGEN).flatMap(([t, l]) => l.map((x) => aanpasSleutel(t, x.id))));
export const GRENZEN = { startgewicht: [0, 500], stap: [0, 50], rustSec: [5, 600] };
const aanpassingOk = ([k, a]) => sleutels.has(k) && isObject(a) && Object.entries(a).every(([s, w]) => GRENZEN[s] && tussen(w, ...GRENZEN[s]));

/** Controleert het hele bestand en geeft de inhoud, of gooit een leesbare fout. */
export function leesBackup(inhoud) {
  let b;
  try { b = JSON.parse(inhoud); } catch { /* geen geldig bestand, zie hieronder */ }
  if (!isObject(b) || b.app !== 'fitnesstool' || b.soort !== 'back-up') throw new Error('Dit is geen back-up van deze app');
  if (!Number.isInteger(b.versie) || b.versie > VERSIE) throw new Error('Deze back-up komt uit een nieuwere versie van de app. Werk de app eerst bij');
  const ok = datum(b.gemaakt) && Array.isArray(b.workouts) && b.workouts.every(workoutOk)
    && new Set(b.workouts.map((w) => w.id)).size === b.workouts.length && b.workouts.filter((w) => w.status === 'bezig').length <= 1
    && isObject(b.notities) && Object.values(b.notities).every(tekst)
    && isObject(b.aanpassingen) && Object.entries(b.aanpassingen).every(aanpassingOk);
  if (!ok) throw new Error('Deze back-up is beschadigd');
  const { gemaakt, workouts, notities, aanpassingen } = b;
  return { gemaakt, workouts, notities, aanpassingen };
}

// Puntkomma's, decimale komma's en een BOM, zodat een Nederlandstalige Excel het juist opent.
function cel(x) {
  if (x === null || x === undefined) return '';
  if (typeof x === 'number') return String(x).replace('.', ',');
  const veilig = /^[=+\-@\t\r]/.test(x) ? `'${x}` : x; // geen formules uit tekst
  return /[;"\n\r]/.test(veilig) ? `"${veilig.replaceAll('"', '""')}"` : veilig;
}
export function maakCsv(workouts) {
  const rijen = [['Datum', 'Begin', 'Minuten', 'Week', 'Sessie', 'Training', 'Oefening', 'Set', 'Gewicht', 'Eenheid', 'Reps']];
  for (const w of workouts.filter((x) => x.status === 'klaar').sort((a, b) => Date.parse(a.start) - Date.parse(b.start))) {
    const iso = isoLokaal(new Date(w.start)), minuten = w.einde ? Math.round((Date.parse(w.einde) - Date.parse(w.start)) / 60000) : null;
    for (const x of w.oefeningen) x.sets.forEach((s, i) => rijen.push([
      iso.slice(0, 10), iso.slice(11, 16), minuten, w.week, w.sessie === 4 ? 'extra' : w.sessie, w.training, x.naam, i + 1, s.gewicht, (x.doel.eenheid ?? '').replace('*', ''), s.reps]));
  }
  return '\uFEFF' + rijen.map((r) => r.map(cel).join(';')).join('\r\n') + '\r\n';
}
