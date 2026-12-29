# Eisen: fitnesstool

Status: **concept, wacht op goedkeuring**

## 1. Doel

Een eenvoudige app op een Android-telefoon om tijdens het trainen snel resultaten te registreren, de rust tussen sets te timen, en geschiedenis en voortgang te bekijken. De app volgt een krachtschema van 12 weken en werkt zonder internet.

Er is één gebruiker, zonder account of login. De app is in het Nederlands.

## 2. Begrippen

| Begrip | Betekenis |
|---|---|
| Training | Een vaste groep oefeningen: A, B of C |
| Sessie | Een geplande training in een bepaalde week, bijvoorbeeld week 2, sessie 2 |
| Workout | Een sessie die je echt hebt uitgevoerd, met datum en resultaten |
| Set | Eén reeks reps met een bepaald gewicht |
| Repbereik | Het doel per set, bijvoorbeeld 8–12 reps. 12 is dan de bovengrens |
| Stap | Hoeveel gewicht er bij een verhoging bij komt |

## 3. Eisen

Elke eis heeft een nummer en criteria waarmee we controleren of ze klopt.

### Schema

**E1. Het schema zit in de app.**
- Er zijn 12 weken met elk 3 sessies, afwisselend training A en B.
- Vanaf week 3 is er per week een optionele extra sessie met training C. In totaal zijn er 46 sessies.
- Per oefening staan er sets, repbereik, rusttijd, eenheid, stap en (als die bekend is) startgewicht.

**E2. De app stelt de volgende sessie voor.**
- Bij het openen zie ik de eerste verplichte sessie die nog niet gedaan is.
- Ik kan ook een andere sessie kiezen, ook training C.

### Trainen

**E3. Ik kies zelf de volgorde van de oefeningen.**
- Bij de start zie ik alle oefeningen van de sessie en tik ik aan welke ik eerst doe.
- Na elke oefening kies ik de volgende uit wat nog overblijft.
- Ik kan een oefening onderbreken, een andere doen en later verdergaan. Ingevulde sets blijven staan.
- De lijst staat in de volgorde van de vorige keer dat ik deze training deed, als voorstel.
- Oefeningen die het schema als superset koppelt, staan bij elkaar.

**E4. Een set registreren gaat snel.**
- Gewicht en reps zijn vooraf ingevuld. Klopt dat, dan is één tik op "Set klaar" genoeg.
- Met grote knoppen (− en +) pas ik gewicht en reps aan. Een getal intypen kan ook.
- Ik zie het doel en mijn resultaat van de vorige keer.
- Het gewicht mag per set verschillen.
- Bij oefeningen met lichaamsgewicht wordt geen gewicht gevraagd.

**E5. Ik kan een vergissing meteen herstellen.**
- Een set die ik net heb bewaard, kan ik aanpassen of wissen zonder de workout te verlaten.

**E6. Ik kan een notitie per oefening bewaren.**
- De notitie, bijvoorbeeld "stoel op stand 4", verschijnt elke keer dat ik die oefening doe.

**E7. Ik kan een workout eerder afronden.**
- Oefeningen of sets die ik oversla, worden als niet gedaan bewaard.
- Een workout met minstens één set telt als gedaan.

### Rusttimer

**E8. De rusttimer start vanzelf na "Set klaar".**
- De timer gebruikt de rusttijd van de oefening.
- Ik zie groot hoeveel tijd er rest, en wat er hierna komt.
- Ik kan 15 seconden toevoegen of aftrekken, of de rust overslaan.
- Tijdens de rust kan ik al een volgende oefening kiezen.

**E9. De timer waarschuwt en blijft juist lopen.**
- Bij nul hoor ik een geluid en trilt de telefoon, als de telefoon dat toelaat.
- Het scherm blijft tijdens een workout aan, als de telefoon dat toelaat.
- Na het wisselen van app of het vergrendelen klopt de resterende tijd nog.
- *Beperking:* bij een vergrendeld scherm is een waarschuwing niet gegarandeerd.

### Gewichtsvoorstel

