// Toestand, navigatie en acties. De schermen tonen alleen wat hier staat.
import { nieuwProgramma, voegWeekToe, kopieerWeek, haalWeekWeg, verplaatsWeek, voegPlekToe, verplaatsPlek, haalPlekkenWeg, vervangSessie, zetOvergeslagen, nieuweRonde, metWissels, programmaFout, zetUitvoering, keuzeGewichten, zetVolgende } from './model.js';
import { MAX, oefeningenVoor, uitvoering, hervatWorkout, plekken, sessieFout, zelfdeNaam, verplaats, koppel, maakLos, voegOefeningToe, haalOefeningWeg, wekenTekst } from './model.js';
import { programmaVoortgang, isAfgelopen, volgendePlek, voorstel, inVolgorde, zonderKeuze } from './regels.js';
import { maakBackup, leesBackup, maakCsv } from './backup.js';
import { openOpslag } from './opslag.js';
import { startOffline } from './offline.js';
import { nieuweRust, verschuifRust, startTimer, houdWakker } from './timer.js';
import { TEST, BESTAND } from './omgeving.js';
import { kanTrillen, moetInstalleren, geluidKlaarmaken, geluidStoppen, speelGeluid } from './toestel.js';
import { h, vraag, vraagTekst, vraagNaam, kiesUit, meldFout, isVol, isoLokaal, datumTekst, aantal } from './ui.js';
import { start } from './schermen/start.js';
import { vandaag } from './schermen/vandaag.js';
import { sessies } from './schermen/sessies.js';
import { oefening } from './schermen/oefening.js';
import { lijst } from './schermen/lijst.js';
import { klaar } from './schermen/klaar.js';
import { geschiedenis, toevoegen } from './schermen/geschiedenis.js';
import { voortgang, oefvoortgang } from './schermen/voortgang.js';
import { installeren } from './schermen/installeren.js';
import { uitleg } from './schermen/uitleg.js';
import { detail } from './schermen/detail.js';
import { instellingen } from './schermen/instellingen.js';
import { schema } from './schermen/schema.js';
import { sessie, kies, doel } from './schermen/sessie.js';
import { programma, week, weekkopie, weekkies } from './schermen/programma.js';
import { oefeningform } from './schermen/oefeningform.js';
import { wissel } from './schermen/wissel.js';
import { einde } from './schermen/einde.js';
import { ongedaan } from './schermen/ongedaan.js';
import { los, voorbereiden } from './schermen/los.js';

const SCHERMEN = { start, vandaag, sessies, oefening, lijst, klaar, geschiedenis, toevoegen, detail, voortgang, oefvoortgang, instellingen, schema, programma, week, weekkopie, weekkies, sessie, kies, doel, oefeningform, ongedaan, wissel, einde, los, voorbereiden, uitleg, installeren };
// Waar de terugknop heen gaat. De startpagina is altijd het begin, ook tijdens een workout (E52).
const OUDER = { vandaag: 'start', sessies: () => (app.nu() ? 'vandaag' : 'start'), geschiedenis: 'start', klaar: 'start', toevoegen: 'geschiedenis', detail: () => app.detailVan, voortgang: 'start', oefvoortgang: 'voortgang', instellingen: 'start', uitleg: () => (app.isLeeg() ? 'start' : 'instellingen'), ongedaan: 'instellingen', lijst: 'start', oefening: 'lijst',
  schema: 'start', programma: 'schema', week: 'programma', weekkopie: 'week', weekkies: () => (app.kiesVoor.soort === 'overal' ? 'sessie' : 'week'), sessie: () => app.sessieVan, kies: 'sessie', doel: 'sessie', oefeningform: () => (app.formVan === 'kies' && !app.keuzeOefeningen().length ? 'sessie' : app.formVan), wissel: () => app.wisselVan, einde: 'start', los: () => app.losUit, voorbereiden: 'los' };
// Programma aanpassen heeft een eigen kleur (E42).
const AANPASSEN = ['schema', 'programma', 'week', 'weekkopie', 'weekkies', 'sessie', 'kies', 'doel', 'oefeningform'];
const app = {
  scherm: 'start',
  workouts: [],
  oefeningen: new Map(), sessies: new Map(), programma: null, // alles wat de gebruiker zelf samenstelt, op id
  workout: null,       // de workout die bezig is
  gekozen: null,       // zelf gekozen plek in het programma
  keuze: null,         // id van de plek die aangeduid is in Kies een sessie
  corrigeer: null,     // nummer van de set die aangepast wordt
  laatste: null,       // laatst bewaarde set, om meteen te corrigeren
  detail: null,        // de workout die bekeken of toegevoegd wordt
  detailVan: 'geschiedenis', // of 'voortgang': geopend vanuit de kalender
  voortgangOefening: null, voortgangSoort: '1rm', // de bekeken oefening, en wat haar grafiek toont: '1rm' of 'gewicht'
  maand: null, rol: 0, // de maand in de kalender, en hoever Voortgang gescrold was
  sessieId: null, oefeningId: null, weekId: null, // wat in Schema open staat
  sessieVan: 'schema', // of 'weekkies': een nieuwe sessie die meteen in een week komt
  kiesVoor: null,      // waarvoor je een sessie kiest: { soort: 'toevoegen' | 'vervangen' | 'overal', plek?, sessie? }
  formVan: 'schema', nieuweNaam: '', // of 'kies': een nieuwe oefening die meteen in een sessie komt
  wisselId: null, wisselVan: 'lijst', // de oefening die gewisseld wordt, of null om er één toe te voegen
  later: null,         // de ronde waarvoor je Later kiezen koos
  los: null, losUit: 'start',         // losse sessie die klaarstaat, en vanwaar je ze kiest: 'start' of 'sessies'
  form: null,          // { gewijzigd(), bewaar() } van een scherm met een formulier
  stappen: [], melding: null, // wat ongedaan gemaakt kan worden, en de balk onderaan
  laatsteBackup: null, offline: null, beschermd: false,
  geluid: true, toonGeluid: !kanTrillen(),
  metUitvoering: false, // of je de uitvoering bijhoudt (E51)
};
if (TEST) document.documentElement.classList.add('test');
let opslag, probeerUpdate = () => {};

