# Eisen: zelf je programma samenstellen

Status: **concept**, wacht op antwoord op de vragen in deel 8. Er wordt niets gebouwd voordat dit document is goedgekeurd.

Dit document vult [de bestaande eisen](1-eisen.md) (E1–E23) aan. Deel 7 toont welke daarvan veranderen.

## 1. Doel

Elke gebruiker bouwt zelf een programma op, vanaf een lege app of vanuit een bestaand schema. Alles wat je kunt maken, kun je ook corrigeren en verwijderen, zonder dat er ooit resultaten verloren gaan of fout worden.

**Twee soorten gebruikers**

| Gebruiker | Begint met | Verwacht |
|---|---|---|
| **Nieuwe gebruiker** | Een lege app | Stap voor stap een eigen programma opbouwen, en snel een eerste training kunnen doen |
| **Bestaande gebruiker** | Het schema van 12 weken en eigen resultaten | Na de update werkt alles verder, zonder iets opnieuw in te voeren |

Elke gebruiker heeft de app op een eigen telefoon, met eigen gegevens. De bestaande gebruiker heeft Android, de nieuwe een iPhone. Er komen geen accounts.

## 2. Model

```
Programma          "Krachtschema"                         één tegelijk
 └─ Week           week 1, week 2, …                      1 tot 52
     └─ Sessie     verwijst naar één training             1 tot 14 per week
         Training  "A"                                    herbruikbaar in veel sessies
          └─ Regel oefening + sets, reps, gewicht, rust   1 tot 30 per training
              Oefening  "Lat Pulldown", kg                herbruikbaar in veel trainingen
```

| Begrip | Velden | Verplicht | Regels |
|---|---|---|---|
| **Oefening** | naam | ja | 1–60 tekens, uniek (hoofdletters tellen niet) |
| | eenheid | ja | kg, kg/kant, kg/hand, kg/arm, kg/been, kg totaal of lichaamsgewicht |
| | reps per kant | nee | aan of uit, standaard uit |
| | notitie | nee | bijvoorbeeld "stoel op stand 4" |
| **Training** | naam | ja | 1–30 tekens, uniek |
| | regels | nee | geordend; een oefening staat hoogstens één keer in een training |
| **Regel** | sets | ja | 1–10, standaard 2 |
| | reps van–tot | ja | 1–100, "van" is niet hoger dan "tot", standaard 8–12 |
| | startgewicht | nee | 0–500 kg; leeg betekent: zelf kiezen bij de eerste keer |
| | stap | ja | 0–50 kg, standaard 2,5; 0 betekent: nooit automatisch verhogen |
| | rusttijd | ja | 0–600 seconden, standaard 90; 0 betekent: geen timer |
| | superset | nee | gekoppeld aan de volgende regel, telkens twee oefeningen |
| **Programma** | naam | ja | 1–30 tekens |
| | weken | nee | geordend |
| **Sessie** | training | ja | |
| | status | – | open, gedaan of overgeslagen |

Bij lichaamsgewicht zijn er geen startgewicht en stap.

**Workout** blijft wat het is: een training die je echt gedaan hebt. Een workout bewaart een eigen kopie van de doelen van dat moment.

## 3. Eisen

### Beginnen

**E24. Een nieuwe gebruiker begint met een lege app.**
- Bij de eerste start kiest de gebruiker uit: *Zelf opbouwen*, *Voorbeeldschema gebruiken* of *Back-up terugzetten*.
- *Zelf opbouwen* toont geen oefeningen, trainingen of programma die de gebruiker niet zelf gemaakt heeft.
- Elk leeg scherm zegt wat de volgende stap is en heeft daar één knop voor.

**E25. Een bestaande gebruiker merkt geen onderbreking.**
- Het huidige schema wordt automatisch een gewoon programma, met alle eigen aanpassingen en notities.
- Alle workouts blijven gelijk, en voorstellen en records blijven dezelfde. Een lopende workout gaat verder.
- Lukt de omzetting niet, dan blijven de oude gegevens onaangeroerd.
- Oude back-ups kunnen nog altijd teruggezet worden.

### Oefeningen

