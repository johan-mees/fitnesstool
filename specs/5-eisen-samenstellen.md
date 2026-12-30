# Eisen: zelf je programma samenstellen

Status: **eisen en mockups vastgelegd** op 30 december 2026. De uitvoering staat in [6-taken-samenstellen.md](6-taken-samenstellen.md).

Dit document vult [de bestaande eisen](1-eisen.md) (E1–E23) aan. Deel 7 toont welke daarvan veranderen.

## 1. Doel

Elke gebruiker bouwt zelf een programma op, vanaf een lege app. Alles wat je kunt maken, kun je ook corrigeren en verwijderen, zonder dat er ongemerkt resultaten verloren gaan of fout worden. Een vergissing kun je ongedaan maken.

| Gebruiker | Toestel | Begint met |
|---|---|---|
| **Nieuwe gebruiker** | iPhone | Een lege app, zonder voorbeeldschema |
| **Bestaande gebruiker** | Android | Het eigen schema van 12 weken en de eigen resultaten, die na de update gewoon blijven |

Elke gebruiker heeft de app op een eigen telefoon, met eigen gegevens. Er komen geen accounts.

## 2. Model

```
Oefening   →   Sessie                     →   Week              →   Programma
Lat Pulldown   Bovenlichaam                   Week 1                "Sterker in 8 weken"
in kg          Lat Pulldown 2 × 8–12, 90 s    Bovenlichaam          week 1 tot 8
               Shoulder Press 2 × 6–10, 90 s  Benen
                                              Bovenlichaam
```

- Je maakt een **oefening** één keer en gebruikt ze in zoveel sessies als je wilt.
- Je maakt een **sessie** één keer en zet ze in zoveel weken als je wilt, ook meer dan eens in dezelfde week.
- Het woord "training" verdwijnt als aparte bouwsteen. De huidige training A, B en C worden sessie A, B en C.

### Begrippen

| Begrip | Betekenis |
|---|---|
| **Oefening** | Wat je doet, met een eenheid |
| **Sessie** | Een lijst oefeningen, met per oefening sets, reps, gewicht en rusttijd |
| **Week** | Een geordende lijst sessies. "Week 3" is de derde week van het programma, geen kalenderweek |
| **Geplande sessie** | Eén plaats in een week, met status open, gedaan of overgeslagen |
| **Programma** | Eén of meer weken. Er is één programma tegelijk |
| **Ronde** | Eén keer het programma doorlopen |
| **Workout** | Een sessie die je echt gedaan hebt, met datum en resultaten |

### Velden

| Wat | Veld | Verplicht | Regels |
|---|---|---|---|
| **Oefening** | naam | ja | 1–60 tekens, uniek (hoofdletters en spaties vooraan of achteraan tellen niet) |
| | eenheid | ja | kg, kg/kant, kg/hand, kg/arm, kg/been, kg totaal of lichaamsgewicht |
| | reps per kant | nee | aan of uit, standaard uit |
| | notitie | nee | bijvoorbeeld "stoel op stand 4" |
| **Sessie** | naam | ja | 1–30 tekens, uniek |
| | oefeningen | nee | 0–30, geordend; elke oefening hoogstens één keer |
| **Oefening in een sessie** | sets | ja | 1–10, standaard 2 |
| | reps van–tot | ja | 1–100, "van" is niet hoger dan "tot", standaard 8–12 |
| | startgewicht | nee | 0–500 kg; leeg betekent: zelf kiezen bij de eerste keer |
| | stap | ja | 0–50 kg, standaard 2,5; 0 betekent: nooit een verhoging voorstellen |
| | rusttijd | ja | 0–600 seconden, standaard 90; 0 betekent: geen timer |
| | superset | nee | gekoppeld aan de volgende oefening, telkens twee |
| **Programma** | naam | ja | 1–30 tekens |
| | weken | nee | 0–52, met per week 0–14 geplande sessies |

Bij lichaamsgewicht zijn er geen startgewicht en stap.

## 3. Eisen

### Beginnen

**E24. Een nieuwe gebruiker begint met een lege app.**
- Bij de eerste start kiest de gebruiker *Zelf opbouwen* of *Back-up terugzetten*.
- De app bevat geen oefeningen, sessies of programma die de gebruiker niet zelf gemaakt heeft.
- Elk leeg scherm zegt wat de volgende stap is en heeft daar één knop voor.

**E25. Een bestaande gebruiker merkt geen onderbreking.**
- Het huidige schema wordt automatisch een gewoon programma, met alle eigen aanpassingen en notities.
- Alle workouts, voorstellen en records blijven gelijk. Een lopende workout gaat verder.
- Lukt de omzetting niet, dan blijven de oude gegevens onaangeroerd.
- Oude back-ups kunnen nog altijd teruggezet worden.

### Opbouwen

**E26. Ik beheer mijn eigen oefeningen.**
- Ik kan een oefening maken, bekijken, wijzigen en verwijderen.
- Bij elke oefening zie ik in welke sessies ze zit.

