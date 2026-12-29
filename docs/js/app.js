// Toestand, navigatie en acties. De schermen tonen alleen wat hier staat.
import { SESSIES, oefeningenVoor } from './schema.js';
import { volgendeSessie, voorstel, inVolgorde } from './regels.js';
import { openOpslag } from './opslag.js';
import { startOffline } from './offline.js';
import { nieuweRust, verschuifRust, startTimer, houdWakker } from './timer.js';
import { vraag, vraagTekst, meldFout } from './ui.js';
import { vandaag } from './schermen/vandaag.js';
import { sessies } from './schermen/sessies.js';
import { oefening } from './schermen/oefening.js';
import { lijst } from './schermen/lijst.js';

const SCHERMEN = { vandaag, sessies, oefening, lijst };
const app = {
  scherm: 'vandaag',
  workouts: [], notities: {}, aanpassingen: {},
  workout: null,       // de workout die bezig is
  gekozen: null,       // zelf gekozen sessie
  corrigeer: null,     // nummer van de set die aangepast wordt
  laatste: null,       // laatst bewaarde set, om meteen te corrigeren
  offline: null, bericht: null,
};
let opslag, probeerUpdate = () => {};

// ---- Afgeleide gegevens ----
app.sessie = () => app.workout ?? app.gekozen ?? volgendeSessie(app.workouts) ?? SESSIES.at(-2);
app.oefeningen = () => inVolgorde(app.workouts, oefeningenVoor(app.sessie(), app.aanpassingen));
app.voorstel = (oef) => voorstel(app.workouts, oef);
app.setsVan = (id) => app.workout?.oefeningen.find((x) => x.id === id)?.sets ?? [];
app.isKlaar = (oef) => app.setsVan(oef.id).length >= oef.sets;
app.actief = () => app.oefeningen().find((x) => x.id === app.workout?.actief) ?? null;

// ---- Tonen en navigeren ----
// Vandaag en Lijst zijn beginschermen. Bij de andere brengt de terugknop van Android je daarheen.
const begin = () => (app.workout ? 'lijst' : 'vandaag');
export function toon(scherm = app.scherm) {
  const nieuw = scherm !== app.scherm;
  app.scherm = scherm;
  houdWakker(!!app.workout);
  document.getElementById('app').replaceChildren(...SCHERMEN[scherm](app).filter(Boolean));
  if (nieuw) { scrollTo(0, 0); document.querySelector('h1')?.focus({ preventScroll: true }); }
  if (scherm !== begin() && !history.state?.binnen) history.pushState({ binnen: true }, '');
}
app.toon = toon;
app.terug = () => { if (history.state?.binnen) history.back(); else toon(begin()); };
addEventListener('popstate', () => { app.corrigeer = null; toon(begin()); });

// ---- Bewaren ----
let bezig = false;
/** Voert één actie tegelijk uit en toont een fout in plaats van stil te mislukken. */
const actie = (doe) => async (...a) => {
  if (bezig) return;
  bezig = true;
  try { await doe(...a); } catch (e) { console.error(e); await meldFout(e); } finally { bezig = false; }
};
function nu() {
  const d = new Date(), z = -d.getTimezoneOffset(), p = (n) => String(Math.trunc(Math.abs(n))).padStart(2, '0');
  return new Date(d.getTime() + z * 60000).toISOString().slice(0, 19) + (z < 0 ? '-' : '+') + p(z / 60) + ':' + p(z % 60);
}
/** Eerst bewaren, dan pas tonen: wat je ziet, staat ook echt op de telefoon. */
async function bewaarWorkout(wijzig) {
  const w = structuredClone(app.workout);
  wijzig(w);
  await opslag.workouts.bewaar(w);
  app.workout = w;
}

// ---- Acties ----
app.kiesSessie = (s) => { app.gekozen = s; app.terug(); };

app.start = actie(async (id) => {
  if (!app.workout) {
    const { week, sessie, training } = app.sessie();
    const w = { id: crypto.randomUUID(), week, sessie, training, status: 'bezig', start: nu(), einde: null, actief: id, oefeningen: [] };
    await opslag.workouts.bewaar(w);
    app.workout = w; app.gekozen = null; app.bericht = null;
    navigator.storage?.persist?.().catch(() => {});
  } else await bewaarWorkout((w) => { w.actief = id; });
  app.corrigeer = null;
  toon('oefening');
});

