import { h, aantal } from '../ui.js';
import { oefeningKeuze } from './vandaag.js';

/** Sessies om meteen te starten, zonder programma (E30). */
export const sessieLijst = (app, van) => h('ul.lijst', {}, app.keuzeSessies().map((s) => h('li', {}, h('button', { type: 'button', disabled: !s.oefeningen.length, onclick: () => app.bereidVoor(s.id, van) },
  h('span', {}, h('b', {}, s.naam), h('small', {}, s.oefeningen.length ? aantal(s.oefeningen.length, 'oefening', 'oefeningen') : 'heeft nog geen oefeningen')),
  h('span.rechts', {}, s.oefeningen.length > 0 && h('b.start', {}, 'Start'))))));

export function los(app) {
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Buiten het programma'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Losse sessie')),
    h('main', {}, sessieLijst(app, 'los'), h('p.stil', {}, 'Een losse sessie telt mee voor je gewichten en grafieken, niet voor de teller van je programma.')),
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
