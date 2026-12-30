import { h, getal, oefeningLijst, menu, sessieTekst } from '../ui.js';
import { programmaVoortgang } from '../regels.js';

/** Kies de oefening waarmee je begint (E2, E3). */
export function vandaag(app) {
  const s = app.nu(), v = programmaVoortgang(app.programma, app.workouts);
  const rij = (oef) => {
    const { gewicht, verhoogd, vorige, elders } = app.voorstel(oef);
    const verschil = verhoogd ? `+${getal(oef.stap)}` : elders ? 'uit andere sessie' : vorige ? 'gelijk' : 'start';
    return h('button', { type: 'button', onclick: () => app.start(oef.id) },
      h('span', {}, h('b', {}, oef.naam), h('small', {}, `${oef.sets} × ${oef.reps}`)),
      h('span.rechts', {}, ...(oef.lichaamsgewicht ? [h('small', {}, 'lichaamsgewicht')]
        : gewicht === null ? [h('small', {}, 'kies gewicht')]
        : [h('b', {}, `${getal(gewicht)} ${oef.eenheid}`), h(verhoogd ? 'small.goed' : 'small', {}, verschil)])));
  };
  return [
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, sessieTekst(s)),
        h('button.link', { type: 'button', onclick: () => app.toon('sessies') }, 'Andere sessie')),
      h('h1', { tabindex: -1 }, app.sessieNaam(s)),
      h('p', {}, v.gedaan + v.overgeslagen === v.totaal && !app.gekozen ? 'Je programma is afgelopen. Je kunt een sessie herhalen.' : 'Tik op de oefening waarmee je begint')),
    h('main', {},
      oefeningLijst(app.lijst(), rij),
      h('p.stil', {}, `${v.gedaan} van ${v.totaal} sessies gedaan${v.overgeslagen ? `, ${v.overgeslagen} overgeslagen` : ''}`),
      h(app.offline?.goed ? 'p.stil.goed' : 'p.stil', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…')),
    menu(app, 'vandaag'),
  ];
}
