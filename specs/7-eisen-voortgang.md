# Eisen: voortgang uitbreiden

Status: **goedgekeurd** op 30 december 2026.

## 1. Doel

Voortgang toont vandaag alleen het hoogste gewicht per oefening. Meer reps bij hetzelfde gewicht blijven onzichtbaar, je moet elke oefening apart openen, en je ziet niet hoe regelmatig je traint. Daar komen vier dingen voor: een geschatte 1RM, een overzicht van alle oefeningen, records en een kalender.

Alles wordt berekend uit de sets die al bewaard zijn. Oude trainingen tellen dus meteen mee, en aan de gegevens of de back-up verandert niets.

## 2. Begrippen

- **1RM**: het gewicht dat je één keer zou kunnen tillen. De app test dat niet, maar schat het uit gewicht en reps.
- **Schatting van een training**: de hoogste schatting van alle sets van die oefening in die training.

## 3. Eisen

**E44. Ik zie mijn geschatte 1RM per oefening.**
- Formule van Epley: gewicht × (1 + reps ÷ 30), getoond op 0,5 kg. Vergelijken gebeurt zonder die afronding, anders blijft een extra rep bij lichte gewichten onzichtbaar. Bij 1 rep is het gewoon het gewicht. Voorbeeld: 40 kg × 12 geeft 56 kg.
- Er staat altijd bij dat het een schatting is. Boven 12 reps wordt ze minder nauwkeurig; de app rekent ze wel mee, want het gaat om de trend.
- De grafiek toont eerst de schatting. Met één tik zie ik het gewicht, zoals nu.
- Bij een oefening op lichaamsgewicht toont de app reps, zonder schatting en zonder keuze.
- De eenheid blijft die van de oefening, zoals kg/been.

**E45. Ik zie al mijn oefeningen in één overzicht.**
- Per oefening staan het hoogste gewicht van de eerste en van de laatste keer, en hoeveel procent mijn beste geschatte 1RM hoger ligt dan die van de eerste keer. Zo zijn oefeningen onderling te vergelijken. Bij lichaamsgewicht staat er het verschil in reps.
- Oefeningen staan in groepen: **Staat stil**, **Gaat vooruit**, **Nog te vroeg** en **Nog niet gedaan**.
- *Staat stil* betekent: in de laatste 3 keer geen betere schatting dan daarvoor. *Nog te vroeg* betekent: minder dan 4 keer gedaan. Wat overblijft, gaat vooruit.
- Tikken opent de oefening op een eigen scherm. Dat vervangt de keuzelijst.

**E46. Ik zie mijn records per oefening.**
- Hoogste gewicht, beste geschatte 1RM en meeste reps in één set, elk met de set en de datum.
- Bij gelijke waarden telt de eerste keer. Alleen bij het hoogste gewicht gaat de set met de meeste reps voor.
- Bij lichaamsgewicht staat er alleen meeste reps.
- Een correctie of verwijderde training past de records meteen aan.

**E47. Ik zie in een kalender op welke dagen ik trainde.**
- Eén maand tegelijk, met de week vanaf maandag. Ik kan terug tot de maand van mijn eerste training, en niet verder dan deze maand.
- Trainingsdagen zijn ingekleurd, vandaag heeft een rand, en het aantal trainingen van die maand staat erbij.
- Tikken op een trainingsdag opent die training. Waren het er meer op één dag, dan kies ik eerst welke.
- Losse sessies tellen mee.

## 4. Wat er niet komt

Totaal volume, spierherstel, een totaalscore, lichaamsmaten en sets per spiergroep. Dat laatste kan later, maar vraagt een spiergroep bij elke oefening.

## 5. Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| P1 | Squat 40 × 8, daarna 40 × 11 | de grafiek open | stijgt de geschatte 1RM van 50,5 naar 54,5 kg |
| P2 | Dezelfde oefening | **Gewicht** kies | blijft de lijn vlak op 40 kg |
| P3 | Eén set van 1 rep met 60 kg | de schatting bekijk | is die 60 kg |
| P4 | Een oefening op lichaamsgewicht | ze open | zie ik reps, zonder 1RM en zonder keuze |
| P5 | 5 keer gedaan, laatste 3 keer niet beter | Voortgang open | staat ze bij **Staat stil** |
| P6 | 5 keer gedaan, laatste keer beter | Voortgang open | staat ze bij **Gaat vooruit**, met het verschil |
| P7 | 3 keer gedaan | Voortgang open | staat ze bij **Nog te vroeg** |
| P8 | Een verwijderde oefening met resultaten | Voortgang open | staat ze er nog, met haar resultaten |
| P9 | Twee keer hetzelfde hoogste gewicht en evenveel reps | de records bekijk | staat de eerste datum erbij |
| P10 | Een record | die set corrigeer of de training verwijder | klopt het record meteen |
| P11 | Trainingen op 2 en 4 december | de kalender bekijk | zijn die twee dagen ingekleurd |
| P12 | Twee trainingen op één dag | op die dag tik | kies ik welke ik wil zien |
| P13 | Eerste training in november | terugblader | kan ik niet verder dan november |
| P14 | Nog geen enkele training | Voortgang open | staat er wat ik hier later zie, zonder lege grafiek of kalender |
| P15 | Eén training | de oefening open | zie ik de records, en dat de grafiek er na de tweede keer komt |
| P16 | Geen internet, smalle telefoon | alles hierboven doe | werkt en past het |

## 6. Wat verandert er aan bestaande eisen

| Eis | Wordt |
|---|---|
| E14 | De oefening kies je in het overzicht in plaats van in een keuzelijst |
| E15 | De samenvatting na een training blijft zoals ze is |

## 7. Beslissingen

| Nr. | Vraag | Voorstel | Status |
|---|---|---|---|
| V27 | Wat toont de grafiek eerst? | De geschatte 1RM | **Beslist** |
| V28 | Wanneer staat een oefening stil? | 3 keer na elkaar geen betere schatting | **Beslist** |

## 8. Mockups

Alle schermen samen: [mockups.html](mockups/voortgang/mockups.html). De gegevens zijn verzonnen.

![Voortgang](mockups/voortgang/1-overzicht.png)
![Eén oefening](mockups/voortgang/2-oefening.png)
![Bijzondere gevallen](mockups/voortgang/3-gevallen.png)

## 9. Taken (fase 15)

- [x] **T48. Berekeningen** (E44–E47; P1–P13), met tests zonder scherm
- [x] **T49. Voortgang met kalender en overzicht** (E45, E47; P5–P8, P11–P14)
- [x] **T50. Scherm per oefening** (E44, E46; P1–P4, P9, P10, P15)
- [x] **T51. Handleiding, controle van alle schermen en update** (P16)
