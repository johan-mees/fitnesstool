// Toestand, navigatie en acties. De schermen tonen alleen wat hier staat.
import { SESSIES, oefeningenVoor, aanpasSleutel } from './schema.js';
import { volgendeSessie, voorstel, inVolgorde } from './regels.js';
import { maakBackup, leesBackup, maakCsv } from './backup.js';
import { openOpslag } from './opslag.js';
import { startOffline } from './offline.js';
import { nieuweRust, verschuifRust, startTimer, houdWakker } from './timer.js';
import { TEST, BESTAND } from './omgeving.js';
import { kanTrillen, moetInstalleren, geluidKlaarmaken, geluidStoppen, speelGeluid } from './toestel.js';
import { h, vraag, vraagTekst, meldFout, isoLokaal, datumTekst, aantal } from './ui.js';
import { vandaag } from './schermen/vandaag.js';
import { sessies } from './schermen/sessies.js';
import { oefening } from './schermen/oefening.js';
import { lijst } from './schermen/lijst.js';
import { klaar } from './schermen/klaar.js';
import { geschiedenis, toevoegen } from './schermen/geschiedenis.js';
import { voortgang } from './schermen/voortgang.js';
import { installeren } from './schermen/installeren.js';
import { uitleg } from './schermen/uitleg.js';
import { detail } from './schermen/detail.js';
import { instellingen, schema, aanpassen } from './schermen/instellingen.js';

const SCHERMEN = { vandaag, sessies, oefening, lijst, klaar, geschiedenis, toevoegen, detail, voortgang, instellingen, schema, aanpassen, uitleg, installeren };
// Waar de terugknop heen gaat. Vandaag is het begin, of Lijst zolang er een workout bezig is.
const OUDER = { sessies: 'vandaag', geschiedenis: 'vandaag', klaar: 'vandaag', toevoegen: 'geschiedenis', detail: 'geschiedenis', voortgang: 'vandaag', instellingen: 'vandaag', schema: 'instellingen', aanpassen: 'schema', uitleg: 'instellingen', oefening: 'lijst' };
const app = {
  scherm: 'vandaag',
  workouts: [], notities: {}, aanpassingen: {},
  workout: null,       // de workout die bezig is
  gekozen: null,       // zelf gekozen sessie
  corrigeer: null,     // nummer van de set die aangepast wordt
  laatste: null,       // laatst bewaarde set, om meteen te corrigeren
  detail: null,        // de workout die bekeken of toegevoegd wordt
  voortgangOefening: null, schemaTraining: null, schemaOefening: null,
  laatsteBackup: null, offline: null,
  geluid: true, toonGeluid: !kanTrillen(),
};
if (TEST) document.documentElement.classList.add('test');
let opslag, probeerUpdate = () => {};

// ---- Afgeleide gegevens ----
app.sessie = () => app.workout ?? app.gekozen ?? volgendeSessie(app.workouts) ?? SESSIES.at(-2);
app.oefeningen = () => inVolgorde(app.workouts, oefeningenVoor(app.sessie(), app.aanpassingen));
app.voorstel = (oef) => voorstel(app.workouts, oef);
app.setsVan = (id) => app.workout?.oefeningen.find((x) => x.id === id)?.sets ?? [];
app.isKlaar = (oef) => app.setsVan(oef.id).length >= oef.sets;
app.actief = () => app.oefeningen().find((x) => x.id === app.workout?.actief) ?? null;

// ---- Tonen en navigeren ----
const begin = () => (app.workout ? 'lijst' : 'vandaag');
const diep = () => history.state?.diep ?? 0;
/** Van dit scherm terug naar het begin, bijvoorbeeld [detail, geschiedenis, vandaag]. */
function pad(scherm) {
  const p = [scherm];
  while (p.at(-1) !== begin() && OUDER[p.at(-1)]) p.push(OUDER[p.at(-1)]);
  return p.at(-1) === begin() ? p : [begin()];
}
export function toon(scherm = app.scherm) {
  const nieuw = scherm !== app.scherm;
  app.scherm = scherm;
  houdWakker(!!app.workout);
  document.getElementById('app').replaceChildren(...SCHERMEN[scherm](app).filter(Boolean));
  if (nieuw) { scrollTo(0, 0); document.querySelector('h1')?.focus({ preventScroll: true }); }
  for (let d = diep() + 1; d < pad(scherm).length; d++) history.pushState({ diep: d }, '');
  if (scherm === 'vandaag') probeerUpdate();
}
app.toon = toon;
app.terug = () => {
  const p = pad(app.scherm), stappen = diep() - Math.max(0, p.length - 2);
  if (p.length > 1 && stappen > 0) history.go(-stappen); else toon(p[1] ?? p[0]);
};
addEventListener('popstate', () => {
  const p = pad(app.scherm);
  app.corrigeer = null;
  toon(p[Math.max(0, p.length - 1 - diep())]);
});

