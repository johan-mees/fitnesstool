import { h, aantal } from '../ui.js';
import { oefeningKeuze } from './vandaag.js';

/** Een sessie kiezen om meteen te doen, zonder programma of ernaast (E30). */
export function los(app) {
  const p = app.programma;
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, p ? 'Buiten het programma' : 'Geen programma'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, p ? 'Losse sessie' : 'Kies een sessie')),
    h('main', {}, h('ul.lijst', {}, app.keuzeSessies().map((s) => h('li', {}, h('button', { type: 'button', disabled: !s.oefeningen.length, onclick: () => app.bereidVoor(s.id) },
      h('span', {}, h('b', {}, s.naam), h('small', {}, s.oefeningen.length ? aantal(s.oefeningen.length, 'oefening', 'oefeningen') : 'heeft nog geen oefeningen')),
      h('span.rechts', {}, s.oefeningen.length > 0 && h('b.start', {}, 'Kies')))))),
      p && h('p.stil', {}, 'Een losse sessie telt mee voor je gewichten en grafieken, niet voor de teller van je programma.')),
    // Is alles gedaan of overgeslagen, dan is dit de weg naar wat je oversloeg.
    app.losUit === 'start' && app.voortgang().overgeslagen > 0 && h('div.onder', {}, h('button.knop', { type: 'button', onclick: app.openKeuze }, 'Overgeslagen sessie weer openen')),
  ];
}
/** De gekozen losse sessie, klaar om te beginnen. */
export function voorbereiden(app) {
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Losse sessie'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, app.sessieNaam(app.nu())), h('p', {}, 'Tik op de oefening waarmee je begint')),
    h('main', {}, oefeningKeuze(app)),
  ];
}