**E27. Ik stel mijn eigen sessies samen.**
- Ik kan een sessie maken, bekijken, wijzigen, kopiëren en verwijderen.
- Ik kan oefeningen toevoegen, weghalen en van plaats veranderen.
- Ontbreekt een oefening, dan maak ik ze ter plaatse, zonder mijn werk te verliezen.
- Dezelfde oefening kan in een andere sessie andere sets, reps, gewicht en rusttijd hebben.
- Ik kan twee opeenvolgende oefeningen als superset koppelen en weer loskoppelen.
- Bij elke sessie zie ik in welke weken ze staat.

**E28. Ik stel mijn eigen programma samen.**
- Ik bepaal zelf het aantal weken, en zet in elke week de sessies die ik eerder gemaakt heb.
- Ontbreekt een sessie, dan maak ik ze ter plaatse.
- Ik kan een week toevoegen, kopiëren, wijzigen en verwijderen, ook als het programma al loopt.
- Alleen een sessie met minstens één oefening kan in een week.

### Trainen

**E29. Ik volg het programma op mijn eigen tempo.**
- De app stelt de eerste open geplande sessie voor. Ik mag een andere kiezen.
- Een gemiste sessie blijft open tot ik ze doe of **overslaan** kies. Overslaan kan ik ongedaan maken.
- Het programma hangt niet aan de kalender: na een pauze ga ik verder waar ik was.

**E30. Ik kan een losse sessie doen.**
- Ik kan elke sessie met minstens één oefening starten zonder programma of buiten het programma om.
- Een losse sessie telt mee voor voorstellen, records en grafieken, maar niet voor de teller van het programma.

**E31. Ik kan tijdens een workout een oefening wisselen of toevoegen.**
- Dat geldt alleen voor deze keer; de sessie zelf verandert niet.
- Wisselen kan zolang er van die oefening nog geen set bewaard is.
- De nieuwe oefening neemt sets, reps en rusttijd over van de oefening die ze vervangt. Een toegevoegde oefening krijgt de standaardwaarden.

**E32. De app stelt een verhoging voor als ik mijn doel haal.**
- Haal ik in **alle** geplande sets het hoogste aantal reps, dan is het voorstel de volgende keer het vorige gewicht plus de stap.
- In elk ander geval blijft het voorstel gelijk. De app stelt nooit zelf een lager gewicht voor.
- Ik kan het voorstel altijd aanpassen. De regels staan in deel 4.

### Einde van het programma

**E33. Aan het einde kies ik zelf hoe het verdergaat.**
- Het programma is afgelopen als elke geplande sessie gedaan of overgeslagen is. Een programma zonder sessies is niet afgelopen maar leeg.
- De app toont dan een overzicht: gedane en overgeslagen sessies, en de vooruitgang per oefening.
- Daarna kan ik kiezen:

| Keuze | Wat er gebeurt |
|---|---|
| **Herhalen** | Hetzelfde programma, alles weer open, verder met mijn laatste gewichten |
| **Aanpassen en herhalen** | Zoals herhalen, maar ik wijzig eerst de weken |
| **Nieuw programma** | Ik begin met een leeg programma; mijn oefeningen en sessies blijven bestaan |
| **Later kiezen** | Ik doe losse sessies zolang ik wil |

- Dezelfde keuzes heb ik ook halverwege, na een bevestiging.
- Geschiedenis en grafieken lopen altijd door. De teller begint opnieuw bij 0.

### Wijzigen en verwijderen

**E34. Wijzigen verandert nooit mijn resultaten.**
- Gewichten, reps, datums en doelen van gedane workouts blijven zoals ze waren.

**E35. Ik kan alles wat ik gemaakt heb ook verwijderen.**
- Dat geldt voor oefeningen, sessies, weken, programma's en workouts.
- **Eén regel:** iets kan niet weg zolang iets anders het nodig heeft. Een oefening kan dus niet weg zolang ze in een sessie zit, en een sessie niet zolang ze nog open staat in een week. De app zegt dan waar, en hoe ik verder kan.
- Een week of programma verwijderen wist nooit de oefeningen, sessies of workouts die erin zitten.
- De app vraagt eerst bevestiging en zegt wat er verdwijnt en wat blijft.

**E38. Ik kan wijzigingen ongedaan maken.**
- Na elke wijziging of verwijdering staat er een knop **Ongedaan maken**.
- Ik kan stap voor stap teruggaan, tot 20 wijzigingen, ook nadat de app gesloten was. Bij elke stap staat wat er terugkomt, bijvoorbeeld "Week 5 verwijderd".
- Het geldt voor oefeningen, sessies, weken, programma, overslaan, correcties in Geschiedenis en een teruggezette back-up.
- Zodra ik een workout start, kan ik niet verder terug dan dat moment. Zo raakt een gedane workout nooit beschadigd.
- Tijdens een workout herstel ik een set zoals nu: corrigeren of wissen (E5).

