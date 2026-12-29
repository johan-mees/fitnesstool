import { h, getal, eenheid, oefeningLijst } from '../ui.js';
import { schemaVoortgang } from '../regels.js';

/** Kies de oefening waarmee je begint (E2, E3). */
export function vandaag(app) {
  const s = app.sessie(), v = schemaVoortgang(app.workouts);
  const rij = (oef) => {
    const { gewicht, verhoogd, vorige } = app.voorstel(oef);
    const verschil = verhoogd ? `+${getal(oef.stap)}` : vorige ? 'gelijk' : 'start';
    return h('button', { type: 'button', onclick: () => app.start(oef.id) },
      h('span', {}, h('b', {}, oef.naam), h('small', {}, `${oef.sets} × ${oef.reps}${/kant/.test(oef.reps) ? '' : ' reps'}`)),
      h('span.rechts', {}, ...(oef.lichaamsgewicht ? [h('small', {}, 'lichaamsgewicht')]
        : gewicht === null ? [h('small', {}, 'kies gewicht')]
        : [h('b', {}, `${getal(gewicht)} ${eenheid(oef)}`), h(verhoogd ? 'small.goed' : 'small', {}, verschil)])));
  };
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `Week ${s.week}, ${s.sessie === 4 ? 'extra sessie' : 'sessie ' + s.sessie}`),
        h('button.link', { type: 'button', onclick: () => app.toon('sessies') }, 'Andere sessie')),
      h('h1', { tabindex: -1 }, `Training ${s.training}`),
      h('p', {}, v.verplicht === v.totaalVerplicht && !app.gekozen ? 'Je hebt alle 36 sessies gedaan. Je kunt een sessie herhalen.' : 'Tik op de oefening waarmee je begint')),
    h('main', {},
      app.bericht && h('p.melding', { role: 'status' }, app.bericht),
      oefeningLijst(app.oefeningen(), rij),
      h('p.stil', {}, `${v.verplicht} van ${v.totaalVerplicht} sessies gedaan`),
      h(app.offline?.goed ? 'p.stil.goed' : 'p.stil', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…')),
  ];
}
