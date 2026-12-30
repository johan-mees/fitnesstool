# Eisen: uitvoering bijhouden

Status: **goedgekeurd** op 30 december 2026.

## 1. Doel

Alle reps halen met een slechte uitvoering is geen reden om zwaarder te gaan. Na elke oefening kan ik daarom aanduiden hoe de uitvoering was. De app toont dat de volgende keer, en verhoogt het gewicht niet zolang de uitvoering niet goed was.

## 2. Eisen

**E48. Ik duid per oefening aan hoe de uitvoering was.**
- Er zijn drie keuzes: **Goed**, **Twijfel** en **Niet goed**. Het is één oordeel per oefening, niet per set.
- De vraag staat boven de lijst zodra alle sets van een oefening gedaan zijn. Ze houdt niets tegen: ik kan gewoon verder, en de rusttimer loopt door.
- Bij een superset staat de vraag er voor beide oefeningen.
- Tikken bewaart meteen. Nog eens op dezelfde keuze tikken haalt ze weg.
- Later in de training wijzig ik het door de oefening opnieuw te openen. Daarna kan het in Geschiedenis, ook bij oude trainingen.

**E49. Het gewicht gaat alleen omhoog na een goede uitvoering.**
- Bij **Twijfel** of **Niet goed** blijft het gewicht gelijk, ook als alle reps gehaald zijn. De app zegt waarom.
- Heb ik niets ingevuld, dan geldt de regel zoals nu.
- De app verlaagt nooit zelf het gewicht.
- Bij een stap van 0 kg stelt de app nooit een hoger gewicht voor, wat de uitvoering ook was.

**E50. Ik zie de uitvoering terug.**
- Tijdens het trainen bij **Vorige keer**, op de samenvatting, in Geschiedenis, bij Voortgang per training, en in de CSV.
- De samenvatting toont elk oordeel, en bij welke oefening het gewicht daardoor gelijk blijft.
- Het staat er altijd in woorden, niet alleen met een kleur.
- Grafieken, records en de groepen in Voortgang veranderen er niet door.

**E51. Ik kies zelf of ik dit bijhoud.**
- Bij Instellingen staat **Uitvoering bijhouden**. Standaard is dat uit; dan komt de vraag nergens en verandert er niets aan de schermen of aan de verhoging.
- Uitzetten wist niets. Wat al ingevuld is, komt terug als ik het weer aanzet.
- De back-up bewaart de uitvoering en deze instelling. Een oudere back-up blijft werken.

## 3. Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| U1 | Bijhouden staat aan, laatste set van een oefening | de set bewaar | staat boven de lijst de vraag hoe de uitvoering was |
| U2 | De vraag staat er | een andere oefening start zonder te antwoorden | kan dat meteen, en blijft de uitvoering leeg |
| U3 | **Twijfel** gekozen | nog eens op **Twijfel** tik | is de uitvoering weer leeg |
| U4 | Een superset, beide klaar | in de lijst kom | kan ik ze allebei beoordelen |
| U5 | Alle reps gehaald, uitvoering goed | die sessie weer doe | is het gewicht verhoogd met de stap |
| U6 | Alle reps gehaald, twijfel of niet goed | die sessie weer doe | is het gewicht gelijk, met de reden erbij |
| U7 | Alle reps gehaald, niets ingevuld | die sessie weer doe | is het gewicht verhoogd, zoals nu |
| U8 | Stap van 0 kg, alle reps gehaald, goed | die sessie weer doe | is het gewicht gelijk |
| U9 | Een afgeronde training | de uitvoering in Geschiedenis wijzig | klopt het volgende voorstel meteen, en kan ik het ongedaan maken |
| U10 | Een training zonder uitvoering | ze open in Geschiedenis | kan ik de uitvoering nog invullen |
| U11 | Bijhouden staat uit | train | komt er geen vraag, en telt een oude beoordeling niet mee voor het gewicht |
| U12 | Uitgezet en weer aangezet | een oude training open | staat de uitvoering er nog |
| U13 | Een back-up met uitvoering | ze terugzet op een andere telefoon | staat alles er, en staat bijhouden aan |
| U14 | Een back-up van een vorige versie | ze terugzet | werkt dat, en blijft mijn instelling zoals ze was |
| U15 | Training afgerond en hervat | verder train | staat de uitvoering er nog |
| U16 | Geen internet, smalle telefoon | alles hierboven doe | werkt en past het |

## 4. Wat verandert er aan bestaande eisen

| Eis | Wordt |
|---|---|
| E32 | De verhoging hangt ook af van de uitvoering, als bijhouden aanstaat |
| E17, E37 | De back-up en de CSV krijgen de uitvoering erbij |

## 5. Beslissingen

| Nr. | Vraag | Voorstel | Status |
|---|---|---|---|
| V29 | Staat bijhouden standaard aan? | Nee, wie het wil zet het aan | **Beslist** |
| V30 | Wat als er niets ingevuld is? | Verhogen zoals nu | **Beslist** |

## 6. Mockups

Alle schermen samen: [mockups.html](mockups/uitvoering/mockups.html). De gegevens zijn verzonnen.

![Aanduiden](mockups/uitvoering/1-aanduiden.png)
![Volgende keer](mockups/uitvoering/2-volgende-keer.png)
![Terugzien en instellen](mockups/uitvoering/3-terugzien.png)

## 7. Taken (fase 16)

- [x] **T52. Gegevens, rekenregel en back-up** (E49, E51; U5–U8, U11–U14)
- [x] **T53. Aanduiden tijdens de training** (E48; U1–U4, U15)
- [x] **T54. Terugzien, corrigeren en instellen** (E50, E51; U9, U10, U12)
- [x] **T55. Handleiding, controle van alle schermen en update** (U16)