// ---- Afgeleide gegevens ----
/** De lopende workout of de plek die nu aan de beurt is; beide hebben sessie, week, nr en plek. */
app.nu = () => app.workout ?? (app.scherm === 'voorbereiden' ? { sessie: app.los, week: null, nr: null, plek: null } : null) ?? app.gekozen ?? volgendePlek(app.programma, app.workouts);
app.plan = (sessie) => oefeningenVoor(app.sessies.get(sessie), app.oefeningen);
app.lijst = () => metWissels(inVolgorde(app.workouts, app.plan(app.nu().sessie), app.sessies.get(app.nu().sessie)?.herschikt), app.workout ?? {}, app.oefeningen);
/** Huidige naam van een workout of plek; een hernoemde sessie heet overal zo (D3). */
app.sessieNaam = (w) => app.sessies.get(w.sessie)?.naam ?? w.naam;
app.oefeningNaam = (x) => app.oefeningen.get(x.id)?.naam ?? x.naam;
app.voorstel = (oef) => voorstel(app.workouts, oef, Infinity, app.metUitvoering);
/** Wat er te kiezen valt voor de volgende keer (E58), of null. Niet bij een oefening die alleen voor vandaag is. */
app.gewichtKeuze = (oef) => {
  const x = app.workout?.oefeningen.find((y) => y.id === oef.id), gewichten = keuzeGewichten(x);
  if (!gewichten.length || !oef.sessie || oef.lichaamsgewicht || !app.isKlaar(oef)) return null;
  return { gewichten, waarde: x.volgende ?? null, anders: zonderKeuze(app.workout, x, oef, app.metUitvoering) };
};
app.uitvoeringVan = (id) => app.workout?.oefeningen.find((x) => x.id === id)?.uitvoering ?? null;
app.setsVan = (id) => app.workout?.oefeningen.find((x) => x.id === id)?.sets ?? [];
app.isKlaar = (oef) => app.setsVan(oef.id).length >= oef.sets;
const opNaam = (l) => l.filter((x) => !x.verwijderd).sort((a, b) => a.naam.localeCompare(b.naam, 'nl'));
app.keuzeSessies = () => opNaam([...app.sessies.values()]);
app.keuzeOefeningen = () => opNaam([...app.oefeningen.values()]);
app.sessiesMet = (id) => app.keuzeSessies().filter((s) => s.oefeningen.some((x) => x.id === id));
/** Kan deze sessie gedaan worden? Niet als ze verwijderd of leeg is. */
app.bruikbaar = (id) => { const s = app.sessies.get(id); return !!s && !s.verwijderd && s.oefeningen.length > 0; };
/** Nummer van de week die open staat, of 0 als ze niet meer bestaat. */
app.weekNr = () => (app.programma?.weken.findIndex((w) => w.id === app.weekId) ?? -1) + 1;
app.huidigeSessie = () => app.sessies.get(app.sessieId);
app.voortgang = () => programmaVoortgang(app.programma, app.workouts);
app.isAfgelopen = () => isAfgelopen(app.voortgang());
/** Verandert er iets aan de ronde, dan stelt de app de vraag opnieuw. */
const rondeSleutel = () => { const v = app.voortgang(); return [app.programma?.weken[0]?.id, v.totaal, v.gedaan].join(); };
app.isLater = () => app.later === rondeSleutel();
/** Plekken waar een sessie nog open of overgeslagen staat. */
app.gepland = (id) => app.voortgang().plekken.filter((p) => p.sessie === id && !p.gedaan);
/** Aantal workouts met resultaten van een oefening. */
app.resultaten = (id) => app.workouts.filter((w) => w.oefeningen.some((x) => x.id === id && x.sets.length)).length;
app.isLeeg = () => !app.workouts.length && !app.oefeningen.size && !app.sessies.size && !app.programma;
app.actief = () => app.lijst().find((x) => x.id === app.workout?.actief) ?? null;

// ---- Tonen en navigeren ----
/** Waar de app opent: in de workout die bezig is, en anders op de startpagina. */
const begin = () => (app.workout ? 'lijst' : 'start');
const diep = () => history.state?.diep ?? 0;
let ruimtOp = false;
/** Van dit scherm terug naar het begin, bijvoorbeeld [detail, geschiedenis, start]. */
function pad(scherm) {
  const p = [scherm];
  while (OUDER[p.at(-1)]) { const o = OUDER[p.at(-1)]; p.push(typeof o === 'function' ? o() : o); }
  return p.at(-1) === 'start' ? p : ['start'];
}
export function toon(scherm = app.scherm) {
  const nieuw = scherm !== app.scherm, was = app.scherm;
  if (nieuw && was === 'voortgang') app.rol = scrollY;
  app.scherm = scherm;
  app.form = null;
  const vervallen = scherm === 'start' && laatVervallen();
  // De balk met Ongedaan maken blijft staan tot je naar een ander scherm gaat.
  if (nieuw && !app.melding?.vers) app.melding = null;
  houdWakker(!!app.workout);
  document.getElementById('app').replaceChildren(...SCHERMEN[scherm](app).filter(Boolean));
  const maak = AANPASSEN.includes(scherm);
  document.querySelector('#app > header').classList.toggle('maak', maak);
  document.querySelector('meta[name=theme-color]').content = maak ? '#23407f' : '#23262e';
  toonMelding();
  // Terug uit een oefening of training: verder waar je in de lange lijst was.
  if (nieuw) { scrollTo(0, scherm === 'voortgang' && ['oefvoortgang', 'detail'].includes(was) ? app.rol : 0); document.querySelector('h1')?.focus({ preventScroll: true }); }
  const hoort = pad(scherm).length - 1;
  for (let d = diep() + 1; d <= hoort; d++) history.pushState({ diep: d }, '');
  // Staat dit scherm hoger dan het vorige, zoals bij het starten van een workout, dan vervallen de plaatsen ertussen. Anders lijkt de terugknop niets te doen.
  if (diep() > hoort && !ruimtOp) { ruimtOp = true; history.go(hoort - diep()); }
  if (vervallen) vervallen.then(() => probeerUpdate(), meldFout); else if (scherm === 'start') probeerUpdate();
}
app.toon = toon;
/** Een workout waarin nog niets gebeurd is, vervalt zodra je naar de startpagina gaat (E52). Geeft de belofte van het wissen, of null. */
function laatVervallen() {
  const w = app.workout;
  if (!w || w.oefeningen.length || Object.keys(w.wissels ?? {}).length || w.extra?.length) return null;
  Object.assign(app, { workout: null, laatste: null, corrigeer: null, workouts: app.workouts.filter((x) => x.id !== w.id) });
  // Koos je zelf een andere sessie, dan blijft die klaarstaan.
  app.gekozen = app.voortgang().plekken.find((p) => p.plek === w.plek && !p.overgeslagen && app.bruikbaar(p.sessie)) ?? null;
  return opslag.workouts.verwijder(w.id);
}
function toonMelding() {
  document.querySelector('.ongedaan')?.remove();
  const m = app.melding;
  if (!m) return;
  m.vers = false;
  const balk = h('div.ongedaan', { role: 'status' }, h('span', {}, m.tekst), m.knop && h('button.link', { type: 'button', onclick: app.maakOngedaan }, 'Ongedaan maken'));
  let onder = document.querySelector('#app > .onder');
  if (!onder) { onder = h('div.onder'); document.getElementById('app').append(onder); }
  onder.prepend(balk);
}
/** Naar een scherm dat hoger ligt, zodat de terugknop van Android blijft kloppen. */
function terugNaar(doel) {
  const p = pad(app.scherm), i = p.indexOf(doel);
  if (i < 0) return toon(doel);
  const stappen = diep() - (p.length - 1 - i);
  if (i > 0 && stappen > 0) history.go(-stappen); else toon(doel);
}
/** Voert `doe` uit, maar vraagt eerst wat er met een gewijzigd formulier moet gebeuren (A10). */
app.verlaat = async (doe) => {
  if (!app.form?.gewijzigd()) return doe();
  const k = await kiesUit('Wijzigingen bewaren?', 'Je hebt iets ingevuld dat nog niet bewaard is.', [['Bewaren', 'ja', true], ['Niet bewaren', 'nee'], ['Verder invullen', null]]);
  if (k === 'ja') await app.form.bewaar(); // het formulier gaat zelf terug, of toont wat er fout is
  if (k === 'nee') { app.form = null; doe(); }
};
app.terug = () => app.verlaat(() => { const p = pad(app.scherm); terugNaar(p[1] ?? p[0]); });
history.scrollRestoration = 'manual'; // de app zet het scherm zelf op de juiste plaats
addEventListener('popstate', () => {
  if (ruimtOp) { ruimtOp = false; if (diep() === pad(app.scherm).length - 1) return; }
  const p = pad(app.scherm);
  const venster = document.querySelector('dialog[open]');
  if (venster || app.form?.gewijzigd()) {
    // De telefoon ging al terug. Zet dat recht; sluit eerst een open venster, of vraag of je wilt bewaren.
    for (let d = diep() + 1; d < p.length; d++) history.pushState({ diep: d }, '');
    if (venster) venster.close(); else app.terug();
    return;
  }
  app.corrigeer = null;
  toon(p[Math.max(0, p.length - 1 - diep())]);
});