**E10. De app stelt een gewicht voor.**
- De basis is de laatste eerdere workout met dezelfde oefening in dezelfde training (A, B of C).
- Haalde ik in **alle** geplande sets de bovengrens van de reps, dan is het voorstel het vorige gewicht plus één stap.
- Anders blijft het voorstel gelijk aan het vorige gewicht.
- Verschilde het gewicht per set, dan telt het laagste gewicht.
- Is er nog geen eerdere workout, dan geldt het startgewicht. Is dat er niet, dan vul ik zelf een gewicht in.

*Voorbeeld:* squat, 2 sets van 8–12 reps, stap 5 kg. Na 45 kg × 12 en 12 is het voorstel 50 kg. Na 45 kg × 12 en 11 blijft het 45 kg.

### Geschiedenis

**E11. Ik kan alle workouts terugzien.**
- De lijst toont de nieuwste eerst, met datum, week, training en duur.
- Als ik een workout open, zie ik alle oefeningen en sets.

**E12. Ik kan oude workouts corrigeren, toevoegen en verwijderen.**
- Ik kan een eerdere training achteraf invoeren met de juiste datum.
- Verwijderen vraagt eerst om bevestiging.
- Na een wijziging kloppen de voorstellen, records en grafieken meteen weer.

### Voortgang

**E13. Ik zie hoe ver ik in het schema ben.**
- De app toont hoeveel van de 36 verplichte sessies gedaan zijn. Extra sessies met training C worden apart geteld.

**E14. Ik zie mijn voortgang per oefening.**
- Een grafiek toont het gewicht per workout.
- Ik zie mijn hoogste gewicht en het verschil met de eerste keer.

**E15. Na een workout krijg ik een samenvatting.**
- Die toont de duur, het aantal sets, welke oefeningen de volgende keer zwaarder worden, en nieuwe records.

### Opslag en back-up

**E16. Elke set wordt meteen bewaard op de telefoon.**
- Sluit de app of valt de telefoon uit, dan ga ik bij het heropenen verder waar ik was.
- Een update van de app verandert of wist geen resultaten.

**E17. Ik kan een back-up maken en terugzetten.**
- Na een workout biedt de app aan om een back-upbestand te bewaren of te delen.
- Terugzetten herstelt alle workouts en notities, ook op een nieuwe telefoon.
- De app waarschuwt voordat terugzetten bestaande gegevens vervangt. Een ongeldig bestand wijzigt niets.

**E18. Ik kan mijn resultaten als CSV exporteren.**
- Het bestand opent in Excel, met één rij per set.

### Installeren en offline

**E19. De app werkt volledig zonder internet.**
- Na één keer openen met internet kan ik de app in vliegtuigstand starten en alles gebruiken.
- De app toont wanneer ze klaar is voor offline gebruik.

**E20. De app staat als icoon op het startscherm.**
- Ze is via een link in Chrome te installeren, zonder Play Store.
- Updates komen binnen als er internet is, maar nooit midden in een workout.

### Privacy

**E21. Resultaten blijven bij de gebruiker.**
- De app stuurt geen resultaten naar een server en gebruikt geen tracking.
- De code en het schema staan in een openbare repository. Resultaten en back-ups komen daar nooit in.

## 4. Niet in de eerste versie

- Automatische back-up in de cloud of synchronisatie tussen toestellen
- Meerdere gebruikers of accounts
- iPhone-ondersteuning (kan werken, maar wordt niet getest)
- Automatisch bijwerken van het Excel-bestand
- Koppeling met een smartwatch of hartslagmeter

## 5. Open vragen

| Nr. | Vraag | Voorstel |
|---|---|---|
| V1 | Welke rusttijd gebruikt de timer als het schema een bereik geeft, zoals 60–90 s? | De kortste tijd, met +15 s om te verlengen |
| V2 | Wil je het schema (startgewicht, stap, rusttijd) in de app kunnen aanpassen? | Ja, alleen die drie waarden |
| V3 | Wat gebeurt er na week 12? | Geschiedenis blijft zichtbaar; een nieuwe ronde starten komt later |
| V4 | Wil je een lichte, felle stijl (blauw en geel) of een donkere? | Licht, zoals in de eerste mockups |