**E26. Ik beheer mijn eigen oefeningen.**
- Ik kan een oefening maken, bekijken, wijzigen en verwijderen.
- Bij elke oefening zie ik in welke trainingen ze zit.
- Tijdens het samenstellen van een training kan ik meteen een nieuwe oefening maken, zonder mijn werk te verliezen.

### Trainingen

**E27. Ik stel mijn eigen trainingen samen.**
- Ik kan een training maken, bekijken, wijzigen, kopiëren en verwijderen.
- Ik kan oefeningen toevoegen, weghalen en van plaats veranderen.
- Per oefening bepaal ik sets, reps, startgewicht, stap en rusttijd. Dezelfde oefening kan in een andere training andere waarden hebben.
- Ik kan twee opeenvolgende oefeningen als superset koppelen en weer loskoppelen. Haal ik één ervan weg of verplaats ik ze, dan vervalt de koppeling.

### Programma

**E28. Ik stel mijn eigen programma samen.**
- Ik bepaal zelf het aantal weken, en per week het aantal sessies en welke training het is.
- Ik kan een week toevoegen, kopiëren, wijzigen en verwijderen, ook als het programma al loopt.
- Een sessie kan alleen een training bevatten met minstens één oefening.

**E29. Ik kan een sessie overslaan.**
- Een overgeslagen sessie wordt niet meer voorgesteld en telt niet als gedaan.
- Ik kan het overslaan ongedaan maken.

**E30. Ik kan een nieuw programma beginnen.**
- Ik begin leeg of met een kopie van het huidige programma. In een kopie staan alle sessies weer open.
- De app vraagt eerst bevestiging. Oefeningen, trainingen en geschiedenis blijven bestaan.
- Het vorige programma verdwijnt als plan. De workouts eruit blijven in de geschiedenis.

### Trainen

**E31. Ik kan trainen zonder programma.**
- Ik kan elke training met minstens één oefening los starten, dus ook zonder programma of buiten het programma om.
- Een losse training telt mee voor voorstellen, records en grafieken, maar niet als sessie van het programma.

**E32. Ik kan tijdens een workout een oefening wisselen of toevoegen.**
- Dat geldt alleen voor deze keer; de training zelf verandert niet.
- Ik kan alleen wisselen zolang er van die oefening nog geen set bewaard is.
- De nieuwe oefening neemt sets, reps en rusttijd over van de oefening die ze vervangt. Een toegevoegde oefening krijgt de standaardwaarden.

### Wijzigen en verwijderen

**E33. Wijzigen verandert nooit mijn resultaten.**
- Gewichten, reps, datums en doelen van gedane workouts blijven zoals ze waren.
- De regels in deel 4 gelden altijd.

**E34. Verwijderen kan alleen als er niets kapotgaat.**
- Is iets nog in gebruik, dan weigert de app. Ze zegt waar het gebruikt wordt en hoe ik verder kan.
- Kan het wel, dan vraagt de app altijd eerst bevestiging en zegt ze wat er verdwijnt en wat blijft.

**E35. Alles zit in de back-up.**
- Een back-up bevat ook oefeningen, trainingen en programma.
- Een back-up waarin verwijzingen niet kloppen, wordt geweigerd en wijzigt niets.

### iPhone

**E36. De app werkt ook op een iPhone.**
- Alles werkt zoals op Android, ook offline, behalve wat hieronder staat. De iPhone heeft minstens iOS 18.4.
- **Installeren** gaat via Safari: Deel, Zet op beginscherm. Wie de app in Safari opent zonder te installeren, krijgt die uitleg te zien voordat er gegevens worden ingevoerd.
- **Einde van de rust:** een iPhone laat webapps niet trillen. Daarom kleurt het hele scherm op, en klinkt er een kort geluid dat je kunt uitzetten. In de stille stand is er mogelijk geen geluid. Op Android blijft het bij trillen.
- **Terug** kan op elk scherm met een knop, want een iPhone heeft geen terugknop.
- **Back-up** gaat via het deelmenu, bijvoorbeeld naar Bestanden of iCloud Drive. Een back-up van Android werkt op iPhone en omgekeerd.
- Bij het invullen zoomt het scherm niet in, en het icoon op het beginscherm klopt.

## 4. Regels

### Verwijderen

