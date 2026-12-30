import { h, getal, oefeningLijst, stapper } from '../ui.js';
import { GRENZEN, kanKoppelen, repsTekst, wekenTekst, sessieFout } from '../model.js';

export const oefeningRij = (o, doe, rechts) => h('li', {}, h('button', { type: 'button', onclick: doe }, h('span', {}, h('b', {}, o.naam), h('small', {}, o.perKant ? `${o.eenheid}, reps per kant` : o.eenheid)), h('span.rechts', {}, rechts)));

/** Eén sessie bekijken en samenstellen (E27). */
export function sessie(app) {
  const s = app.huidigeSessie(), open = app.gepland(s.id), vol = s.oefeningen.length > 0;
  const rij = (x, i, l) => {
    const eerste = l[i + 1]?.superset && l[i + 1].superset === x.superset;
    return h('button', { type: 'button', onclick: () => app.openDoel(x.id) },
      h('span', {}, h('b', {}, x.naam), h('small', {}, [`${x.sets} × ${x.reps.replace(' reps', '')}`, !x.lichaamsgewicht && `stap ${getal(x.stap)} kg`, !eerste && (x.rustSec ? `rust ${x.rustSec} s` : 'geen timer')].filter(Boolean).join(', '))),
      h('span.rechts', {}, x.lichaamsgewicht ? h('small', {}, 'lichaamsgewicht') : x.startgewicht === null ? h('small', {}, 'geen startgewicht') : [h('b', {}, `${getal(x.startgewicht)} ${x.eenheid}`), h('small', {}, 'start')]));
  };
  const plan = app.plan(s.id);
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Sessie'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
      h('h1', { tabindex: -1 }, s.naam),
      h('p.stil', {}, open.length ? `Nog ${open.length} keer gepland, in ${wekenTekst(open.map((p) => p.week))}` : 'Niet gepland')),
    h('main', {},
      app.melding?.geldt && h('p.melding', {}, app.melding.geldt),
      vol ? oefeningLijst(plan, (x) => rij(x, plan.indexOf(x), plan)) : h('p', {}, 'Deze sessie is nog leeg. Voeg de oefeningen toe die je wilt doen.'),
      vol && h('p.stil', {}, 'Tik op een oefening om sets, reps, gewicht, rust of plaats te wijzigen.'),
      h('div.stapel.ruim', {},
        vol && h('button.knop', { type: 'button', onclick: () => app.bereidVoor(s.id, 'sessie') }, 'Nu trainen'),
        h('div.rij', {}, h('button.knop', { type: 'button', onclick: app.hernoemSessie }, 'Naam wijzigen'), h('button.knop', { type: 'button', onclick: app.kopieerSessie }, 'Kopiëren')),
        h('button.knop.weg', { type: 'button', onclick: app.verwijderSessie }, 'Sessie verwijderen'))),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: app.kiesOefening }, 'Oefening toevoegen'),
      // Gemaakt vanuit een week: meteen erin zetten.
      app.sessieVan === 'weekkies' && vol && h('button.knop', { type: 'button', onclick: () => app.kiesSessie(s.id) }, `In week ${app.weekNr()} zetten`)),
  ];
}

/** Lijst van oefeningen met een zoekveld. Wat er `al` in zit, is niet te kiezen (A5). */
export function zoekLijst(app, al, doe, onder) {
  const lijst = h('ul.lijst'), leeg = h('p.stil', { hidden: true }, 'Niets gevonden. Maak ze hieronder.');
  const vul = (zoek = '') => {
    const l = app.keuzeOefeningen().filter((o) => o.naam.toLowerCase().includes(zoek.trim().toLowerCase()));
    lijst.replaceChildren(...[...l.filter((o) => !al(o)), ...l.filter(al)].map((o) => {
      const li = oefeningRij(o, () => doe(o.id), al(o) ? h('small', {}, 'zit al in deze sessie') : h('b.start', {}, 'Kies'));
      li.firstChild.disabled = al(o);
      if (onder) li.querySelector('small').textContent = onder(o);
      return li;
    }));
    leeg.hidden = l.length > 0;
  };
  const zoek = h('input', { id: 'zoek', type: 'search', autocomplete: 'off', placeholder: 'Zoek een oefening', 'aria-label': 'Zoek een oefening', oninput: () => vul(zoek.value) });
  vul();
  return { zoek, lijst, leeg };
}
/** Een oefening kiezen voor deze sessie (A2, A5). */
export function kies(app) {
  const s = app.huidigeSessie(), { zoek, lijst, leeg } = zoekLijst(app, (o) => s.oefeningen.some((x) => x.id === o.id), app.voegOefeningToe);
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, s.naam), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Kies een oefening')),
    h('main', {}, h('div.veld', {}, zoek), lijst, leeg),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: () => app.openOefening(null, zoek.value.trim()) }, 'Nieuwe oefening maken')),
  ];
}