**E39. Ik kan de app helemaal leegmaken.**
- Dit wist alles: resultaten, oefeningen, sessies en programma.
- De app biedt eerst een back-up aan en vraagt een extra bevestiging. Dit kan niet ongedaan gemaakt worden.

### Overal

**E36. De app werkt ook op een iPhone.**
- Alles werkt zoals op Android, ook offline, behalve wat hieronder staat. De iPhone heeft minstens iOS 18.4.
- **Installeren** gaat via Safari: Deel, Zet op beginscherm. Wie de app in Safari opent zonder te installeren, krijgt die uitleg te zien voordat er gegevens worden ingevoerd.
- **Einde van de rust:** een iPhone laat webapps niet trillen. Daarom kleurt het hele scherm op, en klinkt er een kort geluid dat je kunt uitzetten. In de stille stand is er mogelijk geen geluid. Op Android blijft het bij trillen.
- **Terug** kan op elk scherm met een knop, want een iPhone heeft geen terugknop.
- **Back-up** gaat via het deelmenu, bijvoorbeeld naar Bestanden of iCloud Drive. Een back-up van Android werkt op iPhone en omgekeerd.
- Bij het invullen zoomt het scherm niet in, en het icoon op het beginscherm klopt.

**E37. Alles zit in de back-up.**
- Een back-up bevat ook oefeningen, sessies en programma.
- Een back-up waarin verwijzingen niet kloppen, wordt geweigerd en wijzigt niets.

## 4. Regels

### Welk gewicht stelt de app voor?

De app neemt het eerste wat van toepassing is:

1. **Deze oefening eerder gedaan in dezelfde sessie:** het gewicht van de laatste keer, plus de stap als het doel gehaald is. Verschilde het gewicht per set, dan telt het laagste.
2. **Nog niet gedaan in deze sessie, wel een startgewicht:** het startgewicht.
3. **Geen startgewicht, wel gedaan in een andere sessie:** het gewicht van de laatste keer daar, zonder verhoging.
4. **Nog nooit gedaan:** leeg; ik vul zelf een gewicht in.

Voorbeeld met doel 2 × 8–12 en stap 5 kg, vorige keer 50 kg:

| Gedaan | Volgend voorstel | Waarom |
|---|---|---|
| 12 en 12 | **55 kg** | Doel gehaald in alle sets |
| 13 en 12 | **55 kg** | Meer mag ook |
| 12 en 10 | 50 kg | Set 2 haalt 12 niet |
| 12, set 2 niet gedaan | 50 kg | Niet alle sets gedaan |
| 12 op 50 kg en 12 op 45 kg | **50 kg** | Laagste gewicht (45) plus stap |

- Of het doel gehaald is, wordt bekeken met het doel van **toen**, ook als de sessie intussen gewijzigd is.
- Een **kopie van een sessie** krijgt als startgewicht het huidige voorstel van het origineel. Zo begin je niet opnieuw van onderaf.
- Bij een **gewisselde of toegevoegde** oefening gelden stap 3 en 4.

### Verwijderen

| Wat | Situatie | Wat de app doet |
|---|---|---|
| **Oefening** | Zit in een sessie | **Weigert** en toont die sessies |
| | In geen sessie, wel in de geschiedenis | Vraagt bevestiging. Verdwijnt uit de keuzelijst; resultaten en grafiek blijven |
| | Nergens gebruikt | Vraagt bevestiging en wist ze helemaal |
| **Oefening uit een sessie halen** | Er blijven oefeningen over | Mag |
| | Laatste oefening van een sessie die nog open staat in een week | **Weigert** en zegt waarom |
| **Sessie** | Staat open of overgeslagen in een week | **Weigert**, toont die weken en biedt aan om ze daar te vervangen of weg te halen |
| | Alleen gedaan | Vraagt bevestiging. Verdwijnt uit de keuzelijst; workouts blijven |
| | Nergens gebruikt | Vraagt bevestiging en wist ze helemaal |
| **Geplande sessie uit een week halen** | Open of overgeslagen | Mag |
| | Gedaan | Vraagt bevestiging. De workout blijft in Geschiedenis en telt niet meer mee in de teller |
| **Week** | Zonder gedane sessies | Vraagt bevestiging; latere weken schuiven op |
| | Met gedane sessies | Vraagt bevestiging en noemt het aantal. De workouts blijven, met het weeknummer van toen |
| **Programma** | Altijd | Vraagt bevestiging. Weken en teller verdwijnen; oefeningen, sessies en workouts blijven |
| **Workout** | Afgerond | Vraagt bevestiging. De geplande sessie staat daarna weer open |

Alles in deze tabel kan ongedaan gemaakt worden (E38).

### Wijzigen