| Wat | Situatie | Wat de app doet |
|---|---|---|
| **Oefening** | Zit in een training | **Weigert** en toont die trainingen |
| | Zit in geen training, wel in de geschiedenis | Vraagt bevestiging. De oefening verdwijnt uit de keuzelijst; resultaten en grafiek blijven |
| | Nergens gebruikt | Vraagt bevestiging en wist ze helemaal |
| **Oefening uit een training halen** | Andere oefeningen blijven over | Mag; de geschiedenis blijft |
| | Laatste oefening, en de training staat in een open of overgeslagen sessie | **Weigert** en zegt waarom |
| **Training** | Staat in een open of overgeslagen sessie | **Weigert** en toont die weken |
| | Alleen in gedane sessies of losse workouts | Vraagt bevestiging. De training verdwijnt uit de keuzelijst; workouts blijven |
| | Nergens gebruikt | Vraagt bevestiging en wist ze helemaal |
| **Sessie** | Open of overgeslagen | Mag |
| | Gedaan | **Weigert**: verwijder eerst de workout in Geschiedenis |
| **Week** | Geen gedane sessies in deze of een latere week | Vraagt bevestiging; latere weken schuiven op |
| | Wel gedane sessies in deze of een latere week | **Weigert**; de open sessies kun je wel weghalen of overslaan |
| **Workout** | Afgerond | Vraagt bevestiging. De sessie staat daarna weer open, tenzij een andere workout ze ook dekt |
| **Programma** | Altijd | Alleen te vervangen via "Nieuw programma" (E30) |

### Wijzigen

| Wat | Gevolg |
|---|---|
| Naam van een oefening of training | Verandert overal, ook in de geschiedenis. Het blijft dezelfde oefening |
| Eenheid of "reps per kant" van een oefening | Alleen als er nog geen resultaten zijn. Anders zou de grafiek kilo's per hand en totaal door elkaar halen; maak dan een nieuwe oefening |
| Sets, reps, stap of rusttijd | Geldt vanaf de volgende workout, in alle sessies met die training |
| Startgewicht | Telt alleen zolang je de oefening nog niet gedaan hebt in die training |
| Volgorde in een training | De volgende keer stelt de app de nieuwe volgorde voor, in plaats van die van de vorige keer |
| Training van een sessie | Alleen bij een open of overgeslagen sessie |

### Algemeen

- **Tijdens een workout** kun je oefeningen, trainingen en programma niet wijzigen. Wat je dan ziet, verandert dus nooit onder je handen.
- **Verwijderde naam opnieuw gebruiken:** maak je een oefening met de naam van een verwijderde oefening die nog in je geschiedenis zit, dan vraagt de app of je die wilt terughalen. Zo loopt je grafiek door.
- **Niet bewaard:** verlaat je een formulier met wijzigingen, dan vraagt de app of je ze wilt bewaren.
- **Gewichtsvoorstel:** blijft gelden per oefening binnen dezelfde training (E10). Bij een gewisselde of toegevoegde oefening is de basis de laatste keer dat je ze deed, in welke training ook, zonder verhoging.
- **Volgende sessie:** de eerste open sessie, in de volgorde van het programma.

## 5. Use cases

### UC1. Vanaf nul een eerste training doen
*Nieuwe gebruiker, lege app.*
1. Kiest **Zelf opbouwen**. De app vraagt om een eerste training te maken.
2. Typt de naam "Bovenlichaam" en tikt op **Oefening toevoegen**.
3. Er zijn nog geen oefeningen, dus het formulier voor een nieuwe oefening opent. Vult "Bankdrukken" en "kg" in.
4. De oefening staat in de training met standaardwaarden (2 sets, 8–12 reps, 90 s). Past ze aan waar nodig.
5. Voegt nog oefeningen toe en bewaart.
6. Kiest **Nu trainen** (E31), of **Programma maken** (UC2).

*Anders:* stopt halverwege → wat bewaard is, blijft; Vandaag toont de volgende stap.

### UC2. Een programma maken
1. Kiest **Programma maken** en geeft een naam.
2. Week 1 staat klaar. Tikt op **Sessie toevoegen** en kiest een training. Herhaalt dit per sessie.
3. Tikt op **Week kopiëren** en kiest hoeveel keer.
4. Past weken aan die anders moeten zijn en bewaart. Vandaag toont week 1, sessie 1.