// ---- Bewaren ----
let bezig = false;
/** Voert één actie tegelijk uit en toont een fout in plaats van stil te mislukken. */
const actie = (doe, bijVol = () => []) => async (...a) => {
  if (bezig) return;
  bezig = true;
  try { await doe(...a); } catch (e) { if (isVol(e)) console.warn(e); else console.error(e); await meldFout(e, ...bijVol()); } finally { bezig = false; }
  vraagBlijvend();
};
const nu = () => isoLokaal(new Date());
/** Eerst bewaren, dan pas tonen: wat je ziet, staat ook echt op de telefoon. */
async function bewaarWorkout(wijzig) {
  const w = structuredClone(app.workout);
  wijzig(w);
  await opslag.workouts.bewaar(w);
  zetWorkout(w);
}
/** Ook in de lijst, want een back-up tijdens de training neemt haar mee (E54). */
function zetWorkout(w) { app.workout = w; app.workouts = [...app.workouts.filter((x) => x.id !== w.id), w]; }

// ---- Acties ----
app.openKeuze = () => { app.keuze = null; toon('sessies'); };
app.kiesPlek = (p) => { app.keuze = p.plek; toon(); };
app.doePlek = (p) => { app.gekozen = p; terugNaar('vandaag'); };
app.slaOver = actie(async (p) => {
  await wijzigProgramma(zetOvergeslagen(app.programma, p.plek, true), `${app.sessieNaam(p)} in week ${p.week} overgeslagen`);
  app.gekozen = null;
  terugNaar(app.nu() ? 'vandaag' : 'start');
});
app.openWeer = actie(async (p) => {
  await wijzigProgramma(zetOvergeslagen(app.programma, p.plek, false), `${app.sessieNaam(p)} in week ${p.week} weer geopend`);
  app.keuze = p.plek;
  toon();
});

app.start = actie(async (id) => {
  if (!app.workout) {
    const { sessie, week, nr, plek } = app.nu();
    const w = { id: crypto.randomUUID(), sessie, naam: app.sessieNaam({ sessie }), programma: plek ? app.programma.naam : null, week, nr, plek, status: 'bezig', start: nu(), einde: null, actief: id, oefeningen: [] };
    await opslag.workouts.bewaar(w);
    zetWorkout(w); app.gekozen = null; app.stappen = []; app.melding = null;
  } else await bewaarWorkout((w) => { w.actief = id; });
  app.corrigeer = null;
  toon('oefening');
});

app.bewaarSet = actie(async ({ gewicht, reps }) => {
  const oef = app.actief(), nr = app.corrigeer;
  await bewaarWorkout((w) => {
    let x = w.oefeningen.find((y) => y.id === oef.id);
    if (!x) w.oefeningen.push(x = uitvoering(oef));
    if (nr === null) x.sets.push({ gewicht, reps, tijd: nu() });
    else Object.assign(x.sets[nr], { gewicht, reps });
    zetVolgende(x);
    // Tussen de oefeningen van een superset en na de allerlaatste set is er geen rust (E8).
    if (nr !== null) return;
    const aantalVan = (y) => w.oefeningen.find((z) => z.id === y.id)?.sets.length ?? 0, over = (y) => aantalVan(y) < y.sets;
    const lijst = app.lijst(), paar = oef.superset ? lijst.filter((y) => y.superset === oef.superset) : [oef];
    // Eerst de andere van het koppel bijbenen; daarna rust, en weer verder met de eerste.
    const naarPartner = paar.find((y) => y.id !== oef.id && over(y) && aantalVan(y) < x.sets.length);
    w.actief = (naarPartner ?? paar.find(over))?.id ?? null;
    const { rustSec } = paar.at(-1);
    w.rust = naarPartner || !rustSec || !lijst.some(over) ? null : nieuweRust(rustSec);
  });
  app.corrigeer = null;
  if (nr === null) app.laatste = { id: oef.id, naam: oef.naam, nr: app.setsVan(oef.id).length - 1 };
  else return toon();
  if (!app.workout.actief) return app.terug();
  toon();
  scrollTo(0, 0);
}, () => (app.corrigeer === null ? ['Deze set is niet bewaard.', 'tik opnieuw op Set klaar'] : ['De set is niet gewijzigd.']));

// ---- Wisselen en toevoegen, alleen voor deze workout (E31) ----
app.openWissel = (id) => { app.wisselId = id; app.wisselVan = id && app.scherm === 'oefening' ? 'oefening' : 'lijst'; toon('wissel'); };
app.kiesWissel = actie(async () => {
  const id = await kiesUit('Welke oefening wisselen?', 'Dat kan zolang je er nog geen set van bewaard hebt.', [...app.lijst().filter((x) => !app.setsVan(x.id).length).map((x) => [x.naam, x.id]), ['Terug', null]]);
  if (id) app.openWissel(id);
});
/** Zet oefening `id` in de workout, in de plaats van `app.wisselId` of als extra. */
app.neemOefening = actie(async (id) => {
  const oud = app.lijst().find((x) => x.id === app.wisselId), { naam } = app.oefeningen.get(id);
  await bewaarWorkout((w) => {
    const extra = w.extra ?? [];
    if (!oud) w.extra = [...extra, id];
    else if (oud.extra) w.extra = extra.map((x) => (x === oud.id ? id : x));
    else {
      const plaats = oud.voor ?? oud.id;
      w.wissels = { ...w.wissels, [plaats]: id };
      if (plaats === id) delete w.wissels[id]; // terug naar de eigen oefening
    }
    if (oud && w.actief === oud.id) w.actief = id;
  });
  app.melding = { tekst: oud ? `${oud.naam} gewisseld voor ${naam}` : `${naam} toegevoegd voor vandaag`, vers: true };
  terugNaar(app.wisselVan);
});
app.haalExtraWeg = actie(async () => {
  const id = app.wisselId;
  await bewaarWorkout((w) => { w.extra = w.extra.filter((x) => x !== id); if (w.actief === id) w.actief = null; });
  terugNaar('lijst');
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
    zetVolgende(x);
    if (!x.sets.length) w.oefeningen = w.oefeningen.filter((y) => y !== x);
  });
  app.corrigeer = null; app.laatste = null;
  toon();
});