| Wat | Gevolg |
|---|---|
| Naam van een oefening of sessie | Verandert overal, ook in de geschiedenis |
| Eenheid of "reps per kant" | Alleen als er nog geen resultaten zijn. Anders haalt de grafiek kilo's per hand en totaal door elkaar; maak dan een nieuwe oefening |
| Inhoud van een sessie | Geldt vanaf de volgende keer, in **alle** weken waar ze nog open staat |
| Startgewicht | Telt alleen zolang de oefening nog niet gedaan is in die sessie |
| Volgorde in een sessie | De nieuwe volgorde wordt voorgesteld, in plaats van die van de vorige keer |
| Eén week anders dan de rest | Kopieer de sessie, pas de kopie aan en zet die in die week |
| Sessie in een week vervangen | Alleen bij open of overgeslagen |
| Superset | Haal je één van de twee weg of verplaats je ze, dan vervalt de koppeling |

### Algemeen

- **Weeknummer in Geschiedenis:** een workout houdt de naam van het programma en het weeknummer van het moment waarop je ze deed.
- **Tijdens een workout** kun je oefeningen, sessies en programma niet wijzigen.
- **Verwijderde naam opnieuw gebruiken:** heeft een verwijderde oefening nog resultaten, dan vraagt de app of je die oefening wilt terughalen.
- **Niet bewaard:** verlaat je een formulier met wijzigingen, dan vraagt de app of je ze wilt bewaren.
- **Oude workout toevoegen:** kan bij een geplande sessie of als losse sessie.

## 5. Use cases

### UC1. Een eerste sessie maken en doen
*Nieuwe gebruiker, lege app.*
1. Kiest **Zelf opbouwen**, dan **Sessie maken**, en typt "Bovenlichaam".
2. Tikt op **Oefening toevoegen**. Er is er nog geen, dus het formulier voor een nieuwe oefening opent: "Bankdrukken", kg.
3. De oefening staat in de sessie met standaardwaarden en wordt aangepast waar nodig.
4. Voegt nog oefeningen toe en bewaart.
5. Kiest **Nu trainen** of **Programma maken** (UC2).

*Anders:* stopt halverwege → wat bewaard is, blijft, en Vandaag toont de volgende stap.

### UC2. Een programma maken
1. Maakt eerst de sessies "Bovenlichaam" en "Benen" (UC1).
2. Kiest **Programma maken** en geeft een naam. Week 1 staat klaar.
3. Voegt aan week 1 sessies toe uit de eigen lijst: Bovenlichaam, Benen, Bovenlichaam.
4. Kopieert week 1 naar week 2 tot 8.
5. Past week 8 aan en bewaart. Vandaag toont week 1, Bovenlichaam.

*Anders:* een sessie ontbreekt → **Nieuwe sessie** vanuit de week, daarna terug naar dezelfde week.

### UC3. Een sessie halverwege aanpassen
1. Zet in Bovenlichaam de Lat Pulldown van 2 op 3 sets.
2. De app meldt: "Geldt voor de 9 sessies die nog open staan."
3. Gedane workouts tonen nog altijd 2 sets.

### UC4. Alleen in week 5 iets anders doen
1. Kopieert Bovenlichaam naar "Bovenlichaam licht" en verlaagt de sets.
2. Vervangt in week 5 Bovenlichaam door de kopie. De andere weken blijven gelijk.

### UC5. Een oefening verwijderen die nog gebruikt wordt
1. De app weigert: "Zit in Bovenlichaam en Armen. Haal ze daar eerst uit." Beide zijn aan te tikken.
2. Haalt ze uit beide sessies en probeert opnieuw.
3. De app vraagt: "Dumbbell Curl verwijderen? Je 14 resultaten blijven in je geschiedenis."

### UC6. Een sessie verwijderen die nog gepland staat
1. De app weigert: "Staat nog open in week 5 tot 8."
2. Kiest **Vervangen door** een andere sessie of **Overal weghalen**.
3. Daarna lukt verwijderen.

### UC7. Een sessie missen
1. Opent de lijst met geplande sessies en kiest **Overslaan**.
2. Vandaag toont de volgende open sessie.

### UC8. Een toestel is bezet
1. Tikt tijdens de workout bij Leg Extension op **Wisselen** en kiest Leg Press.
2. De volgende keer staat Leg Extension er weer.

### UC9. Het programma is afgelopen
1. Rondt de laatste sessie af en ziet het overzicht.
2. Kiest **Herhalen**. De teller staat op 0; de gewichten gaan verder waar ze waren.

### UC10. Een vergissing ongedaan maken
1. Verwijdert week 5 en merkt dat het week 6 moest zijn.
2. Tikt op **Ongedaan maken**. Week 5 staat terug op haar plaats, met dezelfde sessies.

### UC11. Een programma verwijderen
1. Kiest bij het programma **Verwijderen**. De app zegt: "8 weken verdwijnen. Je 11 workouts, oefeningen en sessies blijven."
2. Vandaag toont de eigen sessies en **Programma maken**.

### UC12. Nieuwe telefoon
1. Installeert de app en kiest **Back-up terugzetten**.
2. Oefeningen, sessies, programma en resultaten zijn terug.

## 6. Scenario's

