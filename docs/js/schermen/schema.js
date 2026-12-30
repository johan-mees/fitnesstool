import { h, menu, aantal } from '../ui.js';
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
    h('header', {}, h('h1', { tabindex: -1 }, 'Schema')),
    h('main', {},
      app.programma && h('h2', {}, 'Programma'),
      app.programma && h('ul.regels', {}, h('li', {}, h('span', {}, app.programma.naam), h('b', {}, `${v.gedaan} van ${v.totaal} gedaan`))),
      kop('Sessies', 'Nieuwe sessie', app.nieuweSessie),
      sessies.length ? h('ul.lijst', {}, sessies.map(sessieRij)) : h('p.stil', {}, 'Een sessie is een lijst oefeningen die je na elkaar doet. Maak er eerst één.'),
      kop('Oefeningen', 'Nieuwe oefening', () => app.openOefening(null)),
      oefeningen.length ? h('ul.lijst', {}, oefeningen.map((o) => {
        const in_ = app.sessiesMet(o.id);
        return oefeningRij(o, () => app.openOefening(o.id), h('small', {}, !in_.length ? 'in geen sessie' : in_.length === 1 ? in_[0].naam : `${in_.length} sessies`));
      })) : h('p.stil', {}, 'Hier komen de oefeningen die je maakt.')),
    menu(app, 'schema'),
  ];
}
