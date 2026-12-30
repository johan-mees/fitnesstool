import { h } from '../ui.js';

const DELEN = [
  ['Trainen', [
    'Open Vandaag en tik op de oefening waarmee je begint. De volgorde kies je zelf.',
    'Kloppen gewicht en reps? Tik op Set klaar. Anders pas je ze eerst aan met − en +, of tik je op het getal om het in te typen.',
    'De rusttimer start vanzelf. Is de rust voorbij, dan trilt je telefoon; op een iPhone kleurt het scherm op en hoor je een kort geluid. Laat het scherm aan, want vergrendeld merk je misschien niets.',
    'Via Lijst kies je een andere oefening. Je ingevulde sets blijven staan.',
    'Alles gedaan, of eerder stoppen? Rond de training af onderaan de lijst.',
  ]],
  ['Vergist?', [
    'Tijdens de training: tik op Corrigeer bij de set.',
    'Achteraf: open de training in Geschiedenis en pas ze aan. Daar kun je ook een oude training toevoegen of er een verwijderen.',
  ]],
  ['Wanneer gaat het gewicht omhoog?', [
    'Als je in alle sets het hoogste aantal reps van het doel haalt. Bij een doel van 8–12 dus twee keer 12.',
    'Anders blijft het gewicht gelijk. Je mag altijd zelf een ander gewicht invullen.',
    'Startgewicht, stap en rusttijd pas je aan bij Instellingen.',
  ]],
  ['Back-up', [
    'Je resultaten staan alleen op deze telefoon. Maak na elke training een back-up, bijvoorbeeld naar Google Drive.',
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
