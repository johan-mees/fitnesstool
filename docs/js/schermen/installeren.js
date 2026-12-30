import { h } from '../ui.js';

const STAPPEN = [
  ['Tik op Deel', 'Het vierkantje met de pijl omhoog. Zie je het niet, tik dan eerst op de drie puntjes.'],
  ['Kies Zet op beginscherm', 'Schuif naar beneden als je het niet meteen ziet.'],
  ['Open de app vanaf je beginscherm', 'Voer pas daar je gegevens in.'],
];

/** Alleen op iPhone, als de app nog in Safari geopend is (E36). */
export function installeren(app) {
  return [
    h('header', {}, h('h1', { tabindex: -1 }, 'Zet de app op je beginscherm'), h('p.stil', {}, 'Zo werkt ze zonder internet en blijven je gegevens bewaard.')),
    h('main', {}, h('ol.stappen', {}, STAPPEN.map(([a, b]) => h('li', {}, h('b', {}, a), h('span.stil', {}, b))))),
    h('div.onder', {}, h('button.knop', { type: 'button', onclick: app.zonderInstallatie }, 'Toch verder in Safari')),
  ];
}
