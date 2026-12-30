import { h, getal, sessieTekst } from '../ui.js';
import { samenvatting } from '../regels.js';

/** Samenvatting na een workout (E15). */
export function klaar(app) {
  const w = app.detail, s = samenvatting(w, app.workouts, app.plan(w.sessie));
  const bewaard = app.laatsteBackup && Date.parse(app.laatsteBackup) >= Date.parse(w.einde);
  const cijfer = (n, een, meer) => h('div', {}, h('b', {}, String(n)), h('span.stil', {}, n === 1 ? een : meer));
  const regels = (l) => h('ul.regels', {}, l.map(([naam, waarde, stijl]) => h('li', {}, h('span', {}, naam), h(stijl ?? 'b', {}, waarde))));
  return [
    h('header.feest', {}, h('h1', { tabindex: -1 }, `${app.sessieNaam(w)} zit erop`), h('p', {}, sessieTekst(w))),
    h('main', {},
      h('div.cijfers', {}, cijfer(s.minuten, 'minuut', 'minuten'), cijfer(s.sets, 'set', 'sets'), cijfer(s.oefeningen, 'oefening', 'oefeningen')),
      h('h2', {}, 'Volgende keer zwaarder'),
      s.zwaarder.length ? regels(s.zwaarder.map((x) => [app.oefeningNaam(x), `${getal(x.van)} → ${getal(x.naar)} kg`, 'b.goed']))
        : h('p.stil', {}, 'Nog geen verhoging. Haal in alle sets de bovengrens van de reps.'),
      s.records.length > 0 && h('h2', {}, 'Nieuwe records'),
      s.records.length > 0 && regels(s.records.map((x) => [app.oefeningNaam(x), `${getal(x.was)} → ${getal(x.nu)} kg`]))),
    h('div.onder', {},
      bewaard ? h('p.goed', { role: 'status' }, 'De back-up is gedeeld of gedownload') : h('button.knop.hoofd', { type: 'button', onclick: app.bewaarBackup }, 'Back-up bewaren'),
      app.kanHervatten(w) && h('button.knop', { type: 'button', onclick: app.hervat }, 'Training hervatten'),
      h('div.rij', {}, h('button.knop', { type: 'button', onclick: () => app.open(w) }, 'Corrigeren'), h('button.knop', { type: 'button', onclick: app.terug }, 'Sluiten'))),
  ];
}