*Anders:* er is nog geen training met een oefening → de app stuurt naar UC1.

### UC3. Een lopend programma aanpassen
1. Opent **Schema**, kiest training A en verandert Lat Pulldown van 2 naar 3 sets.
2. De app meldt: "Geldt vanaf je volgende training A."
3. Gedane workouts tonen nog altijd 2 sets.

### UC4. Een oefening verwijderen die nog gebruikt wordt
1. Tikt bij Dumbbell Curl op **Verwijderen**.
2. De app weigert: "Deze oefening zit in training A en B. Haal ze daar eerst uit." Beide trainingen zijn aan te tikken.
3. Haalt de oefening uit beide trainingen en probeert opnieuw.
4. De app vraagt: "Dumbbell Curl verwijderen? Je 14 resultaten blijven in je geschiedenis."

### UC5. Een training vervangen door een andere
1. Wil training C kwijt. De app weigert: "Staat nog in week 5 tot 12."
2. Kiest in dat venster **Vervangen in alle open sessies** en kiest training D, of **Overal weghalen**.
3. Daarna kan training C verwijderd worden.

### UC6. Een typfout herstellen
1. Opent de oefening "Lat Puldown" en verbetert de naam.
2. De naam is overal verbeterd. Resultaten, records en grafiek blijven.

### UC7. Een toestel is bezet
1. Tikt tijdens de workout bij Leg Extension op **Wisselen** en kiest Leg Press.
2. Doet de sets. De volgende keer staat Leg Extension er weer.

### UC8. Een sessie missen
1. Tikt op Vandaag op **Andere sessie**, en bij de gemiste sessie op **Overslaan**.
2. Vandaag toont de volgende open sessie. Voortgang telt de sessie als overgeslagen.

### UC9. Programma afgelopen
1. Vandaag meldt dat alle sessies gedaan of overgeslagen zijn.
2. Kiest **Nieuw programma**, met een kopie of leeg. De teller begint opnieuw; de grafieken lopen door.

### UC10. Nieuwe telefoon
1. Installeert de app en kiest **Back-up terugzetten**.
2. Oefeningen, trainingen, programma en resultaten zijn terug.

## 6. Scenario's

Elk scenario wordt een automatische test.

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| S1 | Een lege app | open | zie ik drie keuzes en geen enkele oefening |
| S2 | Resultaten en aanpassingen uit de huidige versie | bijwerk | zijn alle workouts, voorstellen en records gelijk |
| S3 | Een lopende workout uit de huidige versie | bijwerk | ga ik verder bij dezelfde set |
| S4 | Een back-up uit de huidige versie | terugzet | klopt alles en is het schema een gewoon programma |
| S5 | Oefening "Squat" bestaat | "squat " maak | weigert de app: die naam bestaat al |
| S6 | Oefening in training A en B | verwijder | weigert de app en noemt A en B |
| S7 | Oefening met 5 resultaten, in geen training | verwijder | verdwijnt ze uit de keuzelijst en blijven 5 resultaten en de grafiek |
| S8 | Daarna | een oefening met dezelfde naam maak | biedt de app aan de oude terug te halen |
| S9 | Oefening met resultaten in kg/hand | de eenheid wijzig | weigert de app en legt uit waarom |
| S10 | Oefening zonder resultaten | de eenheid wijzig | lukt dat |
| S11 | Oefening met resultaten | de naam wijzig | staat de nieuwe naam ook in Geschiedenis en Voortgang |
| S12 | Training A gepland in week 4 | verwijder | weigert de app en noemt week 4 |
| S13 | Training A alleen in gedane sessies | verwijder | blijven de workouts zichtbaar met naam en sets |
| S14 | Training met één oefening, gepland | die oefening weghaal | weigert de app |
| S15 | Training zonder oefeningen | in een week zet of start | is dat niet mogelijk en staat erbij waarom |
| S16 | Training A van 2 naar 3 sets gewijzigd | een oude workout open | toont die nog 2 sets als doel |
| S17 | Alle reps gehaald bij doel 2 sets, daarna 3 sets ingesteld | het voorstel bekijk | is er een verhoging: het oude doel telt |
| S18 | Dezelfde oefening in A en B met andere reps | training B start | gelden de waarden en het voorstel van B |
| S19 | Superset van twee oefeningen | één ervan weghaal | is de andere weer een gewone oefening |
| S20 | Week 2 gedaan, week 5 open | week 5 verwijder | lukt dat en schuift week 6 op |
| S21 | Een gedane sessie in week 6 | week 5 verwijder | weigert de app |
| S22 | Week 3 half gedaan | een sessie toevoeg | komt ze achteraan in week 3 te staan |
| S23 | Een gedane sessie | de workout verwijder | staat de sessie weer open |
| S24 | Een overgeslagen sessie | het overslaan ongedaan maak | wordt ze weer voorgesteld |
| S25 | Geen programma | training A los start en afrond | staat ze in Geschiedenis als losse training |
| S26 | Workout bezig | een oefening wissel | is training A de volgende keer ongewijzigd |
| S27 | Workout bezig, één set van een oefening gedaan | die oefening wil wisselen | kan dat niet; toevoegen wel |
| S28 | Programma halverwege | een kopie als nieuw programma begin | staan alle sessies open en blijft de geschiedenis |
| S29 | Reps van 12 tot 8 ingevuld | bewaar | weigert de app en wijst het veld aan |
| S30 | Een formulier met wijzigingen | op de terugknop tik | vraagt de app of ik wil bewaren |
| S31 | Een back-up met een sessie zonder bestaande training | terugzet | weigert de app en wijzigt niets |
| S32 | Vliegtuigstand | alles hierboven doe | werkt alles |
| S33 | iPhone, app geopend in Safari | nog niet geïnstalleerd heb | zie ik hoe ik ze op mijn beginscherm zet |
| S34 | iPhone, scherm aan, rust loopt af | kijk | kleurt het scherm op en klinkt er een kort geluid, tenzij ik dat uitzette |
| S35 | Een back-up van Android | op iPhone terugzet | klopt alles |

