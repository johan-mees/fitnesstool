import { h, getal, setsTekst, datumTekst } from '../ui.js';
import { programmaVoortgang, oefeningVoortgang, inVolgordeVanTijd } from '../regels.js';
import { grafiek } from '../grafiek.js';

function schemaDeel(s) {
  const weken = [...new Set(s.plekken.map((x) => x.week))];
  return h('div.weken', { role: 'img', 'aria-label': `${s.gedaan} van ${s.totaal} sessies gedaan` }, weken.map((w) =>
    h('div', {}, s.plekken.filter((x) => x.week === w).map((x) => h(x.gedaan ? 'i.gedaan' : x.overgeslagen ? 'i.over' : 'i', {})), h('span', {}, String(w)))));
}

/** Waar ik sta in het schema (E13) en de voortgang per oefening (E14). */
export function voortgang(app) {
  const s = programmaVoortgang(app.programma, app.workouts);
  const oefeningen = [...app.oefeningen.values()].map((x) => ({ ...x, lichaamsgewicht: x.eenheid === 'lichaamsgewicht' }));
  const waar = (p) => `${datumTekst(p.start)}, ${p.week ? `week ${p.week}, ` : ''}${app.sessieNaam(p)}`;
  const inhoud = h('div', {});
  const toonOefening = (oef) => {
    const v = oefeningVoortgang(app.workouts, oef.id, oef.lichaamsgewicht), na = oef.lichaamsgewicht ? 'reps' : oef.eenheid;
    if (!v.punten.length) return inhoud.replaceChildren(h('p.stil', {}, 'Je hebt deze oefening nog niet gedaan.'));
    const uitleg = h('p.gekozen', { id: 'punt', 'aria-live': 'polite' });
    const kies = (p) => uitleg.replaceChildren(h('b', {}, setsTekst(p.sets)), h('span.stil', {}, waar(p)));
    inhoud.replaceChildren(
      h('div.top', {},
        h('div', {}, h('p.groot', { id: 'hoogste' }, `${getal(v.hoogste)} ${na}`), h('p.stil', {}, oef.lichaamsgewicht ? 'meeste reps in één set' : 'hoogste gewicht')),
        v.punten.length > 1 && h(v.verschil > 0 ? 'p.goed' : 'p.stil', { id: 'verschil' }, v.verschil > 0 ? `+${getal(v.verschil)} ${oef.lichaamsgewicht ? 'reps' : 'kg'} sinds de eerste keer` : 'gelijk aan de eerste keer')),
      v.punten.length > 1 ? grafiek(v.punten, `${oef.naam}: ${oef.lichaamsgewicht ? 'meeste reps' : 'hoogste gewicht'} per training`, kies)
        : h('p.stil', {}, 'De grafiek verschijnt zodra je deze oefening twee keer gedaan hebt.'),
      v.punten.length > 1 ? uitleg : '',
      h('h2', {}, 'Per training'),
      h('ul.regels', {}, [...v.punten].reverse().map((p) => h('li', {}, h('span', {}, waar(p)), h('b', {}, setsTekst(p.sets))))));
  };

  const gedaan = oefeningen.filter((x) => oefeningVoortgang(app.workouts, x.id, x.lichaamsgewicht).punten.length);
  const rest = oefeningen.filter((x) => !x.verwijderd && !gedaan.includes(x));
  // Eerst de oefening die je het laatst bekeek, anders de eerste van je laatste training.
  const laatste = inVolgordeVanTijd(app.workouts).at(-1)?.oefeningen.find((x) => x.sets.length)?.id;
  const start = gedaan.find((x) => x.id === app.voortgangOefening) ?? gedaan.find((x) => x.id === laatste) ?? gedaan[0];
  const optie = (x) => h('option', { value: x.id, selected: x === start }, x.naam);
  const keuze = h('select', { id: 'oefening', onchange: () => { app.voortgangOefening = keuze.value; toonOefening(oefeningen.find((x) => x.id === keuze.value)); } },
    gedaan.map(optie), rest.length > 0 && h('optgroup', { label: 'Nog niet gedaan' }, rest.map(optie)));
  if (start) toonOefening(start);

  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, s.totaal ? app.programma.naam : 'Geen programma'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, s.totaal ? `${s.gedaan} van ${s.totaal} sessies` : 'Voortgang'),
      s.overgeslagen > 0 && h('p.stil', {}, `${s.overgeslagen} overgeslagen`),
      s.totaal > 0 && schemaDeel(s)),
    h('main', {}, start ? [h('label.veld', {}, 'Oefening', keuze), inhoud]
      : h('p', {}, 'Na je eerste training zie je hier je voortgang per oefening.')),
  ];
}
