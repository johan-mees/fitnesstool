import { h } from '../ui.js';

/** Een andere sessie kiezen (E29): eerst wat open staat, dan overgeslagen en gedaan. */
export function sessies(app) {
  const nu = app.nu(), { plekken } = app.voortgang();
  const rij = (p, onder) => h('li', {}, h('button', { type: 'button', 'aria-pressed': String(p.plek === nu.plek), onclick: () => app.kiesPlek(p) },
    h('span', {}, h('b', {}, app.sessieNaam(p)), h('small', {}, onder)),
    h('span.rechts', {}, p.plek === nu.plek ? h('b.goed', {}, 'Gekozen') : h('b.start', {}, p.gedaan ? 'Herhaal' : 'Kies'))));
  const groep = (titel, lijst, onder) => lijst.length > 0 && h('div', { role: 'group', 'aria-label': titel }, h('h2', {}, titel), h('ul.lijst', {}, lijst.map((p) => rij(p, onder(p)))));
  const open = plekken.filter((p) => !p.gedaan && !p.overgeslagen), metWeek = (p) => `week ${p.week}, sessie ${p.nr}`;
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, app.programma.naam), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, 'Kies een sessie')),
    h('main', {},
      [...new Set(open.map((p) => p.week))].map((w) => groep(`Week ${w}`, open.filter((p) => p.week === w), (p) => `sessie ${p.nr}`)),
      groep('Overgeslagen', plekken.filter((p) => p.overgeslagen), metWeek),
      groep('Gedaan', plekken.filter((p) => p.gedaan).reverse(), metWeek)),
    h('div.onder', {}, h('button.knop', { type: 'button', onclick: () => app.toon('los') }, 'Losse sessie')),
  ];
}