S33 tot S35 worden ook op een echte iPhone nagekeken: de automatische tests draaien in Chrome.

## 7. Gevolgen voor bestaande eisen

| Eis | Wordt |
|---|---|
| E1 Vast schema | Het schema van 12 weken is een voorbeeld dat je kunt kiezen en wijzigen |
| E2 Volgende sessie | Slaat ook overgeslagen sessies over. Zonder programma toont Vandaag de lijst met trainingen |
| E3 Volgorde | De app stelt de volgorde van de vorige keer voor, tenzij je de training daarna zelf herschikt hebt |
| E10 Voorstel | Aangevuld voor gewisselde en toegevoegde oefeningen |
| E12 Oude training toevoegen | Kan ook als losse training |
| E13 Voortgang | "x van y sessies" volgt het eigen programma, met overgeslagen sessies apart |
| E9 Rusttimer | Op iPhone schermkleur en geluid in plaats van trillen |
| E17 Back-up | Nieuwe versie; oude back-ups blijven bruikbaar |
| E22 Schema aanpassen | Vervangen door E26–E28. "Terug naar het schema" verdwijnt |

**Niet in deze uitbreiding:** meerdere programma's tegelijk, meerdere gebruikers op één telefoon, een schema delen met iemand anders, opwarmsets, oefeningen op tijd en automatische lichtere weken.

## 8. Vragen

| Nr. | Vraag | Voorstel |
|---|---|---|
| V7 | Heeft elke gebruiker een eigen telefoon, en welke? | **Beslist:** eigen telefoon, één Android en één iPhone (E36) |
| V8 | Moet een lege app een lijst met bekende oefeningen aanbieden? | Nee, je typt ze zelf. Wie wil, kiest het voorbeeldschema |
| V9 | Verdwijnt "extra sessie" en komt "overslaan" in de plaats? | Ja. Het huidige schema telt dan 46 sessies in plaats van 36 + 10 |
| V10 | Mag je trainen zonder programma? | Ja, dan kan een nieuwe gebruiker meteen beginnen |
| V11 | Moet je supersets zelf kunnen maken? | Ja, met twee oefeningen; training B gebruikt er al een |
| V12 | Mag je een oefening wisselen of toevoegen tijdens een workout? | Ja, alleen voor die keer |
| V13 | Geluid op iPhone na de rust? | Ja, kort en uit te zetten |
