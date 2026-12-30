import { h, datumTekst, sessieTekst, aantal, isoLokaal } from '../ui.js';

/** Alle workouts, nieuwste eerst (E11). */
export function geschiedenis(app) {
  const l = app.workouts.filter((w) => w.status === 'klaar').sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
  const delen = [];
  for (const w of l) {
    // Eenzelfde weeknummer in een ander programma krijgt een eigen kop.
    const sleutel = `${w.week} ${w.programma}`;
    if (delen.at(-1)?.sleutel !== sleutel) delen.push({ sleutel, week: w.week, ul: h('ul.lijst') });
    const sets = w.oefeningen.reduce((n, x) => n + x.sets.length, 0);
    delen.at(-1).ul.append(h('li', {}, h('button', { type: 'button', onclick: () => app.open(w) },
      h('span', {}, h('b', {}, app.sessieNaam(w)), h('small', {}, datumTekst(w.start))),
      h('span.rechts', {}, h('b', {}, aantal(sets, 'set', 'sets')), h('small', {}, w.einde ? `${Math.round((Date.parse(w.einde) - Date.parse(w.start)) / 60000)} min` : 'duur onbekend')))));
  }
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, aantal(l.length, 'training', 'trainingen')), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Geschiedenis')),
    h('main', {},
      !l.length && h('p', {}, 'Nog geen trainingen. Na je eerste training vind je ze hier terug.'),
      delen.flatMap((d) => [h('h2', {}, d.week ? `Week ${d.week}` : 'Losse sessie'), d.ul])),
    !app.workout && app.keuzeSessies().some((s) => s.oefeningen.length) && h('div.onder', {}, h('button.knop', { type: 'button', onclick: () => app.toon('toevoegen') }, 'Oude training toevoegen')),
  ];
}

export const datumVelden = (start, minuten, bijWijziging) => {
  const iso = isoLokaal(new Date(start)), max = isoLokaal(new Date()).slice(0, 10);
  const v = {
    datum: h('input', { id: 'datum', type: 'date', max, value: iso.slice(0, 10), onchange: bijWijziging }),
    tijd: h('input', { id: 'tijd', type: 'time', value: iso.slice(11, 16), onchange: bijWijziging }),
    minuten: h('input', { id: 'minuten', type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'onbekend', value: minuten ?? '', onchange: bijWijziging }),
  };
  return {
    deel: h('div.velden', {}, h('label', {}, 'Datum', v.datum), h('label', {}, 'Begonnen om', v.tijd), h('label', {}, 'Duur in minuten', v.minuten)),
    /** { start, einde } of { fout }. */
    lees() {
      const d = new Date(`${v.datum.value}T${v.tijd.value}`), m = v.minuten.value.trim();
      if (Number.isNaN(d.getTime())) return { fout: 'Vul een datum en een tijd in' };
      if (d > new Date()) return { fout: 'De training kan niet in de toekomst liggen' };
      if (m && !(/^\d+$/.test(m) && m >= 1 && m <= 600)) return { fout: 'Vul een duur in van 1 tot 600 minuten, of laat ze leeg' };
      return { start: isoLokaal(d), einde: m ? isoLokaal(new Date(d.getTime() + m * 60000)) : null };
    },
  };
};

/** Een eerdere training achteraf invoeren (E12). */
export function toevoegen(app) {
  const plekken = app.voortgang().plekken, eerste = Math.max(0, plekken.findIndex((s) => !s.gedaan && !s.overgeslagen));
  const los = app.keuzeSessies().filter((s) => s.oefeningen.length).map((s) => ({ sessie: s.id, week: null, nr: null, plek: null }));
  const alle = [...plekken, ...los];
  const optie = (s, i) => h('option', { value: i, selected: i === eerste }, s.plek ? `${sessieTekst(s)}: ${app.sessieNaam(s)}${s.gedaan ? ' (gedaan)' : ''}` : app.sessieNaam(s));
  const keuze = h('select', { id: 'sessie' }, plekken.map(optie), los.length > 0 && h('optgroup', { label: 'Losse sessie' }, los.map((s, i) => optie(s, plekken.length + i))));
  const velden = datumVelden(Date.now() - 3600000, null), fout = h('p.fout', { role: 'alert' });
  const verder = () => {
    const r = velden.lees();
    if (r.fout) fout.textContent = r.fout; else app.voegToe(alle[keuze.value], r.start, r.einde);
  };
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Achteraf invoeren'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Training toevoegen')),
    h('main', {}, h('label.veld', {}, 'Sessie', keuze), velden.deel, fout),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: verder }, 'Verder naar de sets')),
  ];
}