// ---- Bewaren ----
let bezig = false;
/** Voert één actie tegelijk uit en toont een fout in plaats van stil te mislukken. */
const actie = (doe) => async (...a) => {
  if (bezig) return;
  bezig = true;
  try { await doe(...a); } catch (e) { console.error(e); await meldFout(e); } finally { bezig = false; }
};
const nu = () => isoLokaal(new Date());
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
    app.workout = w; app.gekozen = null;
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
    await laad();
    app.laatste = null;
    return toon('vandaag');
  } else {
    if (open.length && !await vraag('Nu al afronden?', open.length === 1 ? '1 oefening is nog niet klaar.' : `${open.length} oefeningen zijn nog niet klaar.`, 'Ja, afronden')) return;
    await bewaarWorkout((w) => {
      w.status = 'klaar'; w.einde = nu(); delete w.actief; delete w.rust;
      // Wat niet gedaan is, blijft zichtbaar als oefening zonder sets (E7).
      for (const { id, naam, sets, min, max, stap, eenheid } of open) if (!w.oefeningen.some((x) => x.id === id)) w.oefeningen.push({ id, naam, doel: { sets, min, max, stap, eenheid }, sets: [] });
    });
    app.detail = app.workout;
  }
  await laad();
  app.laatste = null;
  toon('klaar');
});

// ---- Geschiedenis ----
app.open = (w) => { app.detail = w; toon('detail'); };
/** Een oude training wordt pas bewaard als er minstens één set is ingevuld (E12). */
app.voegToe = ({ week, sessie, training }, start, einde) => {
  const oefeningen = oefeningenVoor({ week, training }, app.aanpassingen)
    .map(({ id, naam, sets, min, max, stap, eenheid }) => ({ id, naam, doel: { sets, min, max, stap, eenheid }, sets: [] }));
  app.open({ id: crypto.randomUUID(), week, sessie, training, status: 'klaar', start, einde, oefeningen });
};
app.isNieuw = (w) => !app.workouts.some((x) => x.id === w.id);
// Snel na elkaar ingevulde vakken worden na elkaar bewaard, zodat er geen verloren gaat.
let wachtrij = Promise.resolve();
app.bewaarDetail = (wijzig) => {
  const id = app.detail.id, taak = wachtrij.then(async () => {
    const w = structuredClone(app.detail);
    if (w.id !== id) return;
    wijzig(w);
    if (w.oefeningen.some((x) => x.sets.length)) {
      await opslag.workouts.bewaar(w);
      app.workouts = [...app.workouts.filter((x) => x.id !== w.id), w];
    }
    app.detail = w;
  });
  wachtrij = taak.catch(() => {});
  return taak;
};
app.verwijder = actie(async (w) => {
  if (!await vraag('Training verwijderen?', 'Alle sets van deze training worden gewist. Dit kun je niet ongedaan maken.', 'Ja, verwijderen')) return;
  await wachtrij;
  await opslag.workouts.verwijder(w.id);
  await laad();
  app.terug();
});

