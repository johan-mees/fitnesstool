import { h, getal } from '../ui.js';
import { zoekLijst } from './sessie.js';

/** Tijdens een workout een andere oefening nemen of er één toevoegen, alleen voor deze keer (E31). */
export function wissel(app) {
  const oefs = app.lijst(), oud = oefs.find((x) => x.id === app.wisselId);
  const onder = (o) => {
    const { gewicht, vorige } = app.voorstel({ id: o.id, sessie: null, startgewicht: null, lichaamsgewicht: o.eenheid === 'lichaamsgewicht' });
    return !vorige ? 'nog niet gedaan' : gewicht === null ? `laatste keer ${vorige.sets.map((s) => s.reps).join(', ')} reps` : `laatste keer ${getal(gewicht)} ${o.eenheid}`;
  };
  const { zoek, lijst, leeg } = zoekLijst(app, (o) => oefs.some((x) => x.id === o.id), app.neemOefening, onder, 'Niets gevonden.');
  const rust = oud && (oud.rustSec ? `, rust ${oud.rustSec} s` : '');
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Alleen voor vandaag'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, oud ? `Wissel ${oud.naam}` : 'Oefening toevoegen'),
      h('p.stil', {}, oud ? `Doel blijft ${oud.sets} × ${oud.min === oud.max ? oud.max : `${oud.min}–${oud.max}`} reps${rust}` : 'Doel: 2 × 8–12 reps, rust 90 s')),
    h('main', {}, h('div.veld', {}, zoek), lijst, leeg,
      h('p.stil.uitleg', {}, 'Je programma verandert niet. Staat je oefening er niet bij? Maak ze na je training, bij Programma aanpassen.')),
    oud?.extra && h('div.onder', {}, h('button.knop.weg', { type: 'button', onclick: app.haalExtraWeg }, 'Toch niet doen')),
  ];
}
