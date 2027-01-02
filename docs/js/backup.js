// Back-up en CSV (E17, E18, E37): alleen tekst maken en controleren, geen schermen of opslag.
import { SESSIES, TRAININGEN, aanpasSleutel } from './oud-schema.js';
import { oefeningFout, sessieFout, programmaFout, keuzeGewichten, UITVOERING } from './model.js';
import { zetOm } from './omzetten.js';
import { isoLokaal } from './ui.js';

const VERSIE = 2;
export const maakBackup = ({ workouts, oefeningen, sessies, programma, metUitvoering }, nu = new Date()) =>
  JSON.stringify({ app: 'fitnesstool', soort: 'back-up', versie: VERSIE, gemaakt: isoLokaal(nu), workouts, oefeningen, sessies, programma, ...(typeof metUitvoering === 'boolean' && { instellingen: { uitvoering: metUitvoering } }) }, null, 1);

const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const tekst = (x) => typeof x === 'string' && x.length > 0 && x.length < 300;
const tussen = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
const geheel = (x, a, b) => Number.isInteger(x) && tussen(x, a, b);
const datum = (x) => tekst(x) && !Number.isNaN(Date.parse(x));
const uniek = (l) => new Set(l.map((x) => x.id)).size === l.length;

const setOk = (s) => isObject(s) && (s.gewicht === null || tussen(s.gewicht, 0, 500)) && geheel(s.reps, 1, 100);
const oefOk = (x) => isObject(x) && tekst(x.id) && tekst(x.naam) && isObject(x.doel) && geheel(x.doel.sets, 1, 20)
  && geheel(x.doel.min, 1, 100) && geheel(x.doel.max, 1, 100) && Array.isArray(x.sets) && x.sets.every(setOk)
  && (x.uitvoering === undefined || Object.hasOwn(UITVOERING, x.uitvoering))
  && (x.volgende === undefined || keuzeGewichten(x).includes(x.volgende));
const workoutOk = (w) => isObject(w) && tekst(w.id) && ['klaar', 'bezig'].includes(w.status)
  && datum(w.start) && (w.einde === null || (datum(w.einde) && Date.parse(w.einde) >= Date.parse(w.start)))
  && Array.isArray(w.oefeningen) && w.oefeningen.every(oefOk) && uniek(w.oefeningen);
const workoutsOk = (l) => Array.isArray(l) && l.every(workoutOk) && uniek(l) && l.filter((w) => w.status === 'bezig').length <= 1;

// ---- Versie 1: het vaste schema ----
const sleutels = new Set(Object.entries(TRAININGEN).flatMap(([t, l]) => l.map((x) => aanpasSleutel(t, x.id))));
const OUDE_GRENZEN = { startgewicht: [0, 500], stap: [0, 50], rustSec: [5, 600] };
const aanpassingOk = ([k, a]) => sleutels.has(k) && isObject(a) && Object.entries(a).every(([s, w]) => OUDE_GRENZEN[s] && tussen(w, ...OUDE_GRENZEN[s]));
const versie1Ok = (b) => workoutsOk(b.workouts) && b.workouts.every((w) => SESSIES.some((s) => s.week === w.week && s.sessie === w.sessie && s.training === w.training))
  && isObject(b.notities) && Object.values(b.notities).every(tekst)
  && isObject(b.aanpassingen) && Object.entries(b.aanpassingen).every(aanpassingOk);

