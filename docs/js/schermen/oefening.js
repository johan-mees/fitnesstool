import { h, getal, setTekst, setsTekst, stapper, oordeel, gewichtKeuze, vormTekst } from '../ui.js';
import { rustBlok } from '../timer.js';

let getoond = 0;

/** Eén set tegelijk registreren of corrigeren (E4, E5, E6, E10). */
export function oefening(app) {
  const oef = app.actief(), sets = app.setsVan(oef.id), nr = app.corrigeer;
  const lijst = app.lijst(), { gewicht, verhoogd, remt, gekozen, vorige, elders } = app.voorstel(oef);
  const klaar = nr === null && app.isKlaar(oef);
  const keuze = klaar && app.gewichtKeuze(oef);
  const totaal = lijst.reduce((n, x) => n + x.sets, 0);
  const gedaan = lijst.reduce((n, x) => n + app.setsVan(x.id).length, 0);
  const set = nr === null ? null : sets[nr];
  const kg = !oef.lichaamsgewicht && !klaar && stapper({ id: 'gewicht', label: 'Gewicht', waarde: set ? set.gewicht : sets.at(-1)?.gewicht ?? gewicht, stap: oef.stap || 1, min: 0, max: 500, eenheid: oef.eenheid });
  const reps = !klaar && stapper({ id: 'reps', label: 'Reps', waarde: set ? set.reps : oef.max, stap: 1, min: 1, max: 100, eenheid: oef.perKant ? 'reps per kant' : 'reps', geheel: true });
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
  const notitie = app.oefeningen.get(oef.id).notitie;
  return [
    rustBlok(app, false),
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `${app.sessieNaam(app.workout)}, ${gedaan} van ${totaal} sets gedaan`), h('button.link', { type: 'button', onclick: app.terug }, 'Lijst')),
      h('h1', { tabindex: -1 }, oef.naam),
      h('div.balk', {}, h('i', { breedte: `${Math.min(100, gedaan / totaal * 100)}%` }))),
    h('main', {},
      h('div.rij', {}, h('h2', {}, klaar ? 'Alle sets gedaan' : set ? `Set ${nr + 1} corrigeren` : `Set ${sets.length + 1} van ${oef.sets}`), h('p.stil', {}, `Doel: ${oef.reps}`)),
      h('div.rij', {}, h('p.stil', {}, !vorige ? oef.sessie ? 'Eerste keer in deze sessie' : 'Nog niet eerder gedaan' : `${elders ? `Laatst in ${app.sessieNaam(elders)}` : 'Vorige keer'}: ${setsTekst(vorige.sets)}${app.metUitvoering ? vormTekst(vorige.uitvoering) : ''}`),
        !sets.length && h('button.link', { type: 'button', onclick: () => app.openWissel(oef.id) }, 'Wisselen')),
      oef.superset && h('p.stil', {}, `Superset: meteen na elkaar met ${lijst.find((x) => x.superset === oef.superset && x !== oef && x.id !== oef.id).naam}`),
      verhoogd && !sets.length && h('p.melding', {}, `Alle reps gehaald, dus vandaag ${getal(oef.stap)} kg erbij`),
      gekozen && !sets.length && h('p.melding', {}, `Vandaag ${getal(gewicht)} ${oef.eenheid}, zoals je vorige keer koos`),
      remt && !sets.length && h('p.melding.let', {}, `Alle reps gehaald, maar ${remt === 'twijfel' ? 'twijfel over de uitvoering' : 'de uitvoering was niet goed'}. Daarom blijft het ${getal(gewicht)} kg.`),
      keuze && h('div.sub', {}, h('p', {}, h('b', {}, 'Welk gewicht de volgende keer?')), gewichtKeuze(oef.naam, keuze.gewichten, keuze.waarde, keuze.anders, oef.eenheid, (g) => app.kiesVolgende(oef.id, g))),
      klaar && app.metUitvoering && h('div.sub', {}, h('p', {}, h('b', {}, 'Hoe was de uitvoering?')), oordeel(oef.naam, app.uitvoeringVan(oef.id), (k) => app.beoordeel(oef.id, k))),
      kg && kg.deel, reps && reps.deel, fout,
      sets.length > 0 && h('ul.sets', {}, sets.map((s, i) => h('li', {}, h('button', { type: 'button', 'aria-pressed': String(i === nr), onclick: () => app.corrigeerSet(oef.id, i) }, `Set ${i + 1}: ${setTekst(s)}`, h('em', {}, 'Corrigeer'))))),
      h('div.rij.notitie', {}, h('span', { 'data-notitie': true }, notitie ? `Notitie: ${notitie}` : 'Nog geen notitie'), h('button.link', { type: 'button', onclick: () => app.wijzigNotitie(oef.id) }, 'Wijzig'))),
    h('div.onder', {}, ...(set ? [
      h('button.knop.hoofd', { type: 'button', onclick: bewaar }, 'Correctie bewaren'),
      h('div.rij', {}, h('button.knop', { type: 'button', onclick: app.stopCorrigeren }, 'Terug'), h('button.knop.weg', { type: 'button', onclick: app.wisSet }, 'Set wissen')),
    ] : [h('button.knop.hoofd', { type: 'button', onclick: klaar ? app.terug : bewaar }, klaar ? 'Kies volgende oefening' : 'Set klaar')])),
  ];
}