/** Zet of wist het oordeel over de uitvoering, tijdens de training (E48). */
app.beoordeel = actie(async (id, k) => {
  await bewaarWorkout((w) => zetUitvoering(w.oefeningen.find((x) => x.id === id), k));
  toon();
});

/** Zet of wist het gewicht voor de volgende keer, tijdens de training (E58). */
app.kiesVolgende = actie(async (id, g) => {
  await bewaarWorkout((w) => zetVolgende(w.oefeningen.find((x) => x.id === id), g));
  toon();
});

// Zonder opnieuw te tekenen, zodat ingetypte waarden blijven staan.
app.verschuifRust = actie((sec) => bewaarWorkout((w) => { if (w.rust) w.rust = verschuifRust(w.rust, sec); }));
app.slaRustOver = actie(async () => { await bewaarWorkout((w) => { w.rust = null; }); document.querySelector('.rust')?.remove(); });

app.wijzigNotitie = actie(async (id) => {
  const t = await vraagTekst('Notitie bij deze oefening', app.oefeningen.get(id).notitie ?? '');
  if (t === null) return;
  const { notitie, ...oef } = app.oefeningen.get(id);
  if (t) oef.notitie = t;
  await opslag.oefeningen.bewaar(oef);
  app.oefeningen.set(id, oef);
  document.querySelector('[data-notitie]').textContent = t ? `Notitie: ${t}` : 'Nog geen notitie';
});

app.rondAf = actie(async () => {
  const open = app.lijst().filter((x) => !app.isKlaar(x));
  if (!app.workout.oefeningen.length) {
    if (!await vraag('Training annuleren?', 'Je hebt nog geen sets bewaard.', 'Ja, annuleren')) return;
    await opslag.workouts.verwijder(app.workout.id);
    await laad();
    app.laatste = null;
    return toon('start');
  } else {
    if (open.length && !await vraag('Nu al afronden?', open.length === 1 ? '1 oefening is nog niet klaar.' : `${open.length} oefeningen zijn nog niet klaar.`, 'Ja, afronden')) return;
    await bewaarWorkout((w) => {
      w.status = 'klaar'; w.einde = nu(); delete w.actief; delete w.rust; delete w.wissels; delete w.extra;
      // Wat niet gedaan is, blijft zichtbaar als oefening zonder sets (E7).
      for (const x of open) if (!x.extra && !w.oefeningen.some((y) => y.id === x.id)) w.oefeningen.push(uitvoering(x));
    });
    app.detail = app.workout;
  }
  await laad();
  app.laatste = null;
  toon('klaar');
});

// ---- Hervatten (E43) ----
const dag = (iso) => isoLokaal(new Date(iso)).slice(0, 10);
/** Alleen je laatste training, en alleen op dezelfde dag; anders klopt de duur niet meer. */
app.dag = dag;
app.kanHervatten = (w) => !app.workout && w.status === 'klaar' && dag(w.start) === dag(Date.now()) && app.sessies.has(w.sessie) && w.oefeningen.every((x) => app.oefeningen.has(x.id)) && !app.isNieuw(w)
  && !app.workouts.some((x) => x.id !== w.id && x.status === 'klaar' && Date.parse(x.start) > Date.parse(w.start));
app.hervat = actie(async () => {
  await wachtrij; // wat je net corrigeerde, moet eerst bewaard zijn
  await laad();
  const w = app.workouts.find((x) => x.id === app.detail.id);
  if (!w || !app.kanHervatten(w)) return void await vraag('Hervatten lukt niet', 'Je kunt alleen je laatste training van vandaag hervatten.', 'Sluiten', null);
  const x = hervatWorkout(w, app.sessies.get(w.sessie));
  await opslag.workouts.bewaar(x);
  Object.assign(app, { workout: x, corrigeer: null, laatste: null, gekozen: null, melding: null });
  await laad();
  toon('lijst');
});