app.bewaarSet = actie(async ({ gewicht, reps }) => {
  const oef = app.actief(), nr = app.corrigeer;
  let naarPartner;
  await bewaarWorkout((w) => {
    let x = w.oefeningen.find((y) => y.id === oef.id);
    if (!x) {
      const { sets, min, max, stap, eenheid } = oef;
      w.oefeningen.push(x = { id: oef.id, naam: oef.naam, doel: { sets, min, max, stap, eenheid }, sets: [] });
    }
    if (nr === null) x.sets.push({ gewicht, reps, tijd: nu() });
    else Object.assign(x.sets[nr], { gewicht, reps });
    // Tussen de oefeningen van een superset en na de allerlaatste set is er geen rust (E8).
    if (nr !== null) return;
    const over = (y) => (w.oefeningen.find((z) => z.id === y.id)?.sets.length ?? 0) < y.sets;
    naarPartner = app.oefeningen().find((y) => oef.superset && y.superset === oef.superset && y.id !== oef.id && over(y)
      && (w.oefeningen.find((z) => z.id === y.id)?.sets.length ?? 0) < x.sets.length);
    if (naarPartner) w.actief = naarPartner.id;
    else if (!over(oef)) w.actief = null;
    w.rust = naarPartner || !app.oefeningen().some(over) ? null : nieuweRust(oef.rustSec);
  });
  app.corrigeer = null;
  if (nr === null) app.laatste = { id: oef.id, naam: oef.naam, nr: app.setsVan(oef.id).length - 1 };
  else return toon();
  if (!app.workout.actief) return app.terug();
  toon();
  scrollTo(0, 0);
});

app.corrigeerSet = actie(async (id, nr) => {
  if (app.workout.actief !== id) await bewaarWorkout((w) => { w.actief = id; });
  app.corrigeer = nr;
  toon('oefening');
});
app.stopCorrigeren = () => { app.corrigeer = null; toon(); };
app.wisSet = actie(async () => {
  const id = app.workout.actief, nr = app.corrigeer;
  await bewaarWorkout((w) => {
    const x = w.oefeningen.find((y) => y.id === id);
    x.sets.splice(nr, 1);
    if (!x.sets.length) w.oefeningen = w.oefeningen.filter((y) => y !== x);
  });
  app.corrigeer = null; app.laatste = null;
  toon();
});

// Zonder opnieuw te tekenen, zodat ingetypte waarden blijven staan.
app.verschuifRust = actie((sec) => bewaarWorkout((w) => { if (w.rust) w.rust = verschuifRust(w.rust, sec); }));
app.slaRustOver = actie(async () => { await bewaarWorkout((w) => { w.rust = null; }); document.querySelector('.rust')?.remove(); });

app.wijzigNotitie = actie(async (id) => {
  const t = await vraagTekst('Notitie bij deze oefening', app.notities[id] ?? '');
  if (t === null) return;
  if (t) { await opslag.notities.bewaar(id, t); app.notities[id] = t; }
  else { await opslag.notities.verwijder(id); delete app.notities[id]; }
  document.querySelector('[data-notitie]').textContent = t ? `Notitie: ${t}` : 'Nog geen notitie';
});

app.rondAf = actie(async () => {
  const open = app.oefeningen().filter((x) => !app.isKlaar(x));
  if (!app.workout.oefeningen.length) {
    if (!await vraag('Training annuleren?', 'Je hebt nog geen sets bewaard.', 'Ja, annuleren')) return;
    await opslag.workouts.verwijder(app.workout.id);
    app.bericht = null;
  } else {
    if (open.length && !await vraag('Nu al afronden?', open.length === 1 ? '1 oefening is nog niet klaar.' : `${open.length} oefeningen zijn nog niet klaar.`, 'Ja, afronden')) return;
    await bewaarWorkout((w) => {
      w.status = 'klaar'; w.einde = nu(); delete w.actief; delete w.rust;
      // Wat niet gedaan is, blijft zichtbaar als oefening zonder sets (E7).
      for (const { id, naam, sets, min, max, stap, eenheid } of open) if (!w.oefeningen.some((x) => x.id === id)) w.oefeningen.push({ id, naam, doel: { sets, min, max, stap, eenheid }, sets: [] });
    });
    app.bericht = `Training ${app.workout.training} is bewaard`;
  }
  await laad();
  app.laatste = null;
  toon('vandaag');
  probeerUpdate();
});

// ---- Starten ----
async function laad() {
  [app.workouts, app.notities, app.aanpassingen] = await Promise.all([opslag.workouts.alles(), opslag.notities.alles(), opslag.aanpassingen.alles()]);
  app.workout = app.workouts.find((w) => w.status === 'bezig') ?? null;
}
// Is er intussen iets gewijzigd in een ander venster, toon dan de laatste stand.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !opslag || bezig || document.querySelector('dialog')) return;
  const was = JSON.stringify(app.workout);
  await laad();
  if (JSON.stringify(app.workout) !== was) { app.corrigeer = null; toon(app.workout?.actief ? 'oefening' : begin()); }
});

try {
  opslag = await openOpslag();
  await laad();
  toon(app.workout?.actief ? 'oefening' : begin());
  startTimer(() => app.workout?.rust);
  indexedDB.deleteDatabase('fitnesstool-test'); // restant van de testversie
} catch (e) {
  console.error(e);
  document.getElementById('app').textContent = 'De app kan de opslag niet openen. Sluit andere vensters van de app en probeer opnieuw.';
}
probeerUpdate = await startOffline(() => !app.workout, (tekst, goed) => {
  app.offline = { tekst, goed };
  const e = document.getElementById('offline');
  if (e) { e.textContent = tekst; e.classList.toggle('goed', goed); }
}) ?? probeerUpdate;