Elk scenario wordt een automatische test. *Voorbeeldgegevens:* sessie **Boven** (Lat Pulldown 2 × 8–12, 50 kg, stap 5; Shoulder Press 2 × 6–10) en sessie **Benen** (Squat 2 × 8–12, 40 kg, stap 5).

### A. Opbouwen

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| A1 | Lege app | open | zie ik *Programma maken* en *Back-up terugzetten*, en geen enkele oefening |
| A2 | Nog geen oefeningen | een sessie maak en een oefening toevoeg | maak ik de oefening ter plaatse en staat ze daarna in de sessie |
| A3 | Oefening "Squat" bestaat | "squat " maak | weigert de app: die naam bestaat al |
| A4 | Reps van 12 tot 8 ingevuld | bewaar | weigert de app en wijst het veld aan |
| A5 | Lat Pulldown staat al in Boven | ze nog eens toevoeg | is ze niet te kiezen, met de reden erbij |
| A6 | Boven bestaat | ze twee keer in week 1 zet | staan er twee geplande sessies, die ik apart kan doen |
| A7 | Week 1 heeft 3 sessies | week 1 zeven keer kopieer | heb ik 8 weken en 24 geplande sessies |
| A8 | Een sessie zonder oefeningen | in een week zet of start | kan dat niet, met de reden erbij |
| A9 | Twee opeenvolgende oefeningen | als superset koppel | gaat de app tijdens de workout meteen van de ene naar de andere |
| A10 | Een formulier met wijzigingen | teruggaan kies | vraagt de app of ik wil bewaren |
| A11 | Geen programma | Vandaag open | zie ik mijn sessies om los te starten, en **Programma maken** |

### B. Trainen

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| B1 | Week 1: Boven, Benen, Boven | Vandaag open | stelt de app Boven voor |
| B2 | Hetzelfde | eerst Benen doe | is Benen gedaan en blijft Boven het voorstel |
| B3 | Laatste workout was 3 weken geleden | open | gaat de app verder bij dezelfde open sessie |
| B4 | Een gemiste sessie | niets doe | blijft ze open en blijft ze het voorstel |
| B5 | Een gemiste sessie | ze oversla | stelt de app de volgende voor en telt ze niet als gedaan |
| B6 | Een overgeslagen sessie | dat ongedaan maak | wordt ze weer voorgesteld |
| B7 | Een lopend programma | Benen los start en afrond | verandert de teller niet, en telt Squat mee in voorstel en grafiek |
| B8 | Workout bezig | een oefening zonder sets wissel | is de sessie de volgende keer ongewijzigd |
| B9 | Workout bezig, één set gedaan | die oefening wil wisselen | kan dat niet; een bestaande oefening toevoegen wel |
| B10 | Workout bezig | het programma wil wijzigen | kan dat niet tot de workout klaar is |

### C. Gewicht

| Nr. | Gegeven | Als ik… | Dan is het voorstel… |
|---|---|---|---|
| C1 | Lat Pulldown nog nooit gedaan | Boven start | 50 kg (startgewicht) |
| C2 | Vorige keer 50 kg × 12 en 12 | Boven weer start | 55 kg |
| C3 | Vorige keer 50 kg × 12 en 10 | Boven weer start | 50 kg |
| C4 | Drie keer na elkaar het doel niet gehaald | Boven weer start | nog altijd 50 kg; ik kan zelf verlagen |
| C5 | Ik verlaagde zelf naar 45 kg en deed 12 en 12 | Boven weer start | 50 kg |
| C6 | Stap staat op 0, doel gehaald | Boven weer start | 50 kg |
| C7 | Doel gehaald met 2 sets, daarna 3 sets ingesteld | Boven weer start | 55 kg: het doel van toen telt |
| C8 | Lat Pulldown staat in Boven (55 kg) en in Rug (startgewicht 40) | Rug voor het eerst start | 40 kg |
| C9 | Hetzelfde, maar Rug heeft geen startgewicht | Rug voor het eerst start | 55 kg, zonder verhoging |
| C10 | Voorstel in Boven is 55 kg | Boven kopieer en de kopie start | 55 kg |
| C11 | Een oefening met lichaamsgewicht, doel gehaald | ze weer doe | geen gewicht; de app toont de reps van de vorige keer |

### D. Wijzigen

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| D1 | Boven 3 keer gedaan, 9 keer open | van 2 naar 3 sets ga | geldt dat voor de 9 open sessies; de 3 workouts tonen 2 sets |
| D2 | Boven in elke week | in week 5 een kopie zet | verandert alleen week 5 |
| D3 | Een oefening met resultaten | de naam wijzig | staat de nieuwe naam ook in Geschiedenis en Voortgang |
| D4 | Een oefening met resultaten in kg/hand | de eenheid wijzig | weigert de app en legt uit waarom |
| D5 | Een oefening zonder resultaten | de eenheid wijzig | lukt dat |
| D6 | Week 3 half gedaan | een sessie toevoeg | komt ze achteraan in week 3 |
| D7 | Een gedane geplande sessie | ze door een andere wil vervangen | weigert de app |
| D8 | Een superset van twee | één ervan weghaal | is de andere weer een gewone oefening |
| D9 | De volgorde in Boven gewijzigd | Boven start | zie ik de nieuwe volgorde |
| D10 | Een oude workout gecorrigeerd | de oefening weer doe | rekent het voorstel met de correctie |

