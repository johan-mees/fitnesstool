import { h, getal, leesGetal, eenheid, setTekst, setsTekst } from '../ui.js';
import { rustBlok } from '../timer.js';

let getoond = 0;

function stapper({ id, label, waarde, stap, min, max, eenheid: na, geheel }) {
  const veld = h('input', { id, type: 'text', inputmode: geheel ? 'numeric' : 'decimal', autocomplete: 'off', placeholder: '–', value: waarde === null ? '' : getal(waarde), onfocus: (e) => e.target.select() });
  const lees = () => {
    const n = leesGetal(veld.value);
    return n >= min && n <= max && (!geheel || Number.isInteger(n)) ? n : NaN;
  };
  const wijzig = (d) => { const n = leesGetal(veld.value); veld.value = getal(Math.min(max, Math.max(min, Math.round(((n || 0) + d) * 100) / 100))); };
  const knop = (d, t, naam) => h('button', { type: 'button', 'aria-label': `${label} ${naam}`, onclick: () => wijzig(d) }, t);
  return { veld, lees, deel: h('div.stapper', {}, h('label', { for: id }, label),
    h('div', {}, knop(-stap, '−', 'verlagen'), h('div', {}, veld, h('span.stil', {}, na)), knop(stap, '+', 'verhogen'))) };
}

/** Eén set tegelijk registreren of corrigeren (E4, E5, E6, E10). */
export function oefening(app) {
  const oef = app.actief(), sets = app.setsVan(oef.id), nr = app.corrigeer;
  const { gewicht, verhoogd, vorige } = app.voorstel(oef);
  const klaar = nr === null && app.isKlaar(oef);
  const totaal = app.oefeningen().reduce((n, x) => n + x.sets, 0);
  const gedaan = app.oefeningen().reduce((n, x) => n + app.setsVan(x.id).length, 0);
  const set = nr === null ? null : sets[nr];
  const kg = !oef.lichaamsgewicht && !klaar && stapper({ id: 'gewicht', label: 'Gewicht', waarde: set ? set.gewicht : sets.at(-1)?.gewicht ?? gewicht, stap: oef.stap || 1, min: 0, max: 500, eenheid: eenheid(oef) });
  const reps = !klaar && stapper({ id: 'reps', label: 'Reps', waarde: set ? set.reps : oef.max, stap: 1, min: 1, max: 100, eenheid: /kant/.test(oef.reps) ? 'reps per kant' : 'reps', geheel: true });
  const fout = h('p.fout', { role: 'alert', hidden: true });
  const bewaar = () => {
    // Een dubbele tik mag niet ook de volgende set bewaren.
    if (performance.now() - getoond < 600) return;
    const g = kg ? kg.lees() : null, r = reps.lees();
    const slecht = Number.isNaN(g) ? kg : Number.isNaN(r) ? reps : null;
    if (!slecht) return app.bewaarSet({ gewicht: g, reps: r });
    fout.textContent = slecht === kg ? 'Vul een gewicht in van 0 tot 500 kg' : 'Vul een aantal reps in van 1 tot 100';
    fout.hidden = false;
    slecht.veld.focus();
  };
  getoond = performance.now();
  const notitie = app.notities[oef.id];
  return [
    rustBlok(app, false),
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `Training ${app.workout.training}, ${gedaan} van ${totaal} sets gedaan`), h('button.link', { type: 'button', onclick: app.terug }, 'Lijst')),
      h('h1', { tabindex: -1 }, oef.naam),
      h('div.balk', {}, h('i', { breedte: `${Math.min(100, gedaan / totaal * 100)}%` }))),
    h('main', {},
      h('div.rij', {}, h('h2', {}, klaar ? 'Alle sets gedaan' : set ? `Set ${nr + 1} corrigeren` : `Set ${sets.length + 1} van ${oef.sets}`), h('p.stil', {}, `Doel: ${oef.reps}${/kant/.test(oef.reps) ? '' : ' reps'}`)),
      h('p.stil', {}, vorige ? `Vorige keer: ${setsTekst(vorige.sets)}` : 'Eerste keer in deze training'),
      oef.superset && h('p.stil', {}, 'Superset: curl en pushdown meteen na elkaar'),
      verhoogd && !sets.length && h('p.melding', {}, `Alle reps gehaald, dus vandaag ${getal(oef.stap)} kg erbij`),
      kg && kg.deel, reps && reps.deel, fout,
      sets.length > 0 && h('ul.sets', {}, sets.map((s, i) => h('li', {}, h('button', { type: 'button', 'aria-pressed': String(i === nr), onclick: () => app.corrigeerSet(oef.id, i) }, `Set ${i + 1}: ${setTekst(s)}`, h('em', {}, 'Corrigeer'))))),
      h('div.rij.notitie', {}, h('span', { 'data-notitie': true }, notitie ? `Notitie: ${notitie}` : 'Nog geen notitie'), h('button.link', { type: 'button', onclick: () => app.wijzigNotitie(oef.id) }, 'Wijzig'))),
    h('div.onder', {}, ...(set ? [
      h('button.knop.hoofd', { type: 'button', onclick: bewaar }, 'Correctie bewaren'),
      h('div.rij', {}, h('button.knop', { type: 'button', onclick: app.stopCorrigeren }, 'Terug'), h('button.knop.weg', { type: 'button', onclick: app.wisSet }, 'Set wissen')),
    ] : [h('button.knop.hoofd', { type: 'button', onclick: klaar ? app.terug : bewaar }, klaar ? 'Kies volgende oefening' : 'Set klaar')])),
  ];
}
