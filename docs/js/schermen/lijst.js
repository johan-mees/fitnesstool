import { h, getal, setTekst, setsTekst, oefeningLijst, oordeel, gewichtKeuze, vormTekst } from '../ui.js';
import { rustBlok } from '../timer.js';

/** Tijdens de training: kiezen, hervatten, corrigeren en afronden (E3, E5, E7). */
export function lijst(app) {
  const oefs = app.lijst(), l = app.laatste;
  const totaal = oefs.reduce((n, x) => n + x.sets, 0), gedaan = oefs.reduce((n, x) => n + app.setsVan(x.id).length, 0);
  const allesKlaar = oefs.every(app.isKlaar);
  const rij = (oef) => {
    const sets = app.setsVan(oef.id), klaar = app.isKlaar(oef), { gewicht } = app.voorstel(oef);
    const onder = sets.length ? setsTekst(sets) : oef.lichaamsgewicht ? 'lichaamsgewicht' : gewicht === null ? 'kies gewicht' : `${getal(gewicht)} ${oef.eenheid}`;
    return h(sets.length && !klaar ? 'button.loopt' : 'button', { type: 'button', onclick: () => app.start(oef.id) },
      h('span', {}, h('b', {}, oef.naam), h('small', {}, onder), app.metUitvoering && app.uitvoeringVan(oef.id) && h('small', {}, `Uitvoering: ${vormTekst(app.uitvoeringVan(oef.id)).slice(2)}`), oef.voor && h('small', {}, `in plaats van ${app.oefeningen.get(oef.voor).naam}`), oef.extra && h('small', {}, 'toegevoegd voor vandaag')),
      h('span.rechts', {}, klaar ? h('b.goed', {}, 'Klaar') : sets.length ? [h('b', {}, 'Ga verder'), h('small', {}, `${sets.length} van ${oef.sets} sets`)] : h('b.start', {}, 'Start')));
  };
  const laatste = l && app.setsVan(l.id)[l.nr];
  // De vragen over wat net klaar is, bij een superset over allebei: het gewicht voor de volgende keer (E58) en de uitvoering (E48). Ze houden niets tegen.
  const net = l && oefs.find((x) => x.id === l.id), vragen = !net ? [] : oefs.filter((x) => (x === net || (net.superset && x.superset === net.superset)) && app.isKlaar(x)).flatMap((x) => {
    const k = app.gewichtKeuze(x), wie = h('b', {}, x.naam);
    return [
      ...(k ? [h('p', {}, wie, ': welk gewicht de volgende keer?'), ...gewichtKeuze(x.naam, k.gewichten, k.waarde, k.anders, x.eenheid, (g) => app.kiesVolgende(x.id, g))] : []),
      ...(app.metUitvoering ? [k ? h('p', {}, 'Hoe was de uitvoering?') : h('p', {}, wie, ': hoe was de uitvoering?'), oordeel(x.naam, app.uitvoeringVan(x.id), (w) => app.beoordeel(x.id, w))] : []),
    ];
  });
  return [
    rustBlok(app, true),
    h('header', {},
      h('div.rij', {}, h('p.stil', {}, `${app.sessieNaam(app.workout)}, ${gedaan} van ${totaal} sets gedaan`), h('button.link', { type: 'button', onclick: app.terug }, 'Startpagina')),
      h('h1', { tabindex: -1 }, allesKlaar ? 'Alles gedaan' : 'Kies een oefening'),
      h('div.balk', {}, h('i', { breedte: `${Math.min(100, gedaan / totaal * 100)}%` }))),
    h('main', {},
      vragen.length > 0 && h('div.vraag', {}, vragen),
      laatste && h('div.rij', {}, h('p.stil', {}, `Net bewaard: ${l.naam}, ${setTekst(laatste)}`), h('button.link', { type: 'button', onclick: () => app.corrigeerSet(l.id, l.nr) }, 'Corrigeer')),
      oefeningLijst(oefs, rij)),
    h('div.onder', {}, h('div.twee', {}, h('button.knop', { type: 'button', disabled: !oefs.some((x) => !app.setsVan(x.id).length), onclick: app.kiesWissel }, 'Wisselen'), h('button.knop', { type: 'button', onclick: () => app.openWissel(null) }, 'Toevoegen')),
      h(allesKlaar ? 'button.knop.hoofd' : 'button.knop', { type: 'button', onclick: app.rondAf }, gedaan ? allesKlaar ? 'Training afronden' : 'Training nu afronden' : 'Training annuleren')),
  ];
}
