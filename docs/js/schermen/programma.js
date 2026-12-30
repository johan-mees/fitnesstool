import { h, aantal, stapper } from '../ui.js';
import { MAX } from '../model.js';

const terugKop = (app, boven, titel, onder) => h('header', {},
  h('div.rij', {}, h('p.stil', {}, boven), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
  h('h1', { tabindex: -1 }, titel), onder && h('p.stil', {}, onder));
const namen = (app, l) => l.map((p) => app.sessieNaam(p)).join(', ') || 'nog geen sessies';

/** Hoe ver een week is: gedaan, bezig of open. */
function weekStand(l) {
  const gedaan = l.filter((p) => p.gedaan).length, over = l.filter((p) => p.overgeslagen).length;
  const extra = over > 0 && h('small', {}, `${over} overgeslagen`);
  if (!l.length) return h('small', {}, 'leeg');
  if (gedaan + over === l.length) return gedaan ? [h('b.goed', {}, 'Gedaan'), extra] : h('small', {}, 'overgeslagen');
  return gedaan ? [h('b', {}, 'Bezig'), h('small', {}, `${gedaan} van ${l.length}`), extra] : [h('small', {}, 'open'), extra];
}

/** Alle weken van het programma (E28). */
export function programma(app) {
  const v = app.voortgang(), weken = app.programma.weken, open = v.totaal - v.gedaan - v.overgeslagen;
  return [
    terugKop(app, 'Programma aanpassen', app.programma.naam, [`${v.gedaan} gedaan`, v.overgeslagen > 0 && `${v.overgeslagen} overgeslagen`, `${open} open`].filter(Boolean).join(', ')),
    h('main', {},
      weken.length ? h('ul.lijst', {}, weken.map((w, i) => {
        const l = v.plekken.filter((p) => p.week === i + 1);
        return h('li', {}, h('button', { type: 'button', onclick: () => app.openWeek(w.id) }, h('span', {}, h('b', {}, `Week ${i + 1}`), h('small', {}, namen(app, l))), h('span.rechts', {}, weekStand(l))));
      })) : h('p', {}, 'Je programma is nog leeg. Voeg een eerste week toe.'),
      h('div.stapel.ruim', {}, h('button.knop', { type: 'button', onclick: app.hernoemProgramma }, 'Naam wijzigen'),
        h('div.twee', {}, h('button.knop', { type: 'button', disabled: !v.plekken.some((p) => app.bruikbaar(p.sessie)), onclick: () => app.herhaal({ vraagEerst: true }) }, 'Opnieuw beginnen'), h('button.knop', { type: 'button', onclick: app.maakProgramma }, 'Nieuw programma')),
        h('button.knop.weg', { type: 'button', onclick: app.verwijderProgramma }, 'Programma verwijderen'))),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: app.voegWeekToe }, 'Week toevoegen')),
  ];
}

/** Eén week: sessies toevoegen, wijzigen en weghalen. */
export function week(app) {
  const nr = app.weekNr(), l = app.voortgang().plekken.filter((p) => p.week === nr), n = app.programma.weken.length;
  return [
    terugKop(app, app.programma.naam, `Week ${nr}`, `week ${nr} van ${n}`),
    h('main', {},
      l.length ? h('ul.lijst', {}, l.map((p) => h('li', {}, h('button', { type: 'button', onclick: () => app.wijzigPlek(p.plek) },
        h('span', {}, h('b', {}, app.sessieNaam(p)), h('small', {}, `sessie ${p.nr}`)),
        h('span.rechts', {}, h('b.start', {}, 'Wijzig'), h(p.gedaan ? 'small.goed' : 'small', {}, p.gedaan ? 'gedaan' : p.overgeslagen ? 'overgeslagen' : 'open'))))))
        : h('p', {}, 'Deze week is nog leeg. Voeg de sessies toe die je wilt doen, in de volgorde die je wilt.'),
      h('div.stapel.ruim', {},
        l.length > 0 && h('button.knop', { type: 'button', onclick: () => app.toon('weekkopie') }, 'Week kopiëren'),
        n > 1 && h('div.twee', {}, h('button.knop', { type: 'button', disabled: nr === 1, onclick: () => app.verplaatsWeek(-1) }, 'Week eerder'), h('button.knop', { type: 'button', disabled: nr === n, onclick: () => app.verplaatsWeek(1) }, 'Week later')),
        h('button.knop.weg', { type: 'button', onclick: app.verwijderWeek }, 'Week verwijderen'))),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: () => app.kiesVoorWeek({ soort: 'toevoegen' }) }, 'Sessie toevoegen')),
  ];
}

