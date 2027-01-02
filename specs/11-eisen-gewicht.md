# Eisen: gewicht voor de volgende keer kiezen

Status: **goedgekeurd** op 2 januari 2027.

## 1. Doel

Verander ik het gewicht tussen twee sets, dan kies ik zelf met welk gewicht ik de volgende keer begin. Nu telt altijd het laagste gewicht. Ging ik zwaarder zonder alle reps te halen, dan vergeet de app die verhoging.

Gevonden tijdens de eerste echte training, op 2 januari 2027.

## 2. Eisen

**E58. Na een oefening met verschillende gewichten kies ik het gewicht voor de volgende keer.**
- De vraag staat boven de lijst zodra alle sets van de oefening gedaan zijn, en alleen als de gewichten onderling verschillen.
- Ik kies uit de gewichten die ik gebruikt heb. Eronder staat wat het wordt als ik niets kies.
- De vraag houdt niets tegen: ik kan gewoon verder, en de rusttimer loopt door. Er komt geen venster.
- Tikken bewaart meteen. Nog eens op hetzelfde gewicht tikken haalt de keuze weg.
- Bij een superset staat de vraag er voor elke oefening waarvoor dat nodig is.
- Later in de training wijzig ik de keuze door de oefening opnieuw te openen. Daarna kan het in Geschiedenis.
- Verandert een correctie de gewichten, en komt het gekozen gewicht niet meer voor of zijn alle gewichten gelijk, dan vervalt de keuze.
- De vraag komt niet bij lichaamsgewicht, en niet bij een oefening die ik alleen voor die dag wisselde of toevoegde.

**E59. De volgende keer begint de oefening met het gekozen gewicht.**
- Precies dat gewicht: er komt geen stap bij, ook niet als alle reps gehaald zijn. De uitvoering verandert er niets aan.
- De keuze geldt voor dezelfde sessie, in elke week. In een andere sessie houdt de oefening haar eigen gewicht.
- De keuze geldt voor één keer. Daarna telt opnieuw wat ik die keer gedaan heb.
- De app zegt dat het mijn keuze was. Op de samenvatting staat ze ook.
- Koos ik niets, dan geldt de regel zoals nu.
- De back-up bewaart de keuze. Een oudere back-up blijft werken.

Ongewijzigd: elke volgende set begint met het gewicht van de set ervoor.

## 3. Voorbeelden

Doel 2 × 8–12, stap 5 kg:

| Gedaan | Vraag? | Ik kies | Volgende keer |
|---|---|---|---|
| 50 kg × 12, 55 kg × 9 | Ja | 55 kg | **55 kg** |
| 50 kg × 12, 55 kg × 9 | Ja | niets | 50 kg, zoals nu |
| 50 kg × 12, 45 kg × 10 | Ja | 50 kg | **50 kg** |
| 50 kg × 12, 60 kg × 12 | Ja | niets | 55 kg, zoals nu: het laagste plus de stap |
| 55 kg × 12, 55 kg × 9 | Nee | | 55 kg |

## 4. Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| K1 | Set 1 op 50 kg, set 2 op 55 kg | de laatste set bewaar | staat boven de lijst de vraag, met 50 en 55 kg |
| K2 | De vraag staat er | een andere oefening start zonder te kiezen | kan dat meteen, en geldt de regel zoals nu |
| K3 | 55 kg gekozen | dezelfde sessie opnieuw doe | staat 55 kg ingevuld, met de reden |
| K4 | 55 kg gekozen | nog eens op 55 kg tik | is er geen keuze meer |
| K5 | Alle sets op hetzelfde gewicht, ook als dat anders is dan het voorstel | de laatste set bewaar | komt er geen vraag |
| K6 | 55 kg gekozen, alle reps gehaald | dezelfde sessie opnieuw doe | is het 55 kg, zonder stap erbij |
| K7 | 55 kg gekozen | de set van 55 kg corrigeer naar 50 kg | vervallen de vraag en de keuze |
| K8 | 55 kg gekozen | de training afrond | staat de keuze op de samenvatting |
| K9 | Een afgeronde training met verschillende gewichten | de keuze in Geschiedenis wijzig | klopt het volgende voorstel meteen, en kan ik het ongedaan maken |
| K10 | De oefening zit ook in een andere sessie, en is daar al gedaan | die andere sessie doe | houdt ze daar haar eigen gewicht |
| K11 | Uitvoering bijhouden staat aan | de laatste set bewaar | staan beide vragen in één vak, en kies ik ze los van elkaar |
| K12 | Een superset, beide met verschillende gewichten | in de lijst kom | kan ik voor allebei kiezen |
| K13 | Een gewisselde oefening, of een met lichaamsgewicht | de laatste set bewaar | komt er geen vraag |
| K14 | Een back-up met een keuze, of een van een vorige versie | ze terugzet | werkt dat, en staat de keuze er als ze erin zat |
| K15 | Geen internet, smalle telefoon | alles hierboven doe | werkt en past het |

## 5. Wat verandert er aan bestaande eisen

| Eis | Wordt |
|---|---|
| E10, E32 | Een gekozen gewicht gaat voor op het laagste gewicht en op de stap |
| E15 | De samenvatting toont ook de zelf gekozen gewichten |
| E37 | De back-up krijgt de keuze erbij |

## 6. Beslissingen

| Nr. | Vraag | Voorstel | Status |
|---|---|---|---|
| V33 | Wanneer vraagt de app het? | Na de laatste set, zonder venster | **Beslist** |
| V34 | Komt de stap nog bij een gekozen gewicht? | Nee, precies wat ik koos | **Beslist** |
| V35 | Ook vragen als ik lichter ging? | Ja, bij elk verschil | **Beslist** |

## 7. Mockups

Alle schermen samen: [mockups.html](mockups/gewicht/mockups.html). De gegevens zijn verzonnen.

![Kiezen na de laatste set](mockups/gewicht/1-kiezen.png)
![Terugzien](mockups/gewicht/2-terugzien.png)

## 8. Taken (fase 20)

- [x] **T63. Gegevens, rekenregel en back-up** (E59; K3, K6, K10, K14)
- [x] **T64. Kiezen tijdens de training** (E58; K1, K2, K4, K5, K7, K11–K13)
- [x] **T65. Terugzien en corrigeren** (E58, E59; K8, K9)
- [x] **T66. Handleiding, controle van alle schermen en update** (K15)
