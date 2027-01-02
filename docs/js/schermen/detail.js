import { h, getal, leesGetal, datumTekst, sessieTekst, setsTekst, vormTekst, oordeel, gewichtKeuze, isVol } from '../ui.js';
import { repsTekst, zetUitvoering, keuzeGewichten, zetVolgende } from '../model.js';
import { voorstel, zonderKeuze } from '../regels.js';
import { datumVelden } from './geschiedenis.js';

/** Tijdens een training is een oude training alleen te lezen (E54). */
const lezen = (app, w) => [
  h('header', {}, h('div.rij', {}, h('p.stil', {}, datumTekst(w.start, true)), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')),
    h('h1', { tabindex: -1 }, app.sessieNaam(w)), h('p.stil', {}, sessieTekst(w))),
  h('main', {}, h('p.melding.let', {}, 'Je bent aan het trainen. Corrigeren kan zodra je training klaar is.'),
    h('ul.regels.uitleg', {}, w.oefeningen.map((x) => h('li', {}, h('span', {}, app.oefeningNaam(x), app.metUitvoering && x.uitvoering && h('small.stil', {}, `Uitvoering: ${vormTekst(x.uitvoering).slice(2)}`), x.volgende !== undefined && h('small.stil', {}, `Gekozen voor de volgende keer: ${getal(x.volgende)} kg`)),
      h('b', {}, x.sets.length ? setsTekst(x.sets) : 'niet gedaan'))))),
];

/** Eén workout bekijken, corrigeren of achteraf invullen; alles wordt meteen bewaard (E11, E12). */
export function detail(app) {
  if (app.workout) return lezen(app, app.detail);
  const w = app.detail, plan = app.plan(w.sessie);
  const status = h('p.stil', { role: 'status' }, app.isNieuw(w) ? 'Wordt bewaard zodra je de eerste set invult' : 'Wijzigingen worden meteen bewaard');
  const kop = h('p', {}, datumTekst(w.start, true));
  const meld = (tekst, fout) => { status.textContent = tekst; status.className = fout ? 'fout' : 'goed'; };
  const bewaar = async (wijzig) => {
    try { await app.bewaarDetail(wijzig); meld(app.isNieuw(app.detail) ? 'Vul bij minstens één set reps in' : 'Bewaard', false); weg.hidden = app.isNieuw(app.detail); hervat.hidden = !app.kanHervatten(app.detail); }
    catch (e) { (isVol(e) ? console.warn : console.error)(e); meld(isVol(e) ? 'Niet bewaard: je telefoon is vol. Maak plaats vrij en probeer het opnieuw.' : 'Bewaren lukt niet. Probeer het opnieuw.', true); }
  };
  const weg = h('button.link', { type: 'button', hidden: app.isNieuw(w), onclick: () => app.verwijder(w) }, 'Verwijder');
  const hervat = h('button.knop', { type: 'button', hidden: !app.kanHervatten(w), onclick: app.hervat }, 'Training hervatten');

  const minuten = w.einde ? Math.round((Date.parse(w.einde) - Date.parse(w.start)) / 60000) : null;
  const velden = datumVelden(w.start, minuten, async () => {
    const r = velden.lees();
    if (r.fout) return meld(r.fout, true);
    await bewaar((x) => { x.start = r.start; x.einde = r.einde; });
    kop.textContent = datumTekst(r.start, true);
  });

  const blok = (x) => {
    const naam = app.oefeningNaam(x);
    const oef = plan.find((y) => y.id === x.id), licht = x.doel.eenheid === 'lichaamsgewicht' || !!oef?.lichaamsgewicht;
    const start = x.sets.at(-1)?.gewicht ?? (oef ? voorstel(app.workouts.filter((y) => y.id !== w.id), oef, w.start, app.metUitvoering).gewicht : null);
    const fout = h('p.fout', { role: 'alert' });
    // Pas te beoordelen als er sets zijn (E48). Zonder sets vervalt het oordeel.
    const vak = app.metUitvoering && h('div', {});
    let vorm = x.uitvoering ?? null;
    const tekenVorm = (zichtbaar) => {
      if (!vak) return;
      vak.hidden = !zichtbaar;
      vak.replaceChildren(oordeel(naam, vorm, async (k) => {
        const knop = k ?? vorm;
        vorm = k; tekenVorm(true);
        vak.querySelector(`.${knop}`).focus({ preventScroll: true });
        await bewaar((y) => zetUitvoering(y.oefeningen.find((q) => q.id === x.id), k));
        tekenGewicht(); // het oordeel bepaalt mee wat het zonder keuze wordt
      }));
    };
    tekenVorm(x.sets.length > 0);
    // Alleen als de gewichten verschillen (E58), en niet bij een oefening die enkel voor die dag was.
    const gewichtVak = oef && !licht && !x.voor && h('div.sub', {});
    const tekenGewicht = () => {
      if (!gewichtVak) return;
      const nu = app.detail.oefeningen.find((q) => q.id === x.id), l = keuzeGewichten(nu);
      gewichtVak.hidden = !l.length;
      gewichtVak.replaceChildren(...(l.length ? [h('p', {}, 'Welk gewicht de volgende keer?'), ...gewichtKeuze(naam, l, nu.volgende ?? null, zonderKeuze(app.detail, nu, oef, app.metUitvoering), x.doel.eenheid, async (g) => {
        const knop = g ?? nu.volgende;
        await bewaar((y) => zetVolgende(y.oefeningen.find((q) => q.id === x.id), g));
        tekenGewicht();
        gewichtVak.querySelector(`[data-kg="${knop}"]`)?.focus({ preventScroll: true });
      }).filter(Boolean)] : []));
    };
    tekenGewicht();
    const rijen = Array.from({ length: Math.max(x.doel.sets, x.sets.length) }, (_, i) => {
      const s = x.sets[i], veld = (soort, waarde, mode, doe) => h('input', { id: `${soort}-${x.id}-${i + 1}`, type: 'text', inputmode: mode, autocomplete: 'off', 'aria-label': `${naam}, set ${i + 1}, ${soort === 'kg' ? 'gewicht' : 'reps'}`, placeholder: '–', value: waarde ?? '', onfocus: (e) => e.target.select(), onchange: doe });
      const kg = licht ? null : veld('kg', s ? s.gewicht === null ? '' : getal(s.gewicht) : start === null ? '' : getal(start), 'decimal', () => {
        // Een nog niet ingevulde volgende set neemt het gewicht over.
        for (const r of rijen.slice(i + 1)) { if (r.reps.value.trim()) break; r.kg.value = kg.value; }
        lees();
      });
      const reps = veld('reps', s?.reps, 'numeric', () => lees());
      return { kg, reps, deel: h(licht ? 'div.set.licht' : 'div.set', {}, h('span.stil', {}, `Set ${i + 1}`), kg, kg && h('span.stil', {}, 'kg ×'), reps, h('span.stil', {}, 'reps')) };
    });
    const lees = () => {
      const sets = [];
      let tekst = '';
      for (const [i, r] of rijen.entries()) {
        const t = r.reps.value.trim(), reps = leesGetal(t), g = r.kg ? leesGetal(r.kg.value) : null;
        const foutReps = t !== '' && !(Number.isInteger(reps) && reps >= 1 && reps <= 100), foutKg = t !== '' && r.kg && !(g >= 0 && g <= 500);
        r.reps.setAttribute('aria-invalid', foutReps); r.kg?.setAttribute('aria-invalid', !!foutKg);
        if (foutReps) tekst = `Set ${i + 1}: vul reps in van 1 tot 100, of laat ze leeg`;
        else if (foutKg) tekst = `Set ${i + 1}: vul een gewicht in van 0 tot 500 kg`;
        else if (t !== '') sets.push({ gewicht: g, reps });
      }
      const anders = app.detail.oefeningen.some((y) => y.id !== x.id && y.sets.length);
      if (!tekst && !sets.length && !anders && !app.isNieuw(app.detail)) tekst = 'Een training heeft minstens één set. Verwijder de training als ze niet klopt.';
      fout.textContent = tekst;
      if (tekst) return meld('Niet bewaard, kijk de invoer na', true);
      if (!sets.length) vorm = null;
      tekenVorm(sets.length > 0);
      return bewaar((y) => {
        const z = y.oefeningen.find((q) => q.id === x.id);
        z.sets = sets.map((s, i) => (z.sets[i]?.tijd ? { ...s, tijd: z.sets[i].tijd } : s));
        zetVolgende(z);
        if (!sets.length) zetUitvoering(z, null);
      }).then(tekenGewicht);
    };
    return h('fieldset.blok', {}, h('legend', {}, naam, ' ', h('small', {}, `doel ${repsTekst(x.doel, app.oefeningen.get(x.id)?.perKant)}`)), rijen.map((r) => r.deel), gewichtVak, vak, fout);
  };
  return [
    h('header', {},
      h('div.rij', {}, h('button.link', { type: 'button', onclick: app.terug }, 'Terug'), weg),
      h('h1', { tabindex: -1 }, app.sessieNaam(w)),
      h('div.rij', {}, h('p.stil', {}, sessieTekst(w)), kop)),
    h('main', {}, velden.deel, h('p.stil', {}, 'Laat reps leeg bij een set die je niet deed.'), w.oefeningen.map(blok)),
    h('div.onder', {}, hervat, status),
  ];
}
