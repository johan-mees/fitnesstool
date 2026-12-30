import { h, menu, datumTekst, aantal, getal, eenheid, stapper } from '../ui.js';
import { TRAININGEN, oefeningenVoor, aanpasSleutel } from '../schema.js';
import { GRENZEN } from '../backup.js';

/** Back-up, CSV en schema (E17, E18, E19, E22). */
export function instellingen(app) {
  const kies = h('input', { id: 'herstel', type: 'file', accept: '.txt,.json,text/plain,application/json', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) app.zetTerug(f); } });
  const rij = (t) => {
    const oefs = oefeningenVoor({ training: t }, app.aanpassingen), zonder = oefs.filter((x) => !x.lichaamsgewicht && x.startgewicht === null).length;
    return h('li', {}, h('button', { type: 'button', onclick: () => app.toonSchema(t) },
      h('span', {}, h('b', {}, `Training ${t}`), h('small', {}, aantal(oefs.length, 'oefening', 'oefeningen'))),
      h('span.rechts', {}, h('b.start', {}, 'Open'), zonder > 0 && h('small', {}, `${zonder} zonder startgewicht`))));
  };
  return [
    h('header', {}, h('h1', { tabindex: -1 }, 'Instellingen'), h(app.offline?.goed ? 'p.stil.goed' : 'p.stil', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…')),
    h('main', {},
      h('h2', {}, 'Back-up'),
      h('p.stil', { id: 'laatste' }, app.laatsteBackup ? `Laatste back-up: ${datumTekst(app.laatsteBackup)}` : 'Je hebt nog geen back-up gemaakt'),
      h('div.stapel', {},
        h('button.knop.hoofd', { type: 'button', onclick: app.bewaarBackup }, 'Back-up bewaren'),
        h('div.rij', {}, h('button.knop', { type: 'button', onclick: () => kies.click() }, 'Terugzetten'), h('button.knop', { type: 'button', onclick: app.bewaarCsv }, 'CSV voor Excel')), kies),
      h('p.stil', {}, 'Je resultaten staan alleen op deze telefoon. Bewaar een back-up op een andere plaats, bijvoorbeeld in Google Drive.'),
      app.toonGeluid && h('h2', {}, 'Rusttimer'),
      app.toonGeluid && h('ul.lijst', {}, h('li', {}, h('button', { type: 'button', 'aria-pressed': String(app.geluid), onclick: app.zetGeluid },
        h('span', {}, h('b', {}, 'Geluid na de rust'), h('small', {}, 'In de stille stand hoor je niets')), h('span.rechts', {}, h(app.geluid ? 'b.goed' : 'b', {}, app.geluid ? 'Aan' : 'Uit'))))),
      h('h2', {}, 'Schema aanpassen'),
      h('ul.lijst', {}, Object.keys(TRAININGEN).map(rij)),
      h('h2', {}, 'Hulp'),
      h('button.knop.hulp', { type: 'button', onclick: () => app.toon('uitleg') }, 'Zo werkt de app')),
    menu(app, 'instellingen'),
  ];
}

/** De oefeningen van één training. */
export function schema(app) {
  const t = app.schemaTraining;
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Schema aanpassen'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, `Training ${t}`)),
    h('main', {}, h('ul.lijst', {}, oefeningenVoor({ training: t }, app.aanpassingen).map((x) => h('li', {}, h('button', { type: 'button', onclick: () => app.pasAan(x.id) },
      h('span', {}, h('b', {}, x.naam), h('small', {}, `${x.lichaamsgewicht ? '' : `stap ${getal(x.stap)} kg, `}rust ${x.rustSec} s`)),
      h('span.rechts', {}, h('b', {}, x.lichaamsgewicht ? '' : x.startgewicht === null ? '–' : `${getal(x.startgewicht)} ${eenheid(x)}`),
        app.aanpassingen[aanpasSleutel(t, x.id)] && h('small.goed', {}, 'aangepast'))))))),
  ];
}

/** Startgewicht, stap en rusttijd van één oefening (E22). */
export function aanpassen(app) {
  const zoek = (a) => oefeningenVoor({ training: app.schemaTraining }, a).find((x) => x.id === app.schemaOefening);
  const oef = zoek(app.aanpassingen), basis = zoek({});
  const veld = (id, label, stap, na, geheel) => stapper({ id, label, waarde: oef[id], stap, min: GRENZEN[id][0], max: GRENZEN[id][1], eenheid: na, geheel });
  const velden = {
    ...(!oef.lichaamsgewicht && { startgewicht: veld('startgewicht', 'Startgewicht', oef.stap || 1, eenheid(oef)), stap: veld('stap', 'Stap bij een verhoging', 0.5, 'kg') }),
    rustSec: veld('rustSec', 'Rusttijd', 15, 'seconden', true),
  };
  const fout = h('p.fout', { role: 'alert' });
  const bewaar = () => {
    const nieuw = {};
    for (const [k, v] of Object.entries(velden)) {
      // Leeg betekent: de waarde uit het schema.
      if (!v.veld.value.trim()) continue;
      const n = v.lees();
      if (Number.isNaN(n)) { fout.textContent = `Vul een getal in van ${GRENZEN[k][0]} tot ${GRENZEN[k][1]}`; v.veld.focus(); return; }
      if (n !== basis[k]) nieuw[k] = n;
    }
    app.bewaarAanpassing(nieuw);
  };
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, `Training ${oef.training}`), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, oef.naam),
      h('p.stil', {}, `Schema: ${basis.startgewicht === null ? '' : `start ${getal(basis.startgewicht)} kg, `}${oef.lichaamsgewicht ? '' : `stap ${getal(basis.stap)} kg, `}rust ${basis.rustSec} s`)),
    h('main', {}, Object.values(velden).map((v) => v.deel), fout,
      !oef.lichaamsgewicht && h('p.stil.uitleg', {}, 'Het startgewicht telt alleen zolang je deze oefening nog niet gedaan hebt in deze training.')),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: bewaar }, 'Bewaren'),
      app.aanpassingen[aanpasSleutel(oef.training, oef.id)] && h('button.knop', { type: 'button', onclick: () => app.bewaarAanpassing({}) }, 'Terug naar het schema')),
  ];
}
