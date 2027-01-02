import { h } from '../ui.js';

const DELEN = [
  ['Trainen of aanpassen', [
    'Op de startpagina kies je eerst wat je wilt doen. Geel is trainen, blauw is je programma aanpassen.',
    'Tijdens het trainen verandert je programma nooit. Sessies en oefeningen wijzigen doe je bij Programma aanpassen.',
    'Was je aan het trainen, dan opent de app meteen weer daar.',
    'Tijdens het trainen kun je via Lijst naar de startpagina, bijvoorbeeld om je voortgang te bekijken. Je training loopt door; tik op Verder trainen om terug te gaan. Had je nog geen set gedaan, dan vervalt ze vanzelf.',
    'Je programma aanpassen of een oude training corrigeren kan zodra je training klaar is.',
  ]],
  ['Trainen', [
    'Kies Start training en tik op de oefening waarmee je begint. De volgorde kies je zelf.',
    'Kloppen gewicht en reps? Tik op Set klaar. Anders pas je ze eerst aan met − en +, of tik je op het getal om het in te typen.',
    'De rusttimer start vanzelf. Is de rust voorbij, dan trilt je telefoon; op een iPhone kleurt het scherm op en hoor je een kort geluid. Laat het scherm aan, want vergrendeld merk je misschien niets.',
    'Via Lijst kies je een andere oefening. Je ingevulde sets blijven staan.',
    'Toestel bezet? Tik op Wisselen en kies een andere oefening, zolang je nog geen set gedaan hebt. Via Lijst kun je er ook één toevoegen. Dat geldt alleen voor die keer, en alleen met oefeningen die je al gemaakt hebt.',
    'Alles gedaan, of eerder stoppen? Rond de training af onderaan de lijst.',
    'Te vroeg afgerond? Tik op Training hervatten, meteen erna of via Geschiedenis. Dat kan met je laatste training, op dezelfde dag.',
  ]],
  ['Uitvoering bijhouden', [
    'Zet dit aan bij Instellingen. Na de laatste set van een oefening duid je aan of de uitvoering goed was, twijfelachtig of niet goed.',
    'Je hoeft niet te antwoorden. Nog eens op dezelfde knop tikken haalt je keuze weg.',
    'Later wijzigen kan door de oefening opnieuw te openen, of na de training in Geschiedenis.',
  ]],
  ['Je programma volgen', [
    'Start training opent de volgende open sessie. Je volgt het programma op je eigen tempo, los van de kalender.',
    'Via Andere sessie of overslaan kies je een andere sessie, een losse sessie, of sla je er een over. Een overgeslagen sessie kun je later weer openen.',
    'Een losse sessie telt mee voor je gewichten en grafieken, niet voor de teller van je programma.',
    'Is je programma klaar, dan kies je: herhalen, eerst aanpassen, een nieuw programma, of later kiezen. Je gewichten lopen altijd door.',
  ]],
  ['Zelf samenstellen', [
    'Bij Programma aanpassen maak je oefeningen en sessies. Een oefening maak je één keer en gebruik je in zoveel sessies als je wilt.',
    'In een sessie heeft elke oefening eigen sets, reps, gewicht en rusttijd. Tik op de oefening om ze te wijzigen.',
    'Een programma zet je sessies in weken. Maak één week en kopieer ze zo vaak als nodig.',
    'Eén week anders? Kopieer de sessie, pas de kopie aan en zet die in die week.',
    'Twee oefeningen zonder rust na elkaar: open de eerste in de sessie en tik op Superset.',
    'Wat je gedaan hebt, verandert nooit als je een sessie wijzigt.',
    'Iets verwijderen kan zodra niets anders het nog nodig heeft. Je resultaten blijven altijd bestaan.',
  ]],
  ['Voortgang bekijken', [
    'De kalender toont op welke dagen je trainde. Tik op een gele dag om die training te openen.',
    'Je oefeningen staan in groepen. Staat stil betekent: de laatste 3 keer niet beter dan daarvoor. Dat kan pas vanaf 4 keer.',
    'Tik op een oefening voor de grafiek, je records en alle sets.',
    'De geschatte 1RM is het gewicht dat je één keer zou kunnen tillen. De app schat dat uit je gewicht en reps, zodat ook extra reps zichtbaar worden. Test het niet zonder begeleiding.',
  ]],
  ['Vergist?', [
    'Na elke wijziging staat onderaan Ongedaan maken. Verder terug kan bij Instellingen, tot 20 wijzigingen, maar niet verder dan je laatste workout.',
    'Tijdens de training: tik op Corrigeer bij de set.',
    'Achteraf: open de training in Geschiedenis en pas ze aan. Daar kun je ook een oude training toevoegen of er een verwijderen.',
  ]],
  ['Wanneer gaat het gewicht omhoog?', [
    'Als je in alle sets het hoogste aantal reps van het doel haalt. Bij een doel van 8–12 dus twee keer 12.',
    'Anders blijft het gewicht gelijk. Je mag altijd zelf een ander gewicht invullen. De volgende set neemt dat over.',
    'Deed je niet alle sets met hetzelfde gewicht, dan vraagt de app na de laatste set met welk gewicht je de volgende keer begint. Dat gewicht wordt het dan precies, zonder verhoging, en alleen in deze sessie.',
    'Kies je niets, dan telt het laagste gewicht. Wijzigen kan door de oefening opnieuw te openen, of na de training in Geschiedenis.',
    'Houd je de uitvoering bij, dan blijft het gewicht ook gelijk na twijfel of een slechte uitvoering. Vul je niets in, dan telt ze niet mee.',
    'Heb je een oefening nog niet gedaan in deze sessie, dan geldt het startgewicht. Is dat leeg, dan het gewicht uit een andere sessie.',
  ]],
  ['Back-up', [
    'Je gegevens staan alleen op deze telefoon. Maak na elke training een back-up, bijvoorbeeld naar Google Drive of iCloud Drive.',
    'Nieuwe telefoon? Installeer de app, tik op Back-up terugzetten en kies je laatste back-up. Dat werkt ook van Android naar iPhone en omgekeerd.',
    'Wis de gegevens van de app of van je browser niet, en verwijder de app niet zonder back-up. Je resultaten kunnen dan weg zijn.',
    'Is je laatste back-up ouder dan 14 dagen en heb je sindsdien getraind, dan staat er een herinnering op de startpagina.',
    'Bij Instellingen, onder Opslag, zie je of je telefoon je gegevens zelf mag opruimen als ze vol raakt. Daar beslist je browser over.',
  ]],
  ['App leegmaken', [
    'Onderaan bij Instellingen. Alles wordt gewist en dat kun je niet ongedaan maken, dus bewaar eerst een back-up.',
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
