import { h, aantal } from '../ui.js';
import { oefeningRij } from './sessie.js';

const kop = (titel, knop, doe) => h('div.rij.kop', {}, h('h2', {}, titel), h('button.link', { type: 'button', onclick: doe }, knop));

/** Programma, sessies en oefeningen op één plaats (E26–E28). */
export function schema(app) {
  const sessies = app.keuzeSessies(), oefeningen = app.keuzeOefeningen(), v = app.voortgang();
  const sessieRij = (s) => {
    const n = app.gepland(s.id).length;
    return h('li', {}, h('button', { type: 'button', onclick: () => app.openSessie(s.id) },
      h('span', {}, h('b', {}, s.naam), h('small', {}, s.oefeningen.length ? aantal(s.oefeningen.length, 'oefening', 'oefeningen') : 'nog geen oefeningen')),
      h('span.rechts', {}, h('small', {}, n ? `nog ${n} keer gepland` : 'niet gepland'))));
  };
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Wat je gedaan hebt, verandert niet'), h('button.link', { type: 'button', onclick: app.terug }, 'Klaar')), h('h1', { tabindex: -1 }, 'Programma aanpassen')),
    h('main', {},
      app.programma ? h('h2', {}, 'Programma') : kop('Programma', 'Programma maken', app.maakProgramma),
      app.programma ? h('ul.lijst', {}, h('li', {}, h('button', { type: 'button', onclick: () => app.toon('programma') },
        h('span', {}, h('b', {}, app.programma.naam), h('small', {}, `${aantal(app.programma.weken.length, 'week', 'weken')}, ${aantal(v.totaal, 'sessie', 'sessies')}`)),
        h('span.rechts', {}, h('b.start', {}, 'Open'), h('small', {}, `${v.gedaan} van ${v.totaal} gedaan`)))))
        : h('p.stil', {}, 'Een programma zet je sessies in weken. Je kunt ook zonder.'),
      kop('Sessies', 'Nieuwe sessie', app.nieuweSessie),
      sessies.length ? h('ul.lijst', {}, sessies.map(sessieRij)) : h('p.stil', {}, 'Een sessie is een lijst oefeningen die je na elkaar doet. Maak er eerst één.'),
      kop('Oefeningen', 'Nieuwe oefening', () => app.openOefening(null)),
      oefeningen.length ? h('ul.lijst', {}, oefeningen.map((o) => {
        const in_ = app.sessiesMet(o.id);
        return oefeningRij(o, () => app.openOefening(o.id), h('small', {}, !in_.length ? 'in geen sessie' : in_.length === 1 ? in_[0].naam : `${in_.length} sessies`));
      })) : h('p.stil', {}, 'Hier komen de oefeningen die je maakt.')),
  ];
}
