import { h } from '../ui.js';
import { schemaVoortgang } from '../regels.js';

/** Een andere sessie kiezen (E2). */
export function sessies(app) {
  const nu = app.sessie(), weken = groepeer(schemaVoortgang(app.workouts).sessies);
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, 'Training C is optioneel'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, 'Kies een sessie')),
    h('main', {}, [...weken].map(([week, lijst]) => h('div.week', { role: 'group', 'aria-label': `Week ${week}` },
      h('span', {}, `Week ${week}`),
      lijst.map((s) => h(s.gedaan ? 'button.gedaan' : 'button', {
        type: 'button', 'aria-pressed': String(s.week === nu.week && s.sessie === nu.sessie),
        onclick: () => app.kiesSessie({ week: s.week, sessie: s.sessie, training: s.training }),
      }, s.training, h('small', {}, s.gedaan ? 'gedaan' : s.optioneel ? 'extra' : 'open')))))),
  ];
}
const groepeer = (l) => l.reduce((m, s) => m.set(s.week, [...(m.get(s.week) ?? []), s]), new Map());
