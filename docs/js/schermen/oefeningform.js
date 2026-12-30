import { h } from '../ui.js';
import { EENHEDEN, MAX, oefeningFout } from '../model.js';

/** Een oefening maken, bekijken en wijzigen (E26). */
export function oefeningform(app) {
  const oud = app.oefeningId ? app.oefeningen.get(app.oefeningId) : { naam: app.nieuweNaam ?? '', eenheid: 'kg', perKant: false };
  const vast = oud.id && app.resultaten(oud.id) > 0;
  let perKant = oud.perKant;
  const naam = h('input', { id: 'naam', type: 'text', maxlength: MAX.oefeningNaam, autocomplete: 'off', value: oud.naam, placeholder: 'bijvoorbeeld Lat Pulldown' });
  const eenheid = h('select', { id: 'eenheid', disabled: vast }, EENHEDEN.map((x) => h('option', { value: x, selected: x === oud.eenheid }, x)));
  const stand = h('b');
  const kant = h('button', { id: 'perKant', type: 'button', disabled: vast, onclick: () => { perKant = !perKant; toonKant(); } }, h('span', {}, 'Reps per kant', h('small', {}, 'Je telt links en rechts apart')), h('span.rechts', {}, stand));
  const toonKant = () => { kant.setAttribute('aria-pressed', String(perKant)); stand.textContent = perKant ? 'Aan' : 'Uit'; stand.className = perKant ? 'goed' : ''; };
  toonKant();
  const notitie = h('textarea', { id: 'notitie', maxlength: MAX.notitie, value: oud.notitie ?? '', placeholder: 'bijvoorbeeld stoel op stand 4' });
  const fout = h('p.fout', { role: 'alert' });
  const lees = () => {
    const { notitie: _, ...rest } = oud, n = notitie.value.trim();
    return { ...rest, naam: naam.value.trim(), eenheid: eenheid.value, perKant, ...(n && { notitie: n }) };
  };
  const bewaar = async () => {
    const nieuw = lees(), f = oefeningFout(nieuw, [...app.oefeningen.values()]);
    naam.setAttribute('aria-invalid', String(f?.veld === 'naam'));
    fout.textContent = f?.tekst ?? '';
    if (f) { naam.focus(); return false; }
    return app.bewaarOefening(nieuw);
  };
  app.form = { gewijzigd: () => ['naam', 'eenheid', 'perKant', 'notitie'].some((k) => (lees()[k] ?? '') !== (oud[k] ?? '')), bewaar };
  const zitIn = oud.id ? app.sessiesMet(oud.id) : [];
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, app.formVan === 'kies' ? app.huidigeSessie().naam : app.formVan === 'wissel' ? 'Voor je workout' : 'Oefening'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, oud.id ? oud.naam : 'Nieuwe oefening')),
    h('main', {},
      h('label.veld', {}, 'Naam', naam), fout,
      h('label.veld', {}, 'Eenheid', eenheid),
      vast && h('p.stil', {}, `De eenheid ligt vast, want je hebt al resultaten in ${oud.eenheid}. Wil je een andere eenheid, maak dan een nieuwe oefening.`),
      h('ul.lijst', {}, h('li', {}, kant)),
      h('label.veld.uitleg', {}, 'Notitie', notitie),
      zitIn.length > 0 && h('h2.uitleg', {}, 'Zit in'),
      zitIn.length > 0 && h('ul.lijst', {}, zitIn.map((s) => h('li', {}, h('button', { type: 'button', onclick: () => app.verlaat(() => app.openSessie(s.id)) }, h('b', {}, s.naam), h('b.start', {}, 'Open')))))),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: bewaar }, 'Bewaren'),
      oud.id && h('button.knop.weg', { type: 'button', onclick: app.verwijderOefening }, 'Oefening verwijderen')),
  ];
}
