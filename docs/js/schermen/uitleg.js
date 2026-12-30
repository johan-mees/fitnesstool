import { h } from '../ui.js';

const DELEN = [
  ['Trainen', [
    'Open Vandaag en tik op de oefening waarmee je begint. De volgorde kies je zelf.',
    'Kloppen gewicht en reps? Tik op Set klaar. Anders pas je ze eerst aan met − en +, of tik je op het getal om het in te typen.',
    'De rusttimer start vanzelf. Is de rust voorbij, dan trilt je telefoon; op een iPhone kleurt het scherm op en hoor je een kort geluid. Laat het scherm aan, want vergrendeld merk je misschien niets.',
    'Via Lijst kies je een andere oefening. Je ingevulde sets blijven staan.',
    'Toestel bezet? Tik op Wisselen en kies een andere oefening, zolang je nog geen set gedaan hebt. Via Lijst kun je er ook één toevoegen. Dat geldt alleen voor die keer.',
    'Alles gedaan, of eerder stoppen? Rond de training af onderaan de lijst.',
  ]],
  ['Zelf samenstellen', [
    'In Schema maak je oefeningen en sessies. Een oefening maak je één keer en gebruik je in zoveel sessies als je wilt.',
    'In een sessie heeft elke oefening eigen sets, reps, gewicht en rusttijd. Tik op de oefening om ze te wijzigen.',
    'Een programma zet je sessies in weken. Maak één week en kopieer ze zo vaak als nodig. Je volgt het op je eigen tempo, los van de kalender.',
    'Een sessie gemist? Ze blijft open staan. Wil je ze niet meer doen, kies dan Andere sessie en Overslaan.',
    'Is je programma klaar, dan kies je: herhalen, eerst aanpassen, of een nieuw programma. Je gewichten lopen altijd door.',
    'Wat je gedaan hebt, verandert nooit als je een sessie wijzigt.',
    'Iets verwijderen kan zodra niets anders het nog nodig heeft. Je resultaten blijven altijd bestaan.',
  ]],
  ['Vergist?', [
    'Na elke wijziging staat onderaan Ongedaan maken. Verder terug kan bij Instellingen, tot 20 wijzigingen, maar niet verder dan je laatste workout.',
    'Tijdens de training: tik op Corrigeer bij de set.',
    'Achteraf: open de training in Geschiedenis en pas ze aan. Daar kun je ook een oude training toevoegen of er een verwijderen.',
  ]],
  ['Wanneer gaat het gewicht omhoog?', [
    'Als je in alle sets het hoogste aantal reps van het doel haalt. Bij een doel van 8–12 dus twee keer 12.',
    'Anders blijft het gewicht gelijk. Je mag altijd zelf een ander gewicht invullen.',
    'Heb je een oefening nog niet gedaan in deze sessie, dan geldt het startgewicht. Is dat leeg, dan het gewicht uit een andere sessie.',
  ]],
  ['Back-up', [
    'Je gegevens staan alleen op deze telefoon. Maak na elke training een back-up, bijvoorbeeld naar Google Drive of iCloud Drive.',
    'Nieuwe telefoon? Installeer de app, open Instellingen, tik op Terugzetten en kies je laatste back-up.',
    'Wis de gegevens van de app of van Chrome niet, en verwijder de app niet zonder back-up. Je resultaten kunnen dan weg zijn.',
  ]],
  ['Internet en updates', [
    'De app werkt zonder internet. Een update wordt opgehaald als er internet is, en wacht tot je training klaar is.',
  ]],
];

/** Korte handleiding, ook zonder internet te lezen. */
export function uitleg(app) {
  return [
    h('header', {}, h('div.rij', {}, h('p.stil', {}, 'Handleiding'), h('button.link', { type: 'button', onclick: app.terug }, 'Terug')), h('h1', { tabindex: -1 }, 'Zo werkt de app')),
    h('main', {}, DELEN.flatMap(([titel, punten]) => [h('h2', {}, titel), h('ul.punten', {}, punten.map((p) => h('li', {}, p)))])),
  ];
}
