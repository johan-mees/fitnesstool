import { h, getal, oefeningLijst, vormTekst } from '../ui.js';

/** De oefeningen van de sessie met hun gewicht; tikken begint de workout (E3). */
export function oefeningKeuze(app) {
  return oefeningLijst(app.lijst(), (oef) => {
    const { gewicht, verhoogd, vorige, elders, remt, gekozen } = app.voorstel(oef);
    const verschil = verhoogd ? `+${getal(oef.stap)}` : gekozen ? 'zelf gekozen' : elders ? 'uit andere sessie' : vorige ? `gelijk${vormTekst(remt)}` : 'start';
    return h('button', { type: 'button', onclick: () => app.start(oef.id) },
      h('span', {}, h('b', {}, oef.naam), h('small', {}, `${oef.sets} × ${oef.reps}`)),
      h('span.rechts', {}, ...(oef.lichaamsgewicht ? [h('small', {}, 'lichaamsgewicht')]
        : gewicht === null ? [h('small', {}, 'kies gewicht')]
        : [h('b', {}, `${getal(gewicht)} ${oef.eenheid}`), h(verhoogd ? 'small.goed' : 'small', {}, verschil)])));
  });
}

/** De sessie die aan de beurt is, na Start training (E29, E40). */
export function vandaag(app) {
  const s = app.nu(), inWeek = app.voortgang().plekken.filter((p) => p.week === s.week).length;
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `Week ${s.week}, sessie ${s.nr} van ${inWeek}`), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, app.sessieNaam(s)),
      h('p', {}, 'Tik op de oefening waarmee je begint')),
    h('main', {}, oefeningKeuze(app)),
    h('div.onder', {}, h('button.knop', { type: 'button', onclick: () => app.openKeuze() }, 'Andere sessie of overslaan')),
  ];
}