// ---- Geschiedenis ----
app.openVoortgang = () => { app.maand = null; toon('voortgang'); };
app.openEvolutie = (id) => { app.voortgangOefening = id; app.voortgangSoort = '1rm'; toon('oefvoortgang'); };
app.open = (w, van = 'geschiedenis') => { app.detail = w; app.detailVan = van; app.detailSleutel = crypto.randomUUID(); toon('detail'); };
const workoutTekst = (w) => `${app.sessieNaam(w)} van ${datumTekst(w.start)}`;
/** Een oude training wordt pas bewaard als er minstens één set is ingevuld (E12). */
app.voegToe = ({ sessie, week, nr, plek }, start, einde) => {
  app.open({ id: crypto.randomUUID(), sessie, naam: app.sessieNaam({ sessie }), programma: plek ? app.programma.naam : null, week, nr, plek, status: 'klaar', start, einde, oefeningen: app.plan(sessie).map((x) => uitvoering(x)) });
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
      // Alle correcties sinds het openen vormen samen één stap.
      if (app.isNieuw(w)) app.detailNieuw = app.detailSleutel;
      await pas({ tekst: `${workoutTekst(w)} ${app.detailNieuw === app.detailSleutel ? 'toegevoegd' : 'gewijzigd'}`, sleutel: app.detailSleutel, zet: { workouts: [w] } });
      toonMelding();
    }
    app.detail = w;
  });
  wachtrij = taak.catch(() => {});
  return taak;
};
app.verwijder = actie(async (w) => {
  // Zonder deze workout is de plek niet meer gedaan. Ze staat weer open (X9), tenzij de sessie intussen verwijderd of leeg is.
  const plek = app.voortgang().plekken.find((p) => p.plek === w.plek && p.gedaan);
  const vrij = plek && !app.workouts.some((x) => x.id !== w.id && x.plek === w.plek && x.status === 'klaar'), open = vrij && app.bruikbaar(plek.sessie);
  const gevolg = open ? ' De sessie staat daarna weer open in je programma.' : vrij ? ` ${app.sessieNaam(plek)} is niet meer te doen en verdwijnt ook uit week ${plek.week}.` : '';
  if (!await vraag('Training verwijderen?', `Alle sets worden gewist.${gevolg}`, 'Ja, verwijderen')) return;
  await wachtrij;
  const programma = vrij ? [open ? zetOvergeslagen(app.programma, plek.plek, false) : haalPlekkenWeg(app.programma, [plek.plek])] : [];
  await pas({ tekst: `${workoutTekst(w)} verwijderd`, weg: { workouts: [w.id] }, zet: { programma } });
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
const alsBackup = () => maakBackup({ ...app, oefeningen: [...app.oefeningen.values()], sessies: [...app.sessies.values()] });
/** Grootte van alle gegevens in MB (E55). */
app.grootte = () => new Blob([alsBackup()]).size / 1e6;
async function deelBackup() {
  if (!await deel(`${BESTAND}-back-up-${vandaagIso()}.txt`, alsBackup(), 'text/plain')) return false;
  app.laatsteBackup = nu();
  // De back-up zelf is gelukt, ook als er voor de datum geen plaats meer is. Dan komt de herinnering later gewoon terug.
  try { await opslag.instellingen.bewaar('laatsteBackup', app.laatsteBackup); } catch (e) { if (!isVol(e)) throw e; console.warn(e); }
  return true;
}
app.bewaarBackup = actie(async () => { if (await deelBackup()) toon(); });
app.bewaarCsv = actie(() => deel(`${BESTAND}-${vandaagIso()}.csv`, maakCsv(app.workouts, (x) => (x.sessie ? app.sessieNaam(x) : app.oefeningNaam(x))), 'text/csv'));
app.zetTerug = actie(async (bestand) => {
  let b;
  try { b = leesBackup(await bestand.text()); }
  catch (e) { return void await vraag('Terugzetten lukt niet', `${e.message}. Er is niets gewijzigd.`, 'Sluiten', null); }
  const n = (l) => aantal(l.length, 'training', 'trainingen');
  if (!await vraag('Back-up terugzetten?', `De back-up van ${datumTekst(b.gemaakt, true)} bevat ${n(b.workouts)}. Die vervangt alles wat nu in de app staat: ${n(app.workouts)}, je oefeningen, sessies en programma.`, 'Ja, vervangen')) return;
  const { gemaakt, instellingen, ...inhoud } = b;
  await opslag.vervang(inhoud, { tekst: `Back-up van ${datumTekst(b.gemaakt, true)} teruggezet`, tijd: nu(), instellingen: { laatsteBackup: gemaakt, ...instellingen } });
  await laad();
  app.gekozen = null; app.laatste = null;
  await vraag('Back-up teruggezet', `Je hebt nu ${n(app.workouts)} in de app.`, 'Sluiten', null);
  meld(app.stappen.at(-1)?.tekst);
  toon(app.workout ? begin() : app.scherm);
});

/** Alles wissen, met eerst een back-up en een extra bevestiging (E39). */
app.maakLeeg = actie(async () => {
  const k = await kiesUit('App leegmaken?', 'Alles op deze telefoon wordt gewist: je resultaten, oefeningen, sessies en programma. Bewaar eerst een back-up, dan kun je nog terug.', [['Eerst een back-up bewaren', 'back-up', true], ['Verder zonder back-up', 'verder'], ['Terug', null]]);
  if (!k || (k === 'back-up' && !await deelBackup())) return;
  const n = app.workouts.length;
  if (!await kiesUit('Zeker weten?', `${n ? `Je ${n === 1 ? 'workout verdwijnt' : `${n} workouts verdwijnen`}. ` : ''}Dit kun je niet ongedaan maken.`, [['Terug', null, true], ['Ja, alles wissen', 'ja']])) return;
  await opslag.wisAlles();
  await laad();
  Object.assign(app, { gekozen: null, laatste: null, melding: null, detail: null });
  terugNaar('start');
});

// ---- iPhone (E36) ----
app.zonderInstallatie = () => toon(app.workout?.actief ? 'oefening' : begin());
app.zetGeluid = actie(async () => {
  await opslag.instellingen.bewaar('geluid', !app.geluid);
  app.geluid = !app.geluid;
  if (app.geluid) speelGeluid(); // meteen horen hoe het klinkt
  toon();
});
app.zetMetUitvoering = actie(async () => {
  await opslag.instellingen.bewaar('uitvoering', !app.metUitvoering);
  app.metUitvoering = !app.metUitvoering;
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

// ---- Wijzigen en ongedaan maken (E38) ----
const meld = (tekst, extra) => { app.melding = tekst ? { tekst, knop: true, vers: true, ...extra } : null; };
/** Elke wijziging gaat hierlangs, zodat ze altijd ongedaan gemaakt kan worden. */
async function pas(stap, extra) {
  await opslag.pas({ tijd: nu(), ...stap });
  await laad();
  meld(stap.tekst, extra);
}
/** Bestaat wat op het scherm staat nog? Anders het scherm waar je heen moet. */
function geldigScherm() {
  const s = app.huidigeSessie(), sessieOk = s && !s.verwijderd, o = app.oefeningen.get(app.oefeningId);
  if (['sessie', 'kies', 'doel'].includes(app.scherm) && !sessieOk) return 'schema';
  if (app.scherm === 'einde' && !app.isAfgelopen()) return 'start';
  if (app.scherm === 'vandaag' && !app.nu()) return 'start';
  if (['programma', 'week', 'weekkopie', 'weekkies', 'sessies'].includes(app.scherm) && !app.programma) return app.scherm === 'sessies' ? 'start' : 'schema';
  if (['week', 'weekkopie', 'weekkies'].includes(app.scherm) && !app.weekNr()) return 'programma';
  if (app.scherm === 'sessies') { app.keuze = null; if (!app.voortgang().totaal) return 'start'; }
  if (app.scherm === 'doel' && !s.oefeningen.some((x) => x.id === app.oefeningId)) return 'sessie';
  if (app.scherm === 'oefeningform' && app.oefeningId && (!o || o.verwijderd)) return 'schema';
  if (app.scherm === 'oefvoortgang' && !app.oefeningen.has(app.voortgangOefening)) return 'voortgang';
  if (app.scherm === 'detail') { app.detail = app.workouts.find((w) => w.id === app.detail.id); if (!app.detail) return app.detailVan; app.detailSleutel = crypto.randomUUID(); }
  return app.scherm;
}
app.maakOngedaan = actie(async () => {
  await wachtrij;
  const tekst = await opslag.draaiTerug();
  await laad();
  app.gekozen = null;
  app.melding = { tekst: tekst ? `Teruggedraaid: ${tekst}` : 'Er is niets om ongedaan te maken', vers: true };
  const doel = geldigScherm();
  if (doel === app.scherm) toon(); else terugNaar(doel);
});

// ---- Sessies (E27) ----
app.openSessie = (id, van = 'schema') => { app.sessieId = id; app.sessieVan = van; toon('sessie'); };
const alleSessies = () => [...app.sessies.values()];
const sessieNaamFout = (id) => (naam) => sessieFout({ id, naam, oefeningen: [] }, alleSessies())?.tekst;
const geldtVoor = (id) => { const n = app.gepland(id).filter((p) => !p.overgeslagen).length; return n ? { geldt: `Geldt voor de ${n === 1 ? 'sessie die' : `${n} sessies die`} nog open ${n === 1 ? 'staat' : 'staan'}. Wat je gedaan hebt, verandert niet.` } : {}; };
app.nieuweSessie = actie(async () => {
  const id = crypto.randomUUID(), naam = await vraagNaam('Hoe heet je sessie?', '', MAX.sessieNaam, sessieNaamFout(id));
  if (!naam) return;
  await pas({ tekst: `Sessie ${naam} gemaakt`, zet: { sessies: [{ id, naam, oefeningen: [] }] } });
  app.openSessie(id, app.scherm === 'weekkies' ? 'weekkies' : 'schema');
});
app.hernoemSessie = actie(async () => {
  const s = app.huidigeSessie(), naam = await vraagNaam('Naam wijzigen', s.naam, MAX.sessieNaam, sessieNaamFout(s.id));
  if (!naam || naam === s.naam) return;
  await pas({ tekst: `${s.naam} heet nu ${naam}`, zet: { sessies: [{ ...s, naam }] } });
  toon();
});
app.kopieerSessie = actie(async () => {
  const s = app.huidigeSessie(), id = crypto.randomUUID();
  const vrij = (n) => { const eind = n === 1 ? ' kopie' : ` kopie ${n}`, naam = s.naam.slice(0, MAX.sessieNaam - eind.length) + eind; return sessieNaamFout(id)(naam) ? vrij(n + 1) : naam; };
  const naam = await vraagNaam('Hoe heet de kopie?', vrij(1), MAX.sessieNaam, sessieNaamFout(id));
  if (!naam) return;
  // De kopie begint waar het origineel nu staat, niet opnieuw van onderaf (C10).
  const nuGewicht = new Map(app.plan(s.id).map((x) => [x.id, app.voorstel(x).gewicht]));
  const oefeningen = s.oefeningen.map((x) => ({ ...x, startgewicht: nuGewicht.get(x.id) ?? x.startgewicht }));
  await pas({ tekst: `${s.naam} gekopieerd naar ${naam}`, zet: { sessies: [{ id, naam, oefeningen }] } });
  app.openSessie(id, app.sessieVan);
});
app.verwijderSessie = actie(async () => {
  const s = app.huidigeSessie(), open = app.gepland(s.id), n = app.workouts.filter((w) => w.sessie === s.id).length;
  if (open.length) {
    const ander = app.keuzeSessies().some((x) => x.id !== s.id && app.bruikbaar(x.id)), waar = wekenTekst(open.map((p) => p.week));
    const k = await kiesUit(`${s.naam} kan nog niet weg`, `Deze sessie staat nog in je programma, in ${waar}. Haal ze daar eerst weg.`, [ander && ['Vervangen door een andere sessie', 'vervang'], ['Overal weghalen', 'weg'], ['Sluiten', null]].filter(Boolean));
    if (k === 'vervang') app.kiesVoorWeek({ soort: 'overal', sessie: s.id });
    if (k === 'weg' && await wijzigProgramma(haalPlekkenWeg(app.programma, open.map((p) => p.plek)), `${s.naam} uit ${waar} gehaald`)) toon();
    return;
  }
  if (!await vraag(`${s.naam} verwijderen?`, n ? `Je ${n === 1 ? 'workout blijft' : `${n} workouts blijven`} in Geschiedenis. De oefeningen blijven bestaan.` : 'De oefeningen blijven bestaan.', 'Ja, verwijderen')) return;
  await pas({ tekst: `${s.naam} verwijderd`, ...(n ? { zet: { sessies: [{ ...s, verwijderd: true }] } } : { weg: { sessies: [s.id] } }) });
  terugNaar(app.sessieVan);
});

// ---- Programma en weken (E28, E35) ----
/** Bewaart een gewijzigd programma. Geeft false, met uitleg, als het niet mag. */
async function wijzigProgramma(p, tekst, weg = []) {
  const gedaan = new Set(app.workouts.filter((w) => w.status === 'klaar').map((w) => w.plek));
  const f = programmaFout(p, alleSessies(), (id) => gedaan.has(id));
  if (f) { await vraag('Dat lukt niet', `${f.tekst}.`, 'Sluiten', null); return false; }
  await pas({ tekst, zet: { programma: [p] }, weg: { programma: weg } });
  return true;
}
const programmaNaamFout = (naam) => programmaFout({ naam, weken: [] })?.tekst;
const gedaanIn = (plekIds) => app.workouts.filter((w) => w.status === 'klaar' && plekIds.has(w.plek)).length;
const blijven = (n, verder = '') => (n === 1 ? `Je gedane workout blijft in Geschiedenis${verder && `, maar telt ${verder}`}.` : `Je ${n} gedane workouts blijven in Geschiedenis${verder && `, maar tellen ${verder}`}.`);
app.openWeek = (id) => { app.weekId = id; toon('week'); };
/** Is de ronde nog bezig, dan vraagt de app bevestiging (F7). */
const stopRonde = async (titel, ja) => {
  const v = app.voortgang(), open = v.totaal - v.gedaan - v.overgeslagen;
  return vraag(titel, `${open ? `Er ${open === 1 ? 'staat nog 1 sessie' : `staan nog ${open} sessies`} open. ` : ''}De teller begint opnieuw bij 0. Je workouts en gewichten blijven.`, ja);
};
app.herhaal = actie(async ({ aanpassen, vraagEerst } = {}) => {
  const p = app.programma;
  if (vraagEerst && !await stopRonde(`${p.naam} opnieuw beginnen?`, 'Ja, opnieuw beginnen')) return;
  if (!await wijzigProgramma(nieuweRonde(p, app.bruikbaar), `${p.naam} opnieuw begonnen`)) return;
  app.gekozen = null;
  if (aanpassen) toon('programma'); else if (vraagEerst) toon(); else terugNaar('start');
});
app.kiesLater = actie(async () => {
  const later = rondeSleutel();
  await opslag.instellingen.bewaar('later', later);
  app.later = later;
  terugNaar('start');
});
app.maakProgramma = actie(async () => {
  const oud = app.programma;
  if (oud && !app.isAfgelopen() && !await stopRonde('Nieuw programma beginnen?', 'Ja, nieuw programma')) return;
  const naam = await vraagNaam('Hoe heet je programma?', '', MAX.programmaNaam, programmaNaamFout);
  if (!naam) return;
  const p = nieuwProgramma(naam);
  if (await wijzigProgramma(p, `Programma ${naam} gemaakt`, oud ? [oud.id] : [])) app.openWeek(p.weken[0].id);
});
app.hernoemProgramma = actie(async () => {
  const p = app.programma, naam = await vraagNaam('Naam wijzigen', p.naam, MAX.programmaNaam, programmaNaamFout);
  if (naam && naam !== p.naam && await wijzigProgramma({ ...p, naam }, `${p.naam} heet nu ${naam}`)) toon();
});
app.verwijderProgramma = actie(async () => {
  const p = app.programma, n = app.workouts.length, w = p.weken.length;
  const weg = w === 1 ? 'De week en de teller verdwijnen.' : w ? `De ${w} weken en de teller verdwijnen.` : 'Het programma verdwijnt.';
  if (!await vraag(`${p.naam} verwijderen?`, `${weg} ${n ? `Je ${n === 1 ? 'workout' : `${n} workouts`}, je oefeningen en je sessies` : 'Je oefeningen en sessies'} blijven.`, 'Ja, verwijderen')) return;
  await pas({ tekst: `Programma ${p.naam} verwijderd`, weg: { programma: [p.id] } });
  terugNaar('schema');
});
app.voegWeekToe = actie(async () => {
  const p = voegWeekToe(app.programma);
  if (await wijzigProgramma(p, `Week ${p.weken.length} toegevoegd`)) app.openWeek(p.weken.at(-1).id);
});
app.kopieerWeek = actie(async (keer) => {
  const p = kopieerWeek(app.programma, app.weekId, keer, app.bruikbaar);
  if (await wijzigProgramma(p, `Week ${app.weekNr()} ${keer === 1 ? 'gekopieerd' : `${keer} keer gekopieerd`}`)) terugNaar('programma');
});
app.verplaatsWeek = actie(async (richting) => {
  const nr = app.weekNr();
  if (await wijzigProgramma(verplaatsWeek(app.programma, app.weekId, richting), `Week ${nr} is nu week ${nr + richting}`)) toon();
});
app.verwijderWeek = actie(async () => {
  const nr = app.weekNr(), w = app.programma.weken[nr - 1], n = gedaanIn(new Set(w.plekken.map((x) => x.id)));
  const tekst = [n ? blijven(n) : 'Je sessies blijven bestaan.', nr < app.programma.weken.length && 'De weken erna schuiven op.'].filter(Boolean).join(' ');
  if (!await vraag(`Week ${nr} verwijderen?`, tekst, 'Ja, verwijderen')) return;
  if (await wijzigProgramma(haalWeekWeg(app.programma, w.id), `Week ${nr} verwijderd`)) terugNaar('programma');
});
app.kiesVoorWeek = (voor) => { app.kiesVoor = voor; toon('weekkies'); };
app.kiesSessie = actie(async (id) => {
  const { soort, plek, sessie } = app.kiesVoor, naam = app.sessies.get(id).naam, nr = app.weekNr(), p = app.programma;
  if (soort === 'toevoegen') { if (await wijzigProgramma(voegPlekToe(p, app.weekId, id), `${naam} toegevoegd aan week ${nr}`)) terugNaar('week'); return; }
  const ids = soort === 'overal' ? app.gepland(sessie).map((x) => x.plek) : [plek], waar = app.voortgang().plekken.filter((x) => ids.includes(x.plek));
  if (await wijzigProgramma(vervangSessie(p, ids, id), `${app.sessieNaam(waar[0])} vervangen door ${naam} in ${wekenTekst(waar.map((x) => x.week))}`)) terugNaar(soort === 'overal' ? 'sessie' : 'week');
});
/** Wat je met één geplande sessie kunt doen. Een gedane sessie kan niet vervangen worden (D7). */
app.wijzigPlek = actie(async (id) => {
  const alle = app.voortgang().plekken, x = alle.find((y) => y.plek === id), naam = app.sessieNaam(x), laatste = !alle.some((y) => y.week === x.week && y.nr > x.nr);
  const k = await kiesUit(`${naam}, sessie ${x.nr}`, x.gedaan ? 'Deze sessie is gedaan. Je kunt ze niet meer vervangen.' : x.overgeslagen ? 'Deze sessie is overgeslagen. Weer openen doe je bij het trainen.' : 'Deze sessie staat open.', [
    !x.gedaan && ['Vervangen', 'vervang'],
    x.nr > 1 && ['Omhoog', 'omhoog'], !laatste && ['Omlaag', 'omlaag'], ['Uit de week halen', 'weg'], ['Sluiten', null]].filter(Boolean));
  if (!k) return;
  if (k === 'vervang') return app.kiesVoorWeek({ soort: 'vervangen', plek: id });
  if (k === 'weg' && x.gedaan && !await vraag(`${naam} uit week ${x.week} halen?`, blijven(gedaanIn(new Set([id])), 'niet meer mee in je programma'), 'Ja, weghalen')) return;
  const [p, tekst] = {
    omhoog: () => [verplaatsPlek(app.programma, id, -1), `${naam} omhoog gezet in week ${x.week}`], omlaag: () => [verplaatsPlek(app.programma, id, 1), `${naam} omlaag gezet in week ${x.week}`],
    weg: () => [haalPlekkenWeg(app.programma, [id]), `${naam} uit week ${x.week} gehaald`],
  }[k]();
  if (await wijzigProgramma(p, tekst)) toon();
});

// ---- Oefeningen in een sessie ----
/** Bestaat er nog geen enkele oefening, dan opent meteen het formulier voor een nieuwe (A2). */
app.kiesOefening = () => { if (app.keuzeOefeningen().length) toon('kies'); else app.openOefening(null, '', 'kies'); };
app.voegOefeningToe = actie(async (id) => {
  const s = app.huidigeSessie(), oef = app.oefeningen.get(id), nieuw = voegOefeningToe(s, oef);
  const f = sessieFout(nieuw, alleSessies(), [...app.oefeningen.values()]);
  if (f) return void await vraag('Toevoegen lukt niet', `${f.tekst}.`, 'Sluiten', null);
  await pas({ tekst: `${oef.naam} toegevoegd aan ${s.naam}`, zet: { sessies: [nieuw] } }, geldtVoor(s.id));
  terugNaar('sessie');
});
app.openDoel = (id) => { app.oefeningId = id; toon('doel'); };
/** Bewaart sets, reps, gewicht en rust; `verder` is een extra wijziging van plaats of superset. */
app.bewaarDoel = actie(async (rij, verder) => {
  const s = app.huidigeSessie(), was = s.oefeningen.find((x) => x.id === rij.id), naam = app.oefeningen.get(rij.id).naam;
  const anders = Object.keys(rij).filter((k) => rij[k] !== was[k]);
  let nieuw = { ...s, oefeningen: s.oefeningen.map((x) => (x.id === rij.id ? rij : x)) };
  if (verder === 'omhoog' || verder === 'omlaag') nieuw = verplaats(nieuw, rij.id, verder === 'omhoog' ? -1 : 1, nu());
  if (verder === 'koppel') nieuw = koppel(nieuw, rij.id);
  if (verder === 'los') nieuw = maakLos(nieuw, rij.id);
  if (anders.length || verder) {
    const tekst = verder ? { omhoog: `${naam} omhoog gezet`, omlaag: `${naam} omlaag gezet`, koppel: `Superset met ${naam} gemaakt`, los: `Superset met ${naam} losgemaakt` }[verder]
      : anders.length === 1 && anders[0] === 'sets' ? `${naam}: ${was.sets} → ${rij.sets} sets` : `${naam} gewijzigd in ${s.naam}`;
    await pas({ tekst, zet: { sessies: [nieuw] } }, geldtVoor(s.id));
  }
  app.form = null;
  if (verder) toon(); else terugNaar('sessie');
});
app.haalUitSessie = actie(async () => {
  const s = app.huidigeSessie(), oef = app.oefeningen.get(app.oefeningId), open = app.gepland(s.id);
  if (s.oefeningen.length === 1 && open.length) return void await vraag(`${oef.naam} kan nog niet weg`, `${s.naam} staat nog in je programma, in ${wekenTekst(open.map((p) => p.week))}, en moet daar minstens één oefening hebben. Voeg eerst een andere toe.`, 'Sluiten', null);
  app.form = null;
  await pas({ tekst: `${oef.naam} uit ${s.naam} gehaald`, zet: { sessies: [haalOefeningWeg(s, oef.id)] } }, geldtVoor(s.id));
  terugNaar('sessie');
});

// ---- Oefeningen (E26) ----
app.openOefening = (id, naam = '', van = app.scherm === 'kies' ? 'kies' : 'schema') => { app.formVan = van; app.oefeningId = id; app.nieuweNaam = naam; toon('oefeningform'); };
app.bewaarOefening = actie(async (o) => {
  const was = app.oefeningen.get(o.id), s = app.formVan === 'kies' ? app.huidigeSessie() : null;
  const klaar = async (oef, tekst, sessies = []) => {
    await pas({ tekst: s ? `${oef.naam} toegevoegd aan ${s.naam}` : tekst, zet: { oefeningen: [oef], sessies: s ? [voegOefeningToe(s, oef)] : sessies } }, s ? geldtVoor(s.id) : {});
    app.form = null;
    terugNaar(s ? 'sessie' : 'schema');
  };
  if (!was) {
    // Een verwijderde oefening met resultaten kun je terughalen, zodat je grafiek doorloopt (X3).
    const oud = [...app.oefeningen.values()].find((x) => x.verwijderd && zelfdeNaam(x.naam, o.naam));
    const n = oud && app.resultaten(oud.id);
    const k = n ? await kiesUit(`${oud.naam} terughalen?`, `Je hebt deze oefening eerder verwijderd. Je ${n === 1 ? 'resultaat' : `${n} resultaten`} in ${oud.eenheid} ${n === 1 ? 'staat' : 'staan'} er nog.`, [['Terughalen', 'oud', true], ['Nieuwe oefening maken', 'nieuw'], ['Terug', null]]) : 'nieuw';
    if (!k) return;
    if (k === 'oud') { const { verwijderd, ...terug } = oud; return klaar(terug, `${oud.naam} teruggehaald`); }
    return klaar({ id: crypto.randomUUID(), ...o }, `${o.naam} gemaakt`);
  }
  // Met of zonder gewicht: dan passen startgewicht en stap in de sessies zich aan.
  const lg = (x) => x.eenheid === 'lichaamsgewicht';
  const sessies = lg(o) === lg(was) ? [] : alleSessies().filter((x) => x.oefeningen.some((y) => y.id === o.id))
    .map((x) => ({ ...x, oefeningen: x.oefeningen.map((y) => (y.id === o.id ? { ...y, startgewicht: null, stap: lg(o) ? 0 : 2.5 } : y)) }));
  return klaar(o, o.naam === was.naam ? `${o.naam} gewijzigd` : `${was.naam} heet nu ${o.naam}`, sessies);
});
app.verwijderOefening = actie(async () => {
  const o = app.oefeningen.get(app.oefeningId), zitIn = app.sessiesMet(o.id), n = app.resultaten(o.id);
  if (zitIn.length) {
    const k = await kiesUit(`${o.naam} kan nog niet weg`, `Ze zit in ${zitIn.length === 1 ? 'een sessie' : `${zitIn.length} sessies`}. Haal ze daar eerst uit.`, [...zitIn.map((s) => [`Open ${s.naam}`, s.id]), ['Sluiten', null]]);
    if (k) { app.form = null; app.openSessie(k); }
    return;
  }
  if (!await vraag(`${o.naam} verwijderen?`, n ? `Je ${n === 1 ? 'resultaat blijft' : `${n} resultaten blijven`} in Geschiedenis en Voortgang.` : 'Ze is nog nergens gebruikt.', 'Ja, verwijderen')) return;
  app.form = null;
  // Verwijst er nog iets naar, dan verdwijnt ze alleen uit de keuzelijst.
  const inGebruik = app.workouts.some((w) => w.oefeningen.some((x) => x.id === o.id)) || alleSessies().some((s) => s.oefeningen.some((x) => x.id === o.id));
  await pas({ tekst: `${o.naam} verwijderd`, ...(inGebruik ? { zet: { oefeningen: [{ ...o, verwijderd: true }] } } : { weg: { oefeningen: [o.id] } }) });
  terugNaar('schema');
});

// ---- Losse sessie (E30) ----
app.openLos = (uit) => { app.losUit = uit; toon('los'); };
app.bereidVoor = (id) => { app.los = id; toon('voorbereiden'); };

// ---- Blijvende opslag (E55) ----
let gevraagd = false;
/** Vraagt de browser om de gegevens niet zelf op te ruimen, zodra er iets te bewaren valt. Stoort nooit. */
async function vraagBlijvend() {
  if (gevraagd || app.beschermd || app.isLeeg()) return;
  gevraagd = true;
  try {
    const s = navigator.storage;
    app.beschermd = await s?.persisted?.() || await s?.persist?.() || false;
  } catch (e) { console.warn('Blijvende opslag vragen lukt niet', e); }
  if (app.beschermd && app.scherm === 'instellingen' && !document.querySelector('dialog')) toon();
}

// ---- Starten ----
async function laad() {
  app.geluid = await opslag.instellingen.lees('geluid') ?? true;
  app.metUitvoering = await opslag.instellingen.lees('uitvoering') ?? false;
  app.later = await opslag.instellingen.lees('later') ?? null;
  const opId = (l) => new Map(l.map((x) => [x.id, x]));
  const [laatsteBackup, workouts, oefeningen, sessies, programma] = await Promise.all([opslag.instellingen.lees('laatsteBackup'), opslag.workouts.alles(), opslag.oefeningen.alles(), opslag.sessies.alles(), opslag.programma.lees()]);
  app.stappen = await opslag.stappen();
  Object.assign(app, { laatsteBackup, workouts, oefeningen: opId(oefeningen), sessies: opId(sessies), programma });
  app.workout = app.workouts.find((w) => w.status === 'bezig') ?? null;
  // Een zelf gekozen plek kan intussen verschoven of verdwenen zijn.
  if (app.gekozen) app.gekozen = app.voortgang().plekken.find((p) => p.plek === app.gekozen.plek && !p.overgeslagen && app.bruikbaar(p.sessie)) ?? null;
}
// Is er intussen iets gewijzigd in een ander venster, toon dan de laatste stand.
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && opslag) { gevraagd = false; vraagBlijvend(); }
  if (document.visibilityState !== 'visible' || !opslag || bezig || document.querySelector('dialog')) return;
  if (app.form?.gewijzigd()) return;
  const stand = () => JSON.stringify([app.workout, app.workouts.length, app.stappen.at(-1)?.id]), was = stand();
  await laad();
  if (stand() !== was) { app.corrigeer = null; app.melding = null; toon(app.workout?.actief ? 'oefening' : begin()); }
});

try {
  opslag = await openOpslag();
  await laad();
  vraagBlijvend();
  if (moetInstalleren() && !app.workout) toon('installeren'); else app.zonderInstallatie();
  startTimer(() => app.workout?.rust, rustVoorbij);
} catch (e) {
  console.error(e);
  document.getElementById('app').textContent = 'De app kan je gegevens niet openen. Er is niets gewist of gewijzigd. Sluit andere vensters van de app en probeer opnieuw.';
}
// Alleen bijwerken op de startpagina, zodat er nooit iets onder je handen verdwijnt (E20).
probeerUpdate = await startOffline(() => !app.workout && app.scherm === 'start' && !document.querySelector('dialog'), (tekst, goed) => {
  app.offline = { tekst, goed };
  const e = document.getElementById('offline');
  if (e) { e.textContent = tekst; e.classList.toggle('goed', goed); }
}) ?? probeerUpdate;
