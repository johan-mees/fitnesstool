import { h, getal, oefeningLijst, menu } from '../ui.js';
import { sessieLijst } from './los.js';
import { herstelKnop } from './instellingen.js';

const offline = (app) => h(app.offline?.goed ? 'p.stil.goed' : 'p.stil', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…');
const instellingen = (app) => h('button.link', { type: 'button', onclick: () => app.toon('instellingen') }, 'Instellingen');

/** De oefeningen van de sessie met hun gewicht; tikken begint de workout (E3). */
export function oefeningKeuze(app) {
  return oefeningLijst(app.lijst(), (oef) => {
    const { gewicht, verhoogd, vorige, elders } = app.voorstel(oef);
    const verschil = verhoogd ? `+${getal(oef.stap)}` : elders ? 'uit andere sessie' : vorige ? 'gelijk' : 'start';
    return h('button', { type: 'button', onclick: () => app.start(oef.id) },
      h('span', {}, h('b', {}, oef.naam), h('small', {}, `${oef.sets} × ${oef.reps}`)),
      h('span.rechts', {}, ...(oef.lichaamsgewicht ? [h('small', {}, 'lichaamsgewicht')]
        : gewicht === null ? [h('small', {}, 'kies gewicht')]
        : [h('b', {}, `${getal(gewicht)} ${oef.eenheid}`), h(verhoogd ? 'small.goed' : 'small', {}, verschil)])));
  });
}

/** Wat nu te doen: het programma volgen, een losse sessie kiezen, of beginnen met opbouwen (E24, E29). */
export function vandaag(app) {
  if (app.isLeeg()) return welkom(app);
  const s = app.nu();
  if (!s) return zonderProgramma(app);
  const v = app.voortgang(), inWeek = v.plekken.filter((p) => p.week === s.week).length;
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `Week ${s.week}, sessie ${s.nr} van ${inWeek}`), instellingen(app)),
      h('h1', { tabindex: -1 }, app.sessieNaam(s)),
      h('p', {}, v.gedaan + v.overgeslagen === v.totaal && !app.gekozen ? 'Je programma is afgelopen. Je kunt een sessie herhalen.' : 'Tik op de oefening waarmee je begint')),
    h('main', {}, oefeningKeuze(app),
      h('p.stil', {}, `${v.gedaan} van ${v.totaal} sessies gedaan${v.overgeslagen ? `, ${v.overgeslagen} overgeslagen` : ''}`), offline(app)),
    h('div.onder', {}, h('button.knop', { type: 'button', onclick: () => app.openKeuze() }, 'Andere sessie')),
    menu(app, 'vandaag'),
  ];
}

const STAPPEN = [['Maak een sessie', 'Kies oefeningen, sets, reps en gewicht'], ['Train meteen, of maak een programma', 'Zet je sessies in weken']];
function welkom(app) {
  return [
    h('header', {}, h('h1', { tabindex: -1 }, 'Welkom'), h('p.stil', {}, 'De app is nog leeg. Je bouwt alles zelf op.')),
    h('main', {}, h('ol.stappen', {}, STAPPEN.map(([a, b]) => h('li', {}, h('b', {}, a), h('span.stil', {}, b)))), h('p.stil', {}, 'Je gegevens blijven op deze telefoon.'), offline(app)),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: app.nieuweSessie }, 'Zelf opbouwen'), herstelKnop(app, 'Back-up terugzetten')),
  ];
}
function zonderProgramma(app) {
  const l = app.keuzeSessies(), klaar = l.some((s) => s.oefeningen.length);
  let [tekst, knop, doe] = klaar ? [] : l.length ? [`${l[0].naam} heeft nog geen oefeningen. Voeg ze toe, dan kun je trainen.`, 'Oefeningen toevoegen', () => app.openSessie(l[0].id)]
    : ['Je hebt nog geen sessie. Maak er één om te kunnen trainen.', 'Sessie maken', app.nieuweSessie];
  const p = app.programma;
  // Met een leeg programma is de volgende stap een week of een sessie erin (X14); een losse sessie kan altijd.
  if (klaar) [tekst, knop, doe] = !p ? [null, 'Programma maken', app.maakProgramma]
    : !p.weken.length ? ['Je programma heeft nog geen weken.', 'Week toevoegen', app.voegWeekToe]
    : app.voortgang().totaal ? ['Je programma is afgelopen.', 'Naar je programma', () => app.toon('programma')]
    : ['Je programma heeft nog geen sessies.', 'Sessie toevoegen', () => app.openWeek(p.weken[0].id)];
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, p ? p.naam : 'Geen programma'), instellingen(app)), h('h1', { tabindex: -1 }, klaar ? 'Kies een sessie' : 'Bijna klaar'), klaar && tekst && h('p', {}, tekst)),
    h('main', {}, klaar ? sessieLijst(app, 'vandaag') : h('p', {}, tekst), offline(app)),
    knop && h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: doe }, knop)),
    menu(app, 'vandaag'),
  ];
}