### X. Verwijderen

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| X1 | Oefening in Boven en Rug | ze verwijder | weigert de app en noemt beide sessies |
| X2 | Oefening in geen sessie, 5 resultaten | ze verwijder | verdwijnt ze uit de keuzelijst; resultaten en grafiek blijven |
| X3 | Daarna | een oefening met dezelfde naam maak | biedt de app aan de oude terug te halen |
| X4 | Boven staat open in week 5 tot 8 | Boven verwijder | weigert de app en biedt vervangen of weghalen aan |
| X5 | Boven alleen nog gedaan | Boven verwijder | blijven de workouts zichtbaar met naam en sets |
| X6 | Benen heeft één oefening en staat open | die oefening weghaal | weigert de app |
| X7 | Week 2 gedaan, week 5 open | week 5 verwijder | lukt dat en wordt week 6 week 5 |
| X8 | Week 2 is gedaan | week 2 verwijder | vraagt de app bevestiging; de workouts blijven in Geschiedenis als "week 2", en de teller daalt |
| X9 | Een gedane geplande sessie | de workout verwijder | staat ze weer open |
| X10 | Om het even wat | verwijder en dan annuleer | is er niets veranderd |

| X11 | Een gedane geplande sessie | ze uit de week haal | blijft de workout in Geschiedenis |
| X12 | Een programma met 11 gedane sessies | het programma verwijder | blijven 11 workouts, alle oefeningen en alle sessies |
| X13 | Programma verwijderd | Boven verwijder | lukt dat, want ze staat in geen week meer |
| X14 | De enige week | ze verwijder | is het programma leeg en zegt de startpagina dat er nog geen weken zijn |
| X15 | Een oefening die alleen in Boven zit | eerst Boven en dan de oefening verwijder | lukt dat |

### O. Ongedaan maken

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| O1 | Week 5 verwijderd | **Ongedaan maken** kies | staat week 5 terug op haar plaats, met dezelfde sessies en status |
| O2 | Een programma verwijderd | **Ongedaan maken** kies | is het volledig terug, met de juiste teller |
| O3 | Een oefening met resultaten verwijderd | **Ongedaan maken** kies | staat ze weer in de keuzelijst, met dezelfde grafiek |
| O4 | Eerst een oefening uit Boven gehaald, dan verwijderd | twee keer **Ongedaan maken** kies | staat ze weer in Boven, op dezelfde plaats en met dezelfde waarden |
| O5 | Een workout verwijderd | **Ongedaan maken** kies | is ze terug en is de geplande sessie weer gedaan |
| O6 | Lat Pulldown van 2 naar 3 sets | **Ongedaan maken** kies | staan er weer 2 sets in alle open sessies |
| O7 | Iets verwijderd en de app gesloten | de app open | kan ik het nog altijd ongedaan maken |
| O8 | Iets gewijzigd en daarna een workout gedaan | **Ongedaan maken** zoek | is de knop er niet meer voor die wijziging |
| O9 | Een back-up teruggezet | **Ongedaan maken** kies | staan de gegevens van daarvoor terug |
| O10 | Een vol programma met resultaten | de app leegmaak | krijg ik eerst een back-up aangeboden, en is daarna alles leeg |

### F. Einde van het programma

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| F1 | Eén open sessie over | ze afrond | zie ik de samenvatting en daarna op de startpagina dat het programma klaar is, met de weg naar het overzicht |
| F2 | Eén open sessie over | ze oversla | is het programma ook afgelopen |
| F3 | Afgelopen, laatste voorstel Lat Pulldown 70 kg | **Herhalen** kies | staat alles open, de teller op 0 en het voorstel op 70 kg |
| F4 | Afgelopen | **Aanpassen en herhalen** kies | kan ik eerst weken wijzigen; de vorige ronde blijft in Geschiedenis |
| F5 | Afgelopen | **Nieuw programma** kies | begin ik met één lege week, met al mijn oefeningen en sessies |
| F6 | Afgelopen | **Later kiezen** kies | kan ik losse sessies doen en de keuze later maken |
| F7 | Halverwege | een nieuw programma begin | vraagt de app bevestiging en blijven mijn workouts bestaan |
| F8 | Afgelopen | een week toevoeg | loopt het programma weer verder met die week |

