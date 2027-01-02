# Taken: zelf je programma samenstellen

Status: **goedgekeurd** op 30 december 2026. Gebaseerd op [5-eisen-samenstellen.md](5-eisen-samenstellen.md), met de mockups in deel 9 daarvan. De nummering loopt door na [3-taken.md](3-taken.md).

## Werkwijze

- We werken fase per fase. Een nieuwe fase begint pas na goedkeuring van de vorige.
- Een taak is klaar als de automatische tests slagen, ook die van de bestaande app. Een fase is klaar als ook de controle op de telefoon gelukt is.
- Er wordt gebouwd op de branch `programma`. `main` en de echte app veranderen pas in fase 13.

### Twee adressen

| | Echte app | Testversie |
|---|---|---|
| Repository | `fitnesstool` | `fitnessapp` |
| Adres | johan-mees.github.io/fitnesstool/ | johan-mees.github.io/fitnessapp/ |
| Naam en icoon | Fitnesstool | Fitness TEST, met een ander gekleurd icoon |
| Gegevens | Je echte resultaten | Een aparte opslag |

- Beide adressen horen voor de browser bij dezelfde website en delen dus één opslagruimte. De testversie gebruikt daarom een eigen naam voor de database en voor de offline kopie. De naam `fitnesstool-test` mag niet: de echte app wist die bij het opstarten.
- Back-ups zijn uitwisselbaar: van de echte app naar de testversie, en na fase 13 terug.
- Gegevens in de testversie zijn testgegevens tot en met fase 12. Een back-up uit de testversie past niet in de echte app vóór fase 13.

## Fase 8: testversie en iPhone

Doel: eerst weten of de basis op een iPhone werkt, vóór we verder bouwen. De inhoud is nog die van de huidige app.

- [x] **T22. Testversie online**
  Een script maakt van de branch een testversie met eigen naam, icoon, database en offline kopie, en zet die in `fitnessapp`.
  *Test:* echte app en testversie naast elkaar op hetzelfde adres; openen, bijwerken en gegevens wissen in de ene verandert niets in de andere.
  *Gebruiker:* GitHub Pages één keer aanzetten in `fitnessapp` (branch `main`, map `/docs`).
- [x] **T23. Weergave op iPhone** (E36)
  Icoon op het beginscherm, niet inzoomen bij het invullen, ruimte rond de inkeping, en op elk scherm een knop om terug te gaan.
- [x] **T24. Uitleg om te installeren** (G7)
- [x] **T25. Einde van de rust op iPhone** (G8)
  Het scherm kleurt op en er klinkt een kort geluid, met een knop aan of uit. Android blijft trillen.

**Controle op beide telefoons**
1. Installeer de testversie. Op Android staat ze naast de echte app, met een ander icoon.
2. Open ze in vliegtuigstand.
3. Doe twee sets. Blijft het scherm aan, en merk je het einde van de rust? Probeer het op de iPhone ook met muziek en in de stille stand.
4. Bewaar een back-up en zet ze terug.
5. Android: kijk of de echte app nog al je resultaten heeft.

## Fase 9: nieuw model onder de motorkap

Doel: het vaste schema wordt een gewoon programma in de database. Aan de buitenkant verandert nog weinig.

- [x] **T26. Ontwerp en opslag** (E26–E28)
  Oefeningen, sessies en programma in de database, elk met een vaste sleutel, zodat namen vrij te wijzigen zijn. Het ontwerpdocument wordt bijgewerkt.
  *Test:* de regels voor verplichte velden en grenzen uit deel 2 van de eisen.
- [x] **T27. Omzetting van de huidige gegevens** (E25; G1, G2)
  Lukt de omzetting niet, dan blijven de oude gegevens staan.
  *Test:* gegevens uit elke eerder gepubliceerde versie, ook met een lopende workout, eigen aanpassingen en notities; alle voorstellen en records zijn voor en na gelijk.
- [x] **T28. Back-up** (E37; G3, G4, G5)
  Nieuwe versie van het bestand; oude back-ups blijven bruikbaar.
- [x] **T29. Gewichtsvoorstel** (E32; C1–C9, C11, D10)

**Controle op de telefoon:** zet een back-up van je echte app terug in de testversie. Kloppen je geschiedenis, voortgang en voorgestelde gewichten?

## Fase 10: oefeningen en sessies

- [x] **T30. Menu en lege app** (E24; A1, A11)
  Het tabblad Schema, Instellingen via Vandaag, en de start zonder gegevens.