/** Een week meermaals achteraan zetten (A7). */
export function weekkopie(app) {
  const nr = app.weekNr(), alle = app.programma.weken[nr - 1].plekken, mee = alle.filter((p) => app.bruikbaar(p.sessie));
  const weken = app.programma.weken.length, totaal = app.voortgang().totaal, plaats = MAX.weken - weken;
  const keer = stapper({ id: 'keer', label: 'Hoeveel keer?', waarde: 1, stap: 1, min: 1, max: Math.max(1, plaats), eenheid: 'weken erbij', geheel: true });
  const uitkomst = h('p.stil.uitleg', { id: 'uitkomst', 'aria-live': 'polite' }), fout = h('p.fout', { role: 'alert' });
  const toonUitkomst = () => { const k = keer.lees(); fout.textContent = ''; uitkomst.textContent = Number.isNaN(k) ? '' : `Je programma heeft daarna ${aantal(weken + k, 'week', 'weken')} en ${aantal(totaal + k * mee.length, 'sessie', 'sessies')}. De nieuwe weken komen achteraan.`; };
  for (const soort of ['click', 'input']) keer.deel.addEventListener(soort, toonUitkomst);
  toonUitkomst();
  const kopieer = () => { const k = keer.lees(); if (Number.isNaN(k)) { fout.textContent = `Vul een getal in van 1 tot ${plaats}`; keer.veld.focus(); } else app.kopieerWeek(k); };
  return [
    terugKop(app, app.programma.naam, `Week ${nr} kopiëren`, namen(app, mee)),
    h('main', {}, plaats > 0 ? [keer.deel, fout, uitkomst] : h('p', {}, `Een programma heeft hoogstens ${MAX.weken} weken.`),
      mee.length < alle.length && h('p.stil', {}, 'Sessies die je verwijderd of leeggemaakt hebt, gaan niet mee.')),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', disabled: plaats < 1, onclick: kopieer }, 'Kopiëren')),
  ];
}

/** Een sessie kiezen voor een week, of om een andere te vervangen (A8, D2, X4). */
export function weekkies(app) {
  const { soort, sessie, plek } = app.kiesVoor, nr = app.weekNr();
  const weg = sessie ?? app.voortgang().plekken.find((p) => p.plek === plek)?.sessie;
  const l = app.keuzeSessies().filter((s) => s.id !== weg);
  const doel = soort === 'overal' ? 'In plaats van ' + app.sessies.get(sessie).naam : soort === 'vervangen' ? `Week ${nr}, in plaats van ${app.sessies.get(weg).naam}` : `Week ${nr}`;
  return [
    terugKop(app, doel, 'Kies een sessie'),
    h('main', {}, l.length ? h('ul.lijst', {}, l.map((s) => h('li', {}, h('button', { type: 'button', disabled: !s.oefeningen.length, onclick: () => app.kiesSessie(s.id) },
      h('span', {}, h('b', {}, s.naam), s.oefeningen.length > 0 && h('small', {}, aantal(s.oefeningen.length, 'oefening', 'oefeningen'))),
      h('span.rechts', {}, s.oefeningen.length ? h('b.start', {}, 'Kies') : h('small', {}, 'heeft nog geen oefeningen'))))))
      : h('p', {}, soort === 'toevoegen' ? 'Je hebt nog geen sessie. Maak er eerst één.' : 'Je hebt geen andere sessie.')),
    // Bij overal vervangen kies je uit wat er al is.
    soort !== 'overal' && h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: app.nieuweSessie }, 'Nieuwe sessie maken')),
  ];
}