/** Sets, reps, gewicht, rust en plaats van één oefening in een sessie. */
export function doel(app) {
  const s = app.huidigeSessie(), i = s.oefeningen.findIndex((x) => x.id === app.oefeningId), rij = s.oefeningen[i];
  const plan = app.plan(s.id), oef = plan[i], partner = plan.find((x) => oef.superset && x.superset === oef.superset && x.id !== oef.id);
  const getalVeld = (id, label) => h('input', { id, type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': label, value: rij[id], onfocus: (e) => e.target.select() });
  const vakken = { sets: getalVeld('sets', 'Sets'), min: getalVeld('min', 'Reps van'), max: getalVeld('max', 'Reps tot') };
  const stappers = {
    ...(!oef.lichaamsgewicht && {
      startgewicht: stapper({ id: 'startgewicht', label: 'Startgewicht', waarde: rij.startgewicht, stap: rij.stap || 1, min: GRENZEN.startgewicht[0], max: GRENZEN.startgewicht[1], eenheid: oef.eenheid }),
      stap: stapper({ id: 'stap', label: 'Stap bij een verhoging', waarde: rij.stap, stap: 0.5, min: GRENZEN.stap[0], max: GRENZEN.stap[1], eenheid: 'kg' }),
    }),
    // De eerste van een superset heeft geen eigen rust: je gaat meteen door.
    ...(!rij.superset && { rustSec: stapper({ id: 'rustSec', label: 'Rusttijd', waarde: rij.rustSec, stap: 15, min: GRENZEN.rustSec[0], max: GRENZEN.rustSec[1], eenheid: 'seconden', geheel: true }) }),
  };
  const veldVan = { ...vakken, ...Object.fromEntries(Object.entries(stappers).map(([k, v]) => [k, v.veld])) };
  const fout = h('p.fout', { role: 'alert' });
  const lees = () => ({
    ...rij,
    ...Object.fromEntries(Object.entries(vakken).map(([k, v]) => [k, /^\s*\d+\s*$/.test(v.value) ? Number(v.value) : NaN])),
    ...Object.fromEntries(Object.entries(stappers).map(([k, v]) => [k, k === 'startgewicht' && !v.veld.value.trim() ? null : v.lees()])),
  });
  /** Bewaart de velden en eventueel meteen een tweede wijziging, zoals verplaatsen. Geeft false bij foute invoer. */
  const bewaar = async (verder) => {
    const nieuw = lees(), f = sessieFout({ ...s, oefeningen: s.oefeningen.map((x) => (x === rij ? nieuw : x)) }, [], [...app.oefeningen.values()]);
    for (const [k, v] of Object.entries(veldVan)) v.setAttribute('aria-invalid', String(f?.veld === k));
    fout.textContent = f?.tekst ?? '';
    if (f) { veldVan[f.veld]?.focus(); return false; }
    return app.bewaarDoel(nieuw, verder);
  };
  app.form = { gewijzigd: () => JSON.stringify(lees()) !== JSON.stringify(rij), bewaar };
  const kan = kanKoppelen(s, rij.id), volgende = plan[i + 1];
  const knop = (tekst, soort, aan) => h('button.knop', { type: 'button', disabled: !aan, onclick: () => bewaar(soort) }, tekst);
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, `${s.naam}, oefening ${i + 1} van ${plan.length}`), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, oef.naam)),
    h('main', {},
      h('div.velden.drie', {}, h('label', {}, 'Sets', vakken.sets), h('label', {}, 'Reps van', vakken.min), h('label', {}, 'tot', vakken.max)),
      fout,
      Object.values(stappers).map((v) => v.deel),
      !oef.lichaamsgewicht && h('p.stil.uitleg', {}, `Leeg startgewicht: je kiest zelf bij de eerste keer. Haal je in alle sets ${repsTekst({ min: rij.max, max: rij.max }, oef.perKant)}, dan komt de stap erbij.`),
      h('div.drie.uitleg', {}, knop('Omhoog', 'omhoog', i > 0), knop('Omlaag', 'omlaag', i < plan.length - 1), partner ? knop('Los', 'los', true) : knop('Superset', 'koppel', kan)),
      h('p.stil', {}, partner ? `Superset met ${partner.naam}: meteen na elkaar, zonder rust.` : kan ? `Superset: meteen verder met ${volgende.naam}, zonder rust.` : 'Superset kan alleen met de volgende oefening, als die nog vrij is.')),
    h('div.onder', {}, h('button.knop.hoofd', { type: 'button', onclick: () => bewaar() }, 'Bewaren'), h('button.knop.weg', { type: 'button', onclick: app.haalUitSessie }, 'Uit deze sessie halen')),
  ];
}