- [x] **T31. Ongedaan maken** (E38; A10, X10, O3, O5, O7, O8, O9)
  Vroeg in de planning, zodat elke wijziging daarna meteen terug te draaien is. Ook de vraag om te bewaren bij het verlaten van een formulier.
- [x] **T32. Oefeningen beheren** (E26; A3, D3, D4, D5, X1, X2, X3)
- [x] **T33. Sessies samenstellen** (E27; A2, A4, A5, A9, C10, D8, D9, X15, O4)
- [x] **T34. Losse sessie doen** (E30)

**Controle op beide telefoons**
1. iPhone: begin leeg, maak een sessie met drie oefeningen en doe ze.
2. Android: wijzig de naam van een oefening en kijk in Geschiedenis.
3. Verwijder iets en maak het ongedaan.

## Fase 11: weken en programma

- [x] **T35. Programma en weken** (E28, E34; A6, A7, A8, D1, D2, D6, D7, O1, O2, O6)
- [x] **T36. Verwijderen in een programma** (E35; X4, X5, X6, X7, X8, X11, X12, X13, X14)
- [x] **T37. Programma volgen en overslaan** (E29; B1–B7, X9)
  Voortgang toont "x van y sessies" van het eigen programma.

**Controle op beide telefoons**
1. iPhone: maak een programma van enkele weken met de week kopiëren.
2. Sla een sessie over en maak dat ongedaan.
3. Probeer iets te verwijderen dat nog in gebruik is.

## Fase 12: tijdens en na het programma

- [x] **T38. Oefening wisselen of toevoegen tijdens een workout** (E31; B8, B9, B10)
- [x] **T39. Einde van het programma** (E33; F1–F8)
- [x] **T40. App leegmaken** (E39; O10)

**Controle in de sportzaal:** minstens één volledige sessie op elke telefoon, met één gewisselde oefening. Rond ook een kort programma van één week af en kies Herhalen.

## Fase 13: controleren

- [x] **T41. Alle scenario's en eisen** (E1–E39; G6)
  Alle 83 scenario's als test, ook zonder internet. Contrast, knopgrootte en smalle schermen voor elk nieuw scherm.
- [x] **T42. Handleiding bijwerken**
## Fase 14: trainen en aanpassen scheiden

- [x] **T44. Startpagina** (E40; S1, S5, S7–S11)
- [x] **T45. Trainen beperken, en een training hervatten** (E41, E43; S3, S4, S12–S15)
- [x] **T46. Programma aanpassen** (E42; S2, S4, S6)
- [x] **T47. Bestaande tests, handleiding en updatecontrole bijwerken**

## Fase 15: voortgang uitbreiden

Eisen, scenario's en taken T48 tot T51 staan in [7-eisen-voortgang.md](7-eisen-voortgang.md).

## Fase 16: uitvoering bijhouden

Eisen, scenario's en taken T52 tot T55 staan in [8-eisen-uitvoering.md](8-eisen-uitvoering.md).

## Fase 17: overzetten

- [ ] **T43. Overzetten naar de echte app**
  1. *Gebruiker:* maak een back-up van de echte app.
  2. De branch `programma` gaat naar `main`, pas na uitdrukkelijke goedkeuring. *Gedaan op 30 december 2026.*
  3. *Gebruiker:* controleer op Android of alle resultaten er nog zijn.
  4. *Gebruiker:* installeer op iPhone de echte app en zet daar de back-up van de testversie terug.
  5. De testversie mag weg, of blijft staan voor latere uitbreidingen.

## Fase 18: tijdens een training naar de startpagina

Eisen, scenario's en taken T56 tot T58 staan in [9-eisen-tussendoor.md](9-eisen-tussendoor.md).

## Fase 19: gegevens beschermen

Eisen, scenario's en taken T59 tot T62 staan in [10-eisen-opslag.md](10-eisen-opslag.md).

## Fase 20: gewicht voor de volgende keer kiezen

Eisen, scenario's en taken T63 tot T66 staan in [11-eisen-gewicht.md](11-eisen-gewicht.md).

## Risico's

| Risico | Wat we doen |
|---|---|
| Resultaten raken beschadigd bij de omzetting | Eerst testen met een back-up in de testversie; de oude gegevens blijven staan als de omzetting mislukt |
| De testversie stoort de echte app | Eigen database en offline kopie, met een test die beide naast elkaar draait |
| Iets werkt niet op iPhone | Fase 8 komt eerst; elke fase wordt ook op de iPhone nagekeken, want de automatische tests draaien in Chrome |