// ---- Versie 2: eigen programma. Elke verwijzing moet bestaan (G4). ----
const lijstOk = (l) => Array.isArray(l) && l.every((x) => isObject(x) && tekst(x.id)) && uniek(l);
function versie2Ok({ workouts, oefeningen, sessies, programma }) {
  if (!workoutsOk(workouts) || !lijstOk(oefeningen) || !lijstOk(sessies)) return false;
  if (!sessies.every((s) => Array.isArray(s.oefeningen) && s.oefeningen.every(isObject))) return false;
  if (oefeningen.some((o) => oefeningFout(o, oefeningen)) || sessies.some((s) => sessieFout(s, sessies, oefeningen))) return false;
  const verwijzing = (w) => {
    const s = sessies.find((x) => x.id === w.sessie);
    return s && tekst(w.naam) && (w.programma === null || tekst(w.programma)) && (w.plek === null || tekst(w.plek))
      && (w.week === null || geheel(w.week, 1, 52)) && (w.nr === null || geheel(w.nr, 1, 14))
      && w.oefeningen.every((x) => oefeningen.some((o) => o.id === x.id))
      && [...Object.values(w.wissels ?? {}), ...(w.extra ?? [])].every((id) => oefeningen.some((o) => o.id === id))
      && (!w.actief || [...s.oefeningen.map((x) => x.id), ...Object.values(w.wissels ?? {}), ...(w.extra ?? [])].includes(w.actief));
  };
  if (!workouts.every(verwijzing)) return false;
  if (programma === null) return true;
  if (!isObject(programma) || !tekst(programma.id) || !lijstOk(programma.weken) || !programma.weken.every((w) => lijstOk(w.plekken))) return false;
  const gedaan = new Set(workouts.filter((w) => w.status === 'klaar').map((w) => w.plek));
  return uniek(programma.weken.flatMap((w) => w.plekken)) && !programmaFout(programma, sessies, (id) => gedaan.has(id));
}

/** Controleert het hele bestand en geeft de inhoud in de huidige vorm, of gooit een leesbare fout. */
export function leesBackup(inhoud) {
  let b;
  try { b = JSON.parse(inhoud); } catch { /* geen geldig bestand, zie hieronder */ }
  if (!isObject(b) || b.app !== 'fitnesstool' || b.soort !== 'back-up') throw new Error('Dit is geen back-up van deze app');
  if (!Number.isInteger(b.versie) || b.versie > VERSIE) throw new Error('Deze back-up komt uit een nieuwere versie van de app. Werk de app eerst bij');
  if (!datum(b.gemaakt) || (b.versie < 2 && !versie1Ok(b))) throw new Error('Deze back-up is beschadigd');
  const { workouts, oefeningen, sessies, programma } = b.versie < 2 ? zetOm(b) : b;
  if (!versie2Ok({ workouts, oefeningen, sessies, programma })) throw new Error('Deze back-up is beschadigd');
  // Een oudere back-up heeft geen instellingen; dan blijven die van de telefoon staan (E51).
  const { instellingen: i } = b;
  if (i !== undefined && !(isObject(i) && typeof i.uitvoering === 'boolean')) throw new Error('Deze back-up is beschadigd');
  return { gemaakt: b.gemaakt, workouts, oefeningen, sessies, programma, ...(i && { instellingen: { uitvoering: i.uitvoering } }) };
}

// Puntkomma's, decimale komma's en een BOM, zodat een Nederlandstalige Excel het juist opent.
function cel(x) {
  if (x === null || x === undefined) return '';
  if (typeof x === 'number') return String(x).replace('.', ',');
  const veilig = /^[=+\-@\t\r]/.test(x) ? `'${x}` : x; // geen formules uit tekst
  return /[;"\n\r]/.test(veilig) ? `"${veilig.replaceAll('"', '""')}"` : veilig;
}
/** `naam(x)` geeft de huidige naam van een workout of oefening. */
export function maakCsv(workouts, naam = (x) => x.naam) {
  const rijen = [['Datum', 'Begin', 'Minuten', 'Programma', 'Week', 'Nummer', 'Sessie', 'Oefening', 'Set', 'Gewicht', 'Eenheid', 'Reps', 'Uitvoering']];
  for (const w of workouts.filter((x) => x.status === 'klaar').sort((a, b) => Date.parse(a.start) - Date.parse(b.start))) {
    const iso = isoLokaal(new Date(w.start)), minuten = w.einde ? Math.round((Date.parse(w.einde) - Date.parse(w.start)) / 60000) : null;
    for (const x of w.oefeningen) x.sets.forEach((s, i) => rijen.push([
      iso.slice(0, 10), iso.slice(11, 16), minuten, w.programma, w.week, w.nr, naam(w), naam(x), i + 1, s.gewicht, x.doel.eenheid, s.reps, UITVOERING[x.uitvoering]]));
  }
  return '\uFEFF' + rijen.map((r) => r.map(cel).join(';')).join('\r\n') + '\r\n';
}
