# Eisen: tijdens een training naar de startpagina

Status: **voorstel** van 30 december 2026, wacht op goedkeuring. Er is nog niets gebouwd.

## 1. Doel

Zodra ik op een oefening tik, begint de training en is er geen weg terug naar de startpagina. Ik wil tussendoor kunnen rondkijken zonder de training te annuleren of af te ronden.

## 2. Eisen

**E52. Ik kan tijdens een training naar de startpagina.**
- Bovenaan de lijst met oefeningen staat **Startpagina**. De terugknop van de telefoon doet daar hetzelfde.
- Heb ik nog geen set gedaan en niets gewisseld of toegevoegd, dan vervalt de training zonder vraag. De startpagina toont weer **Start training**.
- Anders loopt de training door. Er gaat niets verloren.

**E53. De startpagina toont dat er een training bezig is.**
- De gele knop heet **Verder trainen**, met de sessie en het aantal gedane sets. Begon de training op een andere dag, dan staat die datum erbij.
- Verder trainen opent de lijst met oefeningen.
- Loopt de rusttimer, dan staat die ook op de startpagina. Het signaal na de rust komt op elk scherm.
- Er kan maar één training tegelijk bezig zijn. Een losse sessie starten kan dus niet.
- Open ik de app opnieuw, dan kom ik nog altijd direct in de training.

**E54. Tijdens een training kan ik kijken, maar niets wijzigen wat de training kan storen.**
- Geschiedenis en Voortgang kan ik openen. Een oude training is dan alleen te lezen: corrigeren, verwijderen en toevoegen kan na de training.
- **Programma aanpassen** staat er wel, maar is niet te openen, met de reden erbij.
- Bij Instellingen kan ik een back-up of CSV bewaren, de handleiding lezen en de schakelaars gebruiken. Terugzetten, ongedaan maken en leegmaken kan na de training.
- Een update wacht nog altijd tot de training klaar is.

## 3. Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| H1 | Op een oefening getikt, geen set gedaan | naar de startpagina ga | is er geen training meer en staat er **Start training** |
| H2 | Geen set gedaan, wel een oefening gewisseld | naar de startpagina ga | loopt de training door, met de wissel |
| H3 | 4 van 13 sets gedaan | naar de startpagina ga | staat er **Verder trainen** met 4 van 13 sets |
| H4 | Op de startpagina, training bezig | **Verder trainen** kies | sta ik in de lijst, met al mijn sets |
| H5 | Training bezig, in de lijst | de terugknop van de telefoon gebruik | kom ik op de startpagina; nog eens terug verlaat de app |
| H6 | Rusttimer loopt | naar de startpagina ga | zie ik de timer, en loopt hij juist door |
| H7 | Rust eindigt terwijl ik in Voortgang kijk | wacht | krijg ik hetzelfde signaal als anders |
| H8 | Training bezig | een oude training open in Geschiedenis of via de kalender | kan ik ze lezen, maar niet wijzigen of verwijderen |
| H9 | Training bezig | op **Programma aanpassen** kijk | is de knop dicht, met de reden erbij |
| H10 | Training bezig | een back-up bewaar | lukt dat, met de lopende training erin |
| H11 | Training bezig | Instellingen open | zijn terugzetten, ongedaan maken en leegmaken dicht |
| H12 | Training bezig, op de startpagina | de app sluit en weer open | sta ik in de training |
| H13 | Training van gisteren nooit afgerond | naar de startpagina ga | staat de begindatum bij **Verder trainen** |
| H14 | Er staat een update klaar, training bezig | op de startpagina ben | wacht de update tot de training klaar is |
| H15 | Geen internet, smalle telefoon | alles hierboven doe | werkt en past het |

## 4. Wat verandert er aan bestaande eisen

| Eis | Wordt |
|---|---|
| E40, S5 | De app opent nog altijd in een lopende training, maar de startpagina blijft van daaruit bereikbaar |
| B10 | Het programma wijzigen kan nog altijd niet tijdens een training; de app zegt dat nu op de startpagina |

## 5. Mockups

Alle schermen samen: [mockups.html](mockups/tussendoor/mockups.html). De gegevens zijn verzonnen.

![Naar de startpagina](mockups/tussendoor/1-startpagina.png)
![Rondkijken](mockups/tussendoor/2-rondkijken.png)

## 6. Taken na goedkeuring

- [ ] **T56. Navigatie en startpagina tijdens een training** (E52, E53; H1–H7, H12–H14)
- [ ] **T57. Alleen kijken tijdens een training** (E54; H8–H11)
- [ ] **T58. Handleiding, controle van alle schermen en update** (H15)
