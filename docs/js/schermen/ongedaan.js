import { h, isoLokaal, datumTekst } from '../ui.js';

const wanneer = (iso) => { const dag = (x) => isoLokaal(new Date(x)).slice(0, 10); return `${dag(iso) === dag(Date.now()) ? 'vandaag' : datumTekst(iso)}, ${isoLokaal(new Date(iso)).slice(11, 16)}`; };

/** Stap voor stap terug, de laatste eerst (E38). */
export function ongedaan(app) {
  const l = [...app.stappen].reverse();
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Instellingen'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, 'Ongedaan maken'), h('p.stil', {}, 'Je gaat stap voor stap terug, de laatste eerst')),
    h('main', {},
      h('ul.regels', {}, l.map((s, i) => h('li', {}, h('span', {}, h('b', {}, s.tekst), h('small.stil', {}, wanneer(s.tijd))), i === 0 && h('button.link', { type: 'button', onclick: app.maakOngedaan }, 'Terugdraaien')))),
      h('p.stil', {}, `${l.length ? 'Verder terug kan niet.' : 'Er is niets om ongedaan te maken.'} Je kunt tot 20 wijzigingen terug, maar niet verder dan je laatste workout.`)),
  ];
}
