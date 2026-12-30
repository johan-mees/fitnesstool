import { h, aantal, datumTekst } from '../ui.js';
import { rustBlok } from '../timer.js';
import { zonderBackup } from '../regels.js';
import { herstelKnop } from './instellingen.js';

const offline = (app) => h(app.offline?.goed ? 'p.stil.goed.uitleg' : 'p.stil.uitleg', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…');
const kaart = (soort, titel, onder, doe) => h(`button.kaart${soort && `.${soort}`}`, { type: 'button', onclick: doe }, h('b', {}, titel), h('span', {}, onder));
const rij = (titel, onder, doe) => h('li', {}, h('button', { type: 'button', onclick: doe }, h('span', {}, h('b', {}, titel), h('small', {}, onder)), h('span.rechts', {}, h('b.start', {}, 'Open'))));

/** Eerst kiezen: trainen of je programma aanpassen (E40). */
export function start(app) {
  if (app.isLeeg()) return welkom(app);
  const s = app.nu(), p = app.programma, v = app.voortgang(), afgelopen = app.isAfgelopen(), sessies = app.keuzeSessies(), n = sessies.filter((x) => x.oefeningen.length).length;
  const over = v.overgeslagen > 0 && `${v.overgeslagen} overgeslagen`, kan = s || n || afgelopen;
  const losse = `Kies ${n === 1 ? 'je sessie' : `een van je ${n} sessies`}`, verder = (soort) => kaart(soort, 'Kies hoe je verdergaat', 'Herhalen, aanpassen of nieuw', () => app.toon('einde'));
  const w = app.workout, bezig = () => {
    const l = app.lijst(), tel = (doe) => l.reduce((n, x) => n + doe(x), 0);
    return [kaart('geel', 'Verder trainen', [`${app.sessieNaam(w)}: ${tel((x) => app.setsVan(x.id).length)} van ${tel((x) => x.sets)} sets gedaan`, app.dag(w.start) !== app.dag(Date.now()) && h('br'), app.dag(w.start) !== app.dag(Date.now()) && `Begonnen op ${datumTekst(w.start)}`], () => app.toon('lijst'))];
  };
  const los = w ? 0 : zonderBackup(app.workouts, app.laatsteBackup, Date.now());
  const herinner = los > 0 && h('button.herinner', { type: 'button', onclick: () => app.toon('instellingen') }, h('span', {}, h('b', {}, 'Tijd voor een back-up'), h('small', {}, los === 1 ? '1 training staat nog in geen back-up' : `${los} trainingen staan nog in geen back-up`)), h('b', {}, 'Open'));
  const train = w ? bezig() : s ? [kaart('geel', 'Start training', `Week ${s.week}, sessie ${s.nr}: ${app.sessieNaam(s)}`, () => app.toon('vandaag'))]
    : !afgelopen ? [n > 0 && kaart('geel', 'Start training', losse, () => app.openLos('start'))]
    : app.isLater() && n ? [kaart('geel', 'Start training', losse, () => app.openLos('start')), verder('')]
    : [verder('geel'), n > 0 && kaart('', 'Losse sessie', 'Trainen buiten het programma', () => app.openLos('start'))];
  // Wat er nog ontbreekt, staat bij aanpassen, want daar los je het op.
  const pas = !kan ? sessies.length ? `${sessies[0].naam} heeft nog geen oefeningen` : 'Maak een sessie om te kunnen trainen'
    : !p ? 'Zet je sessies in weken' : !p.weken.length ? 'Je programma heeft nog geen weken' : !v.totaal ? 'Je programma heeft nog geen sessies' : 'Weken, sessies en oefeningen';
  const stand = !p ? 'Nog geen programma' : afgelopen ? [`Klaar: ${v.gedaan} gedaan`, over].filter(Boolean).join(', ') : v.totaal ? [`${v.gedaan} van ${v.totaal} sessies gedaan`, over].filter(Boolean).join(', ') : 'Nog geen sessies gepland';
  return [
    w && rustBlok(app, false),
    h('header', {}, h('h1', { tabindex: -1 }, p ? p.naam : kan ? 'Fitnesstool' : 'Bijna klaar'), h('p.stil', {}, stand),
      v.totaal > 0 && h('div.balk', {}, h('i', { breedte: `${v.gedaan / v.totaal * 100}%` }))),
    h('main.thuis', {}, herinner, train, w ? h('button.kaart', { type: 'button', disabled: true }, h('b', {}, 'Programma aanpassen'), h('span', {}, 'Kan weer als je training klaar is')) : kaart('blauw', kan ? 'Programma aanpassen' : 'Programma maken', pas, () => app.toon('schema')),
      h('ul.lijst.ruim', {},
        rij('Geschiedenis', aantal(app.workouts.filter((w) => w.status === 'klaar').length, 'training', 'trainingen'), () => app.toon('geschiedenis')),
        rij('Voortgang', 'grafieken, records en kalender', app.openVoortgang),
        rij('Instellingen', w ? 'back-up, handleiding' : 'back-up, ongedaan maken, handleiding', () => app.toon('instellingen'))),
      offline(app)),
  ];
}

/** De startpagina van een lege app (E24). */
function welkom(app) {
  return [
    h('header', {}, h('h1', { tabindex: -1 }, 'Welkom'), h('p.stil', {}, 'De app is nog leeg. Je bouwt alles zelf op.')),
    h('main.thuis', {}, kaart('blauw', 'Programma maken', 'Begin met je eerste sessie', app.nieuweSessie),
      h('p.stil.uitleg', {}, 'Zodra je een sessie met oefeningen hebt, kun je hier ook je training starten.'),
      h('div.stapel.ruim', {}, herstelKnop(app, 'Back-up terugzetten'), h('button.knop', { type: 'button', onclick: () => app.toon('uitleg') }, 'Zo werkt de app')),
      h('p.stil.uitleg', {}, 'Je gegevens blijven op deze telefoon.'), offline(app)),
  ];
}
