import { h, getal, setsTekst, setTekst, datumTekst, isoLokaal, aantal, kiesUit, vormTekst } from '../ui.js';
import { programmaVoortgang, oefeningVoortgang, oefeningStand, records, halveKilo, inVolgordeVanTijd } from '../regels.js';
import { grafiek } from '../grafiek.js';

const licht = (oef) => oef.eenheid === 'lichaamsgewicht';
const na = (oef) => (licht(oef) ? 'reps' : oef.eenheid);
const kop = (app, boven, titel, ...rest) => h('header', {}, h('div.rij', {}, h('p.stil', {}, boven), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, titel), ...rest);

function schemaDeel(s) {
  const weken = [...new Set(s.plekken.map((x) => x.week))];
  return h('div.weken', { role: 'img', 'aria-label': `${s.gedaan} van ${s.totaal} sessies gedaan` }, weken.map((w) =>
    h('div', {}, s.plekken.filter((x) => x.week === w).map((x) => h(x.gedaan ? 'i.gedaan' : x.overgeslagen ? 'i.over' : 'i', {})), h('span', {}, String(w)))));
}

/** Eén maand met de trainingsdagen (E47). Maanden zijn 'jjjj-mm', dagen 'jjjj-mm-dd', in de tijd van de telefoon. */
function kalender(app, workouts) {
  const dagVan = (d) => isoLokaal(new Date(d)).slice(0, 10), vandaag = dagVan(Date.now()), laatste = vandaag.slice(0, 7);
  const dagen = new Map();
  for (const w of workouts) { const d = dagVan(w.start); dagen.set(d, [...(dagen.get(d) ?? []), w]); }
  const eerste = [dagVan(workouts[0].start).slice(0, 7), laatste].sort()[0];
  const titel = h('b', { id: 'maand', 'aria-live': 'polite' }), vak = h('div.dagen', {}), tekst = h('p.stil', { id: 'maandtelling' });
  const open = async (l) => {
    const uur = (w) => new Date(w.start).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    const w = l.length === 1 ? l[0] : await kiesUit(datumTekst(l[0].start), `Je trainde ${l.length === 2 ? 'twee' : l.length} keer.`, [...l.map((x) => [`${app.sessieNaam(x)}, ${uur(x)} uur`, x]), ['Sluiten', null]]);
    if (w) app.open(w, 'voortgang');
  };
  const blader = (n) => { const [j, m] = app.maand.split('-').map(Number), d = new Date(j, m - 1 + n, 1); app.maand = isoLokaal(d).slice(0, 7); teken(); };
  const terug = h('button', { type: 'button', 'aria-label': 'Vorige maand', onclick: () => blader(-1) }, '‹');
  const verder = h('button', { type: 'button', 'aria-label': 'Volgende maand', onclick: () => blader(1) }, '›');
  function teken() {
    const [j, m] = app.maand.split('-').map(Number), begin = new Date(j, m - 1, 1), naam = begin.toLocaleDateString('nl-BE', { month: 'long' });
    titel.textContent = `${naam[0].toUpperCase()}${naam.slice(1)} ${j}`;
    terug.disabled = app.maand <= eerste; verder.disabled = app.maand >= laatste;
    let n = 0;
    vak.replaceChildren(...['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d) => h('small', {}, d)), ...Array.from({ length: (begin.getDay() + 6) % 7 }, () => h('span')),
      ...Array.from({ length: new Date(j, m, 0).getDate() }, (_, i) => {
        const dag = `${app.maand}-${String(i + 1).padStart(2, '0')}`, l = dagen.get(dag), eig = { class: dag === vandaag ? 'nu' : null, 'aria-current': dag === vandaag ? 'date' : null };
        n += l?.length ?? 0;
        return l ? h('button', { ...eig, type: 'button', 'aria-label': `${i + 1} ${naam}: ${l.map((w) => app.sessieNaam(w)).join(' en ')}`, onclick: () => open(l) }, String(i + 1)) : h('span', eig, String(i + 1));
      }));
    tekst.textContent = `${n ? aantal(n, 'training', 'trainingen') : 'Geen training'} ${app.maand === laatste ? 'deze maand' : 'in deze maand'}`;
  }
  if (!app.maand || app.maand < eerste || app.maand > laatste) app.maand = laatste;
  teken();
  return h('div.kalender', {}, h('div.rij', {}, terug, titel, verder), vak, tekst);
}

const GROEPEN = [
  ['stil', 'Staat stil', 'Laatste 3 keer niet beter dan daarvoor'],
  ['vooruit', 'Gaat vooruit', 'Je beste geschatte 1RM tegenover de eerste keer'],
  ['vroeg', 'Nog te vroeg', 'Minder dan 4 keer gedaan'],
  ['niet', 'Nog niet gedaan', null],
];
/** Waar ik sta in het schema (E13), mijn trainingsdagen (E47) en alle oefeningen (E45). */
export function voortgang(app) {
  const s = programmaVoortgang(app.programma, app.workouts), workouts = inVolgordeVanTijd(app.workouts);
  const l = [...app.oefeningen.values()].map((oef) => ({ oef, ...oefeningStand(workouts, oef.id, licht(oef)) }))
    .filter((x) => x.keer || !x.oef.verwijderd).sort((a, b) => a.oef.naam.localeCompare(b.oef.naam, 'nl'));
  const rechts = ({ oef, groep, keer, eerste, beste }) => {
    if (groep === 'niet') return null;
    if (groep === 'vroeg') return h('small', {}, `${keer} keer gedaan`);
    const d = licht(oef) ? beste - eerste : eerste ? Math.round((beste / eerste - 1) * 100) : null;
    return d === null ? null : h(groep === 'vooruit' ? 'b.goed' : 'b', {}, `${d > 0 ? '+' : ''}${d}${licht(oef) ? ' reps' : '%'}`);
  };
  const rij = (x) => h('li', {}, h('button', { type: 'button', onclick: () => app.openEvolutie(x.oef.id) },
    h('span', {}, h('b', {}, x.oef.naam), h('small', {}, !x.keer ? x.oef.eenheid : x.keer === 1 ? `${getal(x.naar)} ${na(x.oef)}` : `${getal(x.van)} → ${getal(x.naar)} ${na(x.oef)}`)),
    h('span.rechts', {}, rechts(x))));
  return [
    kop(app, s.totaal ? app.programma.naam : 'Geen programma', s.totaal ? `${s.gedaan} van ${s.totaal} sessies` : 'Voortgang',
      s.overgeslagen > 0 && h('p.stil', {}, `${s.overgeslagen} overgeslagen`), s.totaal > 0 && schemaDeel(s)),
    h('main', {}, !workouts.length ? h('p', {}, 'Na je eerste training zie je hier je trainingsdagen en hoe elke oefening vooruitgaat.')
      : [h('h2', {}, 'Trainingsdagen'), kalender(app, workouts), ...GROEPEN.flatMap(([soort, titel, uitleg]) => {
        const deel = l.filter((x) => x.groep === soort);
        return deel.length ? [h('h2', {}, titel), uitleg && h('p.stil', {}, uitleg), h('ul.lijst', { id: `groep-${soort}` }, deel.map(rij))] : [];
      })]),
  ];
}

/** Eén oefening: geschatte 1RM of gewicht (E44, E14), records (E46) en alle trainingen. */
export function oefvoortgang(app) {
  const oef = app.oefeningen.get(app.voortgangOefening), opReps = licht(oef), v = oefeningVoortgang(app.workouts, oef.id, opReps);
  if (!v.punten.length) return [kop(app, 'Voortgang', oef.naam), h('main', {}, h('p', {}, 'Je hebt deze oefening nog niet gedaan.'))];
  const waar = (p) => `${datumTekst(p.start)}, ${p.week ? `week ${p.week}, ` : ''}${app.sessieNaam(p)}`;
  const meer = v.punten.length > 1, inhoud = h('div', {});
  const teken = () => {
    const rm = !opReps && app.voortgangSoort === '1rm', punten = rm ? v.punten.map((p) => ({ ...p, waarde: p.schatting })) : v.punten;
    const rond = rm ? halveKilo : (x) => x, top = rond(Math.max(...punten.map((p) => p.waarde))), verschil = Math.round((top - rond(punten[0].waarde)) * 100) / 100;
    const punt = h('p.gekozen', { id: 'punt', 'aria-live': 'polite' }), wat = rm ? 'beste schatting' : opReps ? 'meeste reps in één set' : 'hoogste gewicht';
    const kies = (p) => punt.replaceChildren(h('b', {}, setsTekst(p.sets)), h('span.stil', {}, waar(p)));
    inhoud.replaceChildren(
      h('div.top', {}, h('div', {}, h('p.groot', { id: 'hoogste' }, `${getal(top)} ${na(oef)}`), h('p.stil', {}, wat)),
        meer && h(verschil > 0 ? 'p.goed' : 'p.stil', { id: 'verschil' }, verschil > 0 ? `+${getal(verschil)} ${opReps ? 'reps' : 'kg'} sinds de eerste keer` : 'gelijk aan de eerste keer')),
      ...(meer ? [grafiek(punten, `${oef.naam}: ${rm ? 'geschatte 1RM' : wat} per training`, kies), punt] : [h('p.stil', {}, 'De grafiek verschijnt zodra je deze oefening twee keer gedaan hebt.')]),
      rm ? h('p.stil.uitleg', {}, 'Een schatting van wat je één keer zou kunnen tillen, uit je gewicht en reps. Kijk vooral naar de lijn.') : '');
  };
  const knoppen = [['1rm', 'Geschatte 1RM'], ['gewicht', 'Gewicht']].map(([soort, tekst]) => h('button', { type: 'button', 'aria-pressed': String(app.voortgangSoort === soort), onclick: () => {
    app.voortgangSoort = soort;
    knoppen.forEach((k) => k.setAttribute('aria-pressed', String(k.textContent === tekst)));
    teken();
  } }, tekst));
  teken();
  const r = records(app.workouts, oef.id, opReps);
  const record = (id, titel, x, waarde) => h('li', {}, h('span', {}, titel, h('small', {}, `${opReps ? '' : `${setTekst(x.set)}, `}${datumTekst(x.start)}`)), h('b', { id }, waarde));
  return [
    kop(app, 'Voortgang', oef.naam),
    h('main', {}, !opReps && h('div.wissel', { role: 'group', 'aria-label': 'Wat toont de grafiek?' }, knoppen), inhoud,
      h('h2', {}, 'Records'),
      h('ul.regels.records', {},
        !opReps && [record('record-gewicht', 'Hoogste gewicht', r.gewicht, `${getal(r.gewicht.set.gewicht)} kg`), record('record-1rm', 'Beste geschatte 1RM', r.schatting, `${getal(halveKilo(r.schatting.waarde))} kg`)],
        record('record-reps', 'Meeste reps', r.reps, String(r.reps.set.reps))),
      h('h2', {}, 'Per training'),
      h('ul.regels', {}, [...v.punten].reverse().map((p) => h('li', {}, h('span', {}, waar(p), app.metUitvoering && p.uitvoering && h('small.stil', {}, `Uitvoering: ${vormTekst(p.uitvoering).slice(2)}`)), h('b', {}, setsTekst(p.sets)))))),
  ];
}
