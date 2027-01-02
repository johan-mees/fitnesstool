import { h, getal, sessieTekst } from '../ui.js';
import { UITVOERING } from '../model.js';
import { samenvatting } from '../regels.js';

/** Samenvatting na een workout (E15). */
export function klaar(app) {
  const w = app.detail, s = samenvatting(w, app.workouts, app.plan(w.sessie), app.metUitvoering);
  const bewaard = app.laatsteBackup && Date.parse(app.laatsteBackup) >= Date.parse(w.einde);
  const cijfer = (n, een, meer) => h('div', {}, h('b', {}, String(n)), h('span.stil', {}, n === 1 ? een : meer));
  const regels = (l) => h('ul.regels', {}, l.map(([naam, waarde, stijl]) => h('li', {}, h('span', {}, naam), h(stijl ?? 'b', {}, waarde))));
  return [
    h('header.feest', {}, h('h1', { tabindex: -1 }, `${app.sessieNaam(w)} zit erop`), h('p', {}, sessieTekst(w))),
    h('main', {},
      h('div.cijfers', {}, cijfer(s.minuten, 'minuut', 'minuten'), cijfer(s.sets, 'set', 'sets'), cijfer(s.oefeningen, 'oefening', 'oefeningen')),
      h('h2', {}, 'Volgende keer zwaarder'),
      s.zwaarder.length ? regels(s.zwaarder.map((x) => [app.oefeningNaam(x), `${getal(x.van)} → ${getal(x.naar)} kg`, 'b.goed']))
        : s.gekozen.length ? h('p.stil', {}, 'Geen verhoging door de app.') : !s.vorm.some((x) => x.blijft !== null) ? h('p.stil', {}, 'Nog geen verhoging. Haal in alle sets de bovengrens van de reps.') : h('p.stil', {}, 'Nog geen verhoging. Eerst een goede uitvoering.'),
      s.gekozen.length > 0 && h('h2', {}, 'Zelf gekozen voor volgende keer'),
      s.gekozen.length > 0 && h('ul.regels', { id: 'gekozen' }, s.gekozen.map((x) => h('li', {}, h('span', {}, app.oefeningNaam(x)), h('b', {}, `${getal(x.gewicht)} kg`)))),
      s.vorm.length > 0 && h('h2', {}, 'Uitvoering'),
      s.vorm.length > 0 && h('ul.regels', { id: 'vorm' }, s.vorm.map((x) => h('li', {}, h('span', {}, app.oefeningNaam(x), x.blijft !== null && h('small.stil', {}, `alle reps gehaald, blijft ${getal(x.blijft)} kg`)), h(`b.${x.uitvoering}`, {}, UITVOERING[x.uitvoering])))),
      s.records.length > 0 && h('h2', {}, 'Nieuwe records'),
      s.records.length > 0 && regels(s.records.map((x) => [app.oefeningNaam(x), `${getal(x.was)} → ${getal(x.nu)} kg`]))),
    h('div.onder', {},
      bewaard ? h('p.goed', { role: 'status' }, 'De back-up is gedeeld of gedownload') : h('button.knop.hoofd', { type: 'button', onclick: app.bewaarBackup }, 'Back-up bewaren'),
      app.kanHervatten(w) && h('button.knop', { type: 'button', onclick: app.hervat }, 'Training hervatten'),
      h('div.rij', {}, h('button.knop', { type: 'button', onclick: () => app.open(w) }, 'Corrigeren'), h('button.knop', { type: 'button', onclick: app.terug }, 'Sluiten'))),
  ];
}