// ---- Back-up en CSV ----
/** Opent het deelscherm van Android, of downloadt als delen niet kan. Geeft false bij annuleren. */
async function deel(naam, inhoud, type) {
  const bestand = new File([inhoud], naam, { type });
  if (navigator.canShare?.({ files: [bestand] })) {
    try { await navigator.share({ files: [bestand] }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; console.warn('Delen lukt niet, dus downloaden', e); }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(bestand); a.download = naam; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}
const vandaagIso = () => nu().slice(0, 10);
app.bewaarBackup = actie(async () => {
  if (!await deel(`${BESTAND}-back-up-${vandaagIso()}.txt`, maakBackup(app), 'text/plain')) return;
  app.laatsteBackup = nu();
  await opslag.instellingen.bewaar('laatsteBackup', app.laatsteBackup);
  toon();
});
app.bewaarCsv = actie(() => deel(`${BESTAND}-${vandaagIso()}.csv`, maakCsv(app.workouts), 'text/csv'));
app.zetTerug = actie(async (bestand) => {
  let b;
  try { b = leesBackup(await bestand.text()); }
  catch (e) { return void await vraag('Terugzetten lukt niet', `${e.message}. Er is niets gewijzigd.`, 'Sluiten', null); }
  const n = (l) => aantal(l.length, 'training', 'trainingen');
  if (!await vraag('Back-up terugzetten?', `De back-up van ${datumTekst(b.gemaakt, true)} bevat ${n(b.workouts)}. Die vervangt alles wat nu in de app staat: ${n(app.workouts)}, je notities en je aanpassingen.`, 'Ja, vervangen')) return;
  const { gemaakt, ...inhoud } = b;
  await opslag.vervang(inhoud);
  await opslag.instellingen.bewaar('laatsteBackup', gemaakt);
  await laad();
  app.gekozen = null; app.laatste = null;
  await vraag('Back-up teruggezet', `Je hebt nu ${n(app.workouts)} in de app.`, 'Sluiten', null);
  toon(app.workout ? begin() : 'instellingen');
});

// ---- iPhone (E36) ----
app.zonderInstallatie = () => toon(app.workout?.actief ? 'oefening' : begin());
app.zetGeluid = actie(async () => {
  await opslag.instellingen.bewaar('geluid', !app.geluid);
  app.geluid = !app.geluid;
  if (app.geluid) speelGeluid(); // meteen horen hoe het klinkt
  toon();
});
/** Einde van de rust op een toestel dat niet kan trillen: het hele scherm kleurt op. */
function rustVoorbij() {
  if (app.geluid) speelGeluid();
  if (document.querySelector('dialog.vol')) return;
  const oef = app.actief();
  const d = h('dialog.vol', {}, h('h2.groot', {}, 'Rust voorbij'),
    h('p', {}, oef ? `Hierna: ${oef.naam}, set ${app.setsVan(oef.id).length + 1} van ${oef.sets}` : 'Kies je volgende oefening'),
    h('button.knop', { type: 'button', onclick: () => d.close() }, 'Verder'));
  d.addEventListener('close', () => { d.remove(); app.slaRustOver(); });
  document.body.append(d);
  d.showModal();
}
if (app.toonGeluid) addEventListener('click', () => {
  if (app.workout || app.scherm === 'instellingen') { if (app.geluid || app.scherm === 'instellingen') geluidKlaarmaken(); } else geluidStoppen();
}, true);

// ---- Schema aanpassen (E22) ----
app.toonSchema = (t) => { app.schemaTraining = t; toon('schema'); };
app.pasAan = (id) => { app.schemaOefening = id; toon('aanpassen'); };
app.bewaarAanpassing = actie(async (a) => {
  const k = aanpasSleutel(app.schemaTraining, app.schemaOefening);
  if (Object.keys(a).length) { await opslag.aanpassingen.bewaar(k, a); app.aanpassingen[k] = a; }
  else { await opslag.aanpassingen.verwijder(k); delete app.aanpassingen[k]; }
  app.terug();
});

// ---- Starten ----
async function laad() {
  app.geluid = await opslag.instellingen.lees('geluid') ?? true;
  [app.laatsteBackup, app.workouts, app.notities, app.aanpassingen] = await Promise.all([opslag.instellingen.lees('laatsteBackup'), opslag.workouts.alles(), opslag.notities.alles(), opslag.aanpassingen.alles()]);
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
  navigator.storage?.persist?.().catch(() => {}); // vraagt Chrome om de gegevens niet zelf op te ruimen
  await laad();
  if (moetInstalleren() && !app.workout) toon('installeren'); else app.zonderInstallatie();
  startTimer(() => app.workout?.rust, rustVoorbij);
} catch (e) {
  console.error(e);
  document.getElementById('app').textContent = 'De app kan de opslag niet openen. Sluit andere vensters van de app en probeer opnieuw.';
}
// Alleen bijwerken op het beginscherm, zodat er nooit iets onder je handen verdwijnt (E20).
probeerUpdate = await startOffline(() => !app.workout && app.scherm === 'vandaag' && !document.querySelector('dialog'), (tekst, goed) => {
  app.offline = { tekst, goed };
  const e = document.getElementById('offline');
  if (e) { e.textContent = tekst; e.classList.toggle('goed', goed); }
}) ?? probeerUpdate;
