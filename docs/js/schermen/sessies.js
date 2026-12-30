import { h } from '../ui.js';

/** Een andere sessie kiezen of er één overslaan (E29): eerst wat open staat, dan overgeslagen en gedaan. */
export function sessies(app) {
  const { plekken } = app.voortgang(), nu = plekken.find((p) => p.plek === (app.keuze ?? app.nu()?.plek));
  const rij = (p, onder) => {
    const gekozen = p.plek === nu?.plek && !p.overgeslagen, weg = p.gedaan && !app.bruikbaar(p.sessie);
    return h('li', {}, h('button', { type: 'button', 'aria-pressed': p.overgeslagen ? null : String(gekozen), disabled: weg, onclick: () => (p.overgeslagen ? app.openWeer(p) : app.kiesPlek(p)) },
      h('span', {}, h('b', {}, app.sessieNaam(p)), h('small', {}, onder)),
      h('span.rechts', {}, weg ? h('small', {}, 'niet meer te doen') : gekozen ? h('b.goed', {}, 'Gekozen') : h('b.start', {}, p.overgeslagen ? 'Weer openen' : p.gedaan ? 'Herhaal' : 'Kies'))));
  };
  const groep = (titel, lijst, onder) => lijst.length > 0 && h('div', { role: 'group', 'aria-label': titel }, h('h2', {}, titel), h('ul.lijst', {}, lijst.map((p) => rij(p, onder(p)))));
  const open = plekken.filter((p) => !p.gedaan && !p.overgeslagen), metWeek = (p) => `week ${p.week}, sessie ${p.nr}`;
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, app.programma.naam), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, 'Kies een sessie'), h('p.stil', {}, 'Je kiest zelf de volgorde')),
    h('main', {},
      [...new Set(open.map((p) => p.week))].map((w) => groep(`Week ${w}`, open.filter((p) => p.week === w), (p) => `sessie ${p.nr}`)),
      groep('Overgeslagen', plekken.filter((p) => p.overgeslagen), metWeek),
      groep('Gedaan', plekken.filter((p) => p.gedaan).reverse(), metWeek)),
    h('div.onder', {},
      h('button.knop.hoofd', { type: 'button', disabled: !nu || nu.overgeslagen, onclick: () => app.doePlek(nu) }, 'Deze sessie doen'),
      h('div.twee', {}, h('button.knop', { type: 'button', disabled: !nu || nu.gedaan || nu.overgeslagen, onclick: () => app.slaOver(nu) }, 'Overslaan'),
        h('button.knop', { type: 'button', onclick: () => app.openLos('sessies') }, 'Losse sessie'))),
  ];
}
