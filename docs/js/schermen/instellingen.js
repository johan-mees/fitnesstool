import { h, datumTekst, aantal, getal } from '../ui.js';

/** Knop die een back-upbestand laat kiezen, met het verborgen keuzeveld erbij. */
export function herstelKnop(app, tekst, dicht = false) {
  const kies = h('input', { id: 'herstel', type: 'file', accept: '.txt,.json,text/plain,application/json', hidden: true, onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) app.zetTerug(f); } });
  return h('div', {}, h('button.knop', { type: 'button', disabled: dicht, onclick: () => kies.click() }, tekst), kies);
}

/** Back-up, CSV, geluid en ongedaan maken (E17, E18, E19, E38). */
export function instellingen(app) {
  const rij = (titel, onder, doe) => h('li', {}, h('button', { type: 'button', onclick: doe }, h('span', {}, h('b', {}, titel), h('small', {}, onder)), h('b.start', {}, 'Open')));
  const mb = app.grootte();
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Startpagina'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Instellingen'),
      h(app.offline?.goed ? 'p.stil.goed' : 'p.stil', { id: 'offline' }, app.offline?.tekst ?? 'Offline gebruik wordt voorbereid…')),
    h('main', {},
      h('h2', {}, 'Trainen'),
      h('ul.lijst', {},
        h('li', {}, h('button', { type: 'button', 'aria-pressed': String(app.metUitvoering), onclick: app.zetMetUitvoering },
          h('span', {}, h('b', {}, 'Uitvoering bijhouden'), h('small', {}, 'Na elke oefening aanduiden: goed, twijfel of niet goed. Het gewicht gaat dan niet omhoog na twijfel of een slechte uitvoering.')), h('span.rechts', {}, h(app.metUitvoering ? 'b.goed' : 'b', {}, app.metUitvoering ? 'Aan' : 'Uit')))),
        app.toonGeluid && h('li', {}, h('button', { type: 'button', 'aria-pressed': String(app.geluid), onclick: app.zetGeluid },
          h('span', {}, h('b', {}, 'Geluid na de rust'), h('small', {}, 'In de stille stand hoor je niets')), h('span.rechts', {}, h(app.geluid ? 'b.goed' : 'b', {}, app.geluid ? 'Aan' : 'Uit'))))),
      h('h2', {}, 'Back-up'),
      h('p.stil', { id: 'laatste' }, app.laatsteBackup ? `Laatste back-up: ${datumTekst(app.laatsteBackup)}` : 'Je hebt nog geen back-up gemaakt'),
      h('div.stapel', {},
        h('button.knop.hoofd', { type: 'button', onclick: app.bewaarBackup }, 'Back-up bewaren'),
        h('div.twee', {}, herstelKnop(app, 'Terugzetten', !!app.workout), h('button.knop', { type: 'button', onclick: app.bewaarCsv }, 'CSV voor Excel'))),
      app.workout && h('p.stil', {}, 'Terugzetten, ongedaan maken en leegmaken kan weer als je training klaar is.'),
      h('p.stil', {}, 'Je gegevens staan alleen op deze telefoon. Bewaar een back-up op een andere plaats, bijvoorbeeld in Google Drive of iCloud Drive.'),
      h('h2', {}, 'Opslag'),
      h('ul.regels', { id: 'opslag' },
        h('li', {}, h('span', {}, 'Automatisch opruimen'), h(app.beschermd ? 'b.goed' : 'b', {}, app.beschermd ? 'Beschermd' : 'Niet beschermd')),
        h('li', {}, h('span', {}, 'Je gegevens'), h('b', {}, mb < 0.1 ? 'minder dan 0,1 MB' : `ongeveer ${getal(Math.round(mb * 10) / 10)} MB`))),
      h('p.stil.uitleg', {}, app.beschermd ? 'De telefoon wist je gegevens niet vanzelf als ze vol raakt. Maak toch back-ups, voor als je telefoon stukgaat of kwijt is.' : 'Raakt je telefoon bijna vol, dan kan ze je gegevens wissen. Bewaar daarom regelmatig een back-up.'),
      h('ul.lijst.uitleg', {},
        app.workout ? h('li', {}, h('button', { type: 'button', disabled: true }, h('span', {}, h('b', {}, 'Ongedaan maken'), h('small', {}, 'na je training')))) : rij('Ongedaan maken', aantal(app.stappen.length, 'wijziging', 'wijzigingen'), () => app.toon('ongedaan')),
        rij('Zo werkt de app', 'handleiding', () => app.toon('uitleg'))),
      h('div.stapel.ruim', {}, h('button.knop.weg', { type: 'button', disabled: !!app.workout, onclick: app.maakLeeg }, 'App leegmaken'))),
  ];
}