### G. Opslag en toestel

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| G1 | Resultaten en aanpassingen uit de huidige versie | bijwerk | zijn alle workouts, voorstellen en records gelijk |
| G2 | Een lopende workout uit de huidige versie | bijwerk | ga ik verder bij dezelfde set |
| G3 | Een back-up uit de huidige versie | terugzet | klopt alles en is het schema een gewoon programma |
| G4 | Een back-up met een week die naar een onbekende sessie verwijst | terugzet | weigert de app en wijzigt niets |
| G5 | Een back-up van Android | op iPhone terugzet | klopt alles |
| G6 | Vliegtuigstand | alles hierboven doe | werkt alles |
| G7 | iPhone, geopend in Safari | nog niet geïnstalleerd heb | zie ik hoe ik de app op mijn beginscherm zet |
| G8 | iPhone, scherm aan | de rust laat aflopen | kleurt het scherm op en klinkt een kort geluid, tenzij dat uit staat |

G5 tot G8 worden ook op een echte iPhone nagekeken: de automatische tests draaien in Chrome.

## 7. Gevolgen voor bestaande eisen

| Eis | Wordt |
|---|---|
| E1 Vast schema | Alleen nog het eigen programma van de bestaande gebruiker. Nieuwe gebruikers zien het niet |
| E2 Volgende sessie | Vervangen door E29. Zonder programma toont Vandaag de eigen sessies |
| E3 Volgorde | Volgorde van de vorige keer, tenzij de sessie daarna herschikt is |
| E9 Rusttimer | Op iPhone schermkleur en geluid in plaats van trillen |
| E10 Voorstel | Vervangen door E32 en de regels in deel 4 |
| E12 Oude training toevoegen | Kan ook als losse sessie. Correcties en verwijderen kun je ongedaan maken |
| E13 Voortgang | "x van y sessies" volgt het eigen programma, met overgeslagen sessies apart |
| E17 Back-up | Nieuwe versie; oude back-ups blijven bruikbaar |
| E22 Schema aanpassen | Vervangen door E26–E28. "Terug naar het schema" verdwijnt |

**Niet in deze uitbreiding:** een voorbeeldschema, vaste blokken binnen een sessie, meerdere programma's tegelijk, meerdere gebruikers op één telefoon, een programma delen, opwarmsets, oefeningen op tijd en automatisch verlagen of lichtere weken.

## 8. Beslissingen

| Nr. | Vraag | Antwoord | Status |
|---|---|---|---|
| V7 | Eigen telefoon per gebruiker? | Ja: één Android en één iPhone | **Beslist** |
| V8 | Voorbeeldschema voor een nieuwe gebruiker? | Nee, de app begint leeg | **Beslist** |
| V9 | "Overslaan" in plaats van "extra sessie"? | Ja; het huidige schema telt dan 46 sessies in plaats van 36 + 10 | **Beslist** |
| V10 | Losse sessies zonder programma? | Ja | **Beslist** |
| V11 | Zelf supersets maken? | Ja, telkens twee oefeningen | **Beslist** |
| V12 | Oefening wisselen of toevoegen tijdens een workout? | Ja, alleen voor die keer | **Beslist** |
| V13 | Geluid op iPhone na de rust? | Ja, kort en uit te zetten | **Beslist** |
| V14 | Sessies los definiëren en in weken zetten? | Ja | **Beslist** |
| V15 | Een extra niveau (blokken) binnen een sessie? | Nee | **Beslist** |
| V16 | Weken aan de kalender koppelen? | Nee, op eigen tempo | **Beslist** |
| V17 | Gewicht automatisch verlagen als het doel niet lukt? | Nee, zelf doen | **Beslist** |
| V18 | Eigen gewicht per sessie voor dezelfde oefening? | Ja | **Beslist** |
| V19 | Keuzes aan het einde van het programma? | Herhalen, aanpassen en herhalen, nieuw, later kiezen | **Beslist** |
| V20 | Alles kunnen verwijderen, ook weken en programma's? | Ja (E35) | **Beslist** |
| V21 | Alles ongedaan kunnen maken? | Ja (E38) | **Beslist** |
| V22 | Hoe ver terug? | Tot 20 wijzigingen, en niet verder dan de laatste workout | **Beslist** |

## 9. Mockups

De gegevens zijn verzonnen; de nummers verwijzen naar de scenario's. Alle schermen samen: [mockups.html](mockups/programma/mockups.html).

Het menu onderaan wordt **Vandaag, Schema, Geschiedenis, Voortgang**. Instellingen verhuist naar een link op Vandaag, omdat vijf knoppen niet op een smalle telefoon passen.

![Beginnen](mockups/programma/1-beginnen.png)
![Oefeningen en sessies](mockups/programma/2-opbouwen.png)
![Weken en programma](mockups/programma/3-programma.png)
![Verwijderen en ongedaan maken](mockups/programma/4-verwijderen.png)
![Tijdens en na de training](mockups/programma/5-trainen.png)

## 10. Trainen en aanpassen gescheiden

Status: **goedgekeurd** op 30 december 2026. Dit deel gaat voor op de delen hierboven.

Trainen en samenstellen lopen te veel in elkaar over. De app krijgt daarom een startpagina waar je eerst kiest wat je wilt doen.

