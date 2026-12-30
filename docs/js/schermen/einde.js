import { h, getal, aantal } from '../ui.js';
import { rondeOverzicht } from '../regels.js';

/** Het programma is afgelopen: overzicht en keuze hoe het verdergaat (E33). */
export function einde(app) {
  const p = app.programma, v = app.voortgang(), kan = v.plekken.some((x) => app.bruikbaar(x.sessie));
  const cijfer = (n, tekst) => h('div', {}, h('b', {}, String(n)), h('span.stil', {}, tekst));
  const vooruitgang = rondeOverzicht(p, app.workouts).map((x) => {
    const na = app.oefeningen.get(x.id)?.eenheid === 'lichaamsgewicht' ? 'reps' : 'kg';
    return h('li', {}, h('span', {}, app.oefeningNaam(x)), h(x.naar > x.van ? 'b.goed' : 'b', {}, x.naar === x.van ? `${getal(x.van)} ${na}` : `${getal(x.van)} → ${getal(x.naar)} ${na}`));
  });
  return [
    h('header.feest', {}, h('div.rij', {}, h('p', {}, p.naam), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Programma klaar')),
    h('main', {},
      h('div.cijfers', {}, cijfer(p.weken.length, p.weken.length === 1 ? 'week' : 'weken'), cijfer(v.gedaan, 'gedaan'), cijfer(v.overgeslagen, 'overgeslagen')),
      vooruitgang.length > 0 && h('h2', {}, 'Je vooruitgang'), vooruitgang.length > 0 && h('ul.regels', {}, vooruitgang),
      h('p.stil.uitleg', {}, `Wat je ook kiest: ${app.workouts.length ? `je ${aantal(app.workouts.length, 'workout', 'workouts')}, ` : ''}je oefeningen en je sessies blijven bestaan.`)),
    h('div.onder', {},
      kan && h('button.knop.hoofd', { type: 'button', onclick: () => app.herhaal() }, 'Herhalen met deze gewichten'),
      kan && h('button.knop', { type: 'button', onclick: () => app.herhaal({ aanpassen: true }) }, 'Aanpassen en herhalen'),
      h('div.twee', {}, h('button.knop', { type: 'button', onclick: app.maakProgramma }, 'Nieuw programma'), h('button.knop', { type: 'button', onclick: app.kiesLater }, 'Later kiezen'))),
  ];
}