**E40. De app opent met een startpagina.**
- **Start training** opent meteen de eerstvolgende open sessie. **Programma aanpassen** opent programma, weken, sessies en oefeningen.
- Geschiedenis, Voortgang en Instellingen staan eronder. Het menu onderaan verdwijnt.
- Is er een training bezig, dan opent de app direct in die training.
- Kan er nog niets gestart worden, dan staat er alleen **Programma maken**.

**E41. Tijdens het trainen verandert mijn programma niet.**
- Ik kan sets invullen en corrigeren, een notitie maken, de volgorde kiezen, een andere of losse sessie doen, een sessie overslaan of weer openen, en een oefening wisselen of toevoegen voor die ene keer.
- Wisselen en toevoegen kan alleen met oefeningen die al bestaan.

**E42. Aanpassen kan alleen bij Programma aanpassen.**
- Daar maak, wijzig en verwijder ik oefeningen, sessies, weken en programma's. Een training starten of een sessie overslaan kan daar niet.
- Alle schermen hebben er een eigen kleur bovenaan.

**E43. Ik kan een afgeronde training hervatten.**
- Dat kan vanuit de samenvatting en vanuit Geschiedenis, alleen met mijn laatste training en op dezelfde dag.
- Het blijft dezelfde training: de sets blijven staan en de duur loopt door vanaf het begin.
- Net als bij het starten van een training kun je daarna niet verder terug met *Ongedaan maken*.

| Trainen | Programma aanpassen |
|---|---|
| Gewicht, reps en correcties | Oefeningen |
| Volgorde van vandaag | Sets, reps, startgewicht, stap en rusttijd |
| Notitie bij een oefening | Sessies en supersets |
| Andere of losse sessie, overslaan, weer openen | Weken en programma |
| Oefening wisselen of toevoegen, alleen voor die keer | Herhalen of een nieuw programma |

### Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| S1 | Week 4, sessie 3 is de eerste open sessie | de app open en **Start training** kies | zie ik meteen de oefeningen van die sessie |
| S2 | Hetzelfde | **Programma aanpassen** kies | zie ik programma, sessies en oefeningen, met een eigen kleur bovenaan |
| S3 | Workout bezig | een oefening wissel of toevoeg | kies ik uit bestaande oefeningen en kan ik er geen nieuwe maken |
| S4 | Een open sessie | ze wil overslaan | kan dat bij het trainen, en niet bij Programma aanpassen |
| S5 | Workout bezig | de app sluit en weer open | kom ik in de workout, niet op de startpagina |
| S6 | Een sessie in Programma aanpassen | ze bekijk | staat er geen knop om te trainen |
| S7 | Lege app | open | zie ik **Programma maken** en **Back-up terugzetten**, maar geen Start training |
| S8 | Wel sessies, geen programma | **Start training** kies | kies ik uit mijn sessies met oefeningen |
| S9 | Programma afgelopen | de app open | kan ik kiezen hoe ik verderga, een losse sessie doen of het programma aanpassen |
| S10 | Workout afgerond | de samenvatting sluit | sta ik op de startpagina, met de volgende sessie bij Start training |
| S11 | Om het even welk scherm | **Terug** blijf kiezen | kom ik op de startpagina |
| S12 | Een training die ik net afgerond heb | **Training hervatten** kies | sta ik weer in dezelfde training, met al mijn sets |
| S13 | Daarin was een oefening gewisseld of toegevoegd | hervat | staat die er nog |
| S14 | Een training van een andere dag, of niet mijn laatste | ze open in Geschiedenis | kan ik ze corrigeren, maar niet hervatten |
| S15 | Een hervatte training | opnieuw afrond | telt ze één keer mee in het programma |

### Wat verandert er

| Eis | Wordt |
|---|---|
| E24 Lege app | *Zelf opbouwen* heet nu *Programma maken*. Het welkomstscherm is de startpagina van een lege app |
| E29 Programma volgen | De eerste open sessie staat op de startpagina bij Start training |
| E30 Losse sessie | Een losse sessie start je bij het trainen, niet vanuit het samenstellen |
| E31 Wisselen | Een nieuwe oefening maken tijdens een workout vervalt |
| A1, A11, B1, X14 | "Vandaag" wordt de startpagina |

### Beslissingen

| Nr. | Vraag | Antwoord | Status |
|---|---|---|---|
| V23 | Nieuwe oefening maken tijdens een training? | Nee, alleen kiezen uit bestaande | **Beslist** |
| V24 | Menu onderaan? | Weg; alles gaat via de startpagina | **Beslist** |
| V25 | Waar hoort overslaan? | Bij het trainen | **Beslist** |
| V26 | Een afgeronde training hervatten? | Ja, alleen de laatste en op dezelfde dag | **Beslist** |

### Mockups

Alle schermen samen: [mockups.html](mockups/start/mockups.html).

![Startpagina](mockups/start/1-startpagina.png)
![Trainen](mockups/start/2-trainen.png)
![Programma aanpassen](mockups/start/3-aanpassen.png)
