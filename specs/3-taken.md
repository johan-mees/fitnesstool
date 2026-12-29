# Taken: fitnesstool

Status: **vastgelegd** op 29 december 2026. Gebaseerd op [1-eisen.md](1-eisen.md) en [2-ontwerp.md](2-ontwerp.md).

## Werkwijze

- We werken fase per fase. Een nieuwe fase begint pas na goedkeuring van de vorige.
- Een taak is klaar als de automatische tests slagen.
- Een fase is klaar als ook de controle op de telefoon gelukt is.
- Verandert er iets aan de bedoeling, dan passen we eerst de eisen of het ontwerp aan.
- Tot en met fase 4 zijn ingevoerde resultaten testgegevens. Vanaf fase 5 is er een volledige back-up en kan de app echt gebruikt worden.

## Fase 0: mini-testversie

Doel: de risico's op de eigen telefoon uitsluiten vóór de rest gebouwd wordt.

- [x] **T1. Installeerbare, lege app** (E19, E20, E23)
  Manifest, iconen, lettertypes en offline kopie, met de melding "Klaar voor offline gebruik".
  *Test:* de app opent in een browser zonder netwerk.
- [x] **T2. Testscherm** (E9, E16, E17)
  Knoppen voor trillen, scherm aan houden, een timer van 20 seconden, een tekst bewaren, en een testbestand delen, downloaden en weer openen. Geluid wordt in deze fase niet getest.
  *Test:* de tekst staat er nog na herladen; de timer klopt na een pauze.
- [x] **T3. Online zetten**
  *Gebruiker:* GitHub Pages één keer aanzetten (map `docs/`, tak `main`).

**Controle op de telefoon**
1. Installeer de app via de link.
2. Zet vliegtuigstand aan en open de app via het icoon.
3. Probeer elke knop. Wissel tijdens de timer van app en vergrendel het scherm één keer.
4. Bewaar het testbestand in Google Drive en open het daarna weer in de app.

Werkt iets niet, dan passen we het ontwerp aan voordat we verdergaan.

## Fase 1: basis zonder schermen

- [x] **T4. Schema** (E1)
  Alle weken en oefeningen uit het Trainingslog, met 2 sets vanaf week 1.
  *Test:* 46 sessies, 386 geplande oefeningen; vergelijking met de bron geeft geen verschillen.
- [x] **T5. Rekenregels** (E2, E10, E13, E14, E15)
  Volgende sessie, gewichtsvoorstel, records en voortgang.
  *Test:* de voorbeelden uit de eisen, plus: verschillend gewicht per set, sets overgeslagen, geen startgewicht, lichaamsgewicht, dezelfde oefening in A en B.
- [x] **T6. Opslag** (E16)
  Database voor workouts, notities, aanpassingen en instellingen.
  *Test:* bewaren, wijzigen, verwijderen en heropenen; hoogstens één workout tegelijk bezig.

**Controle:** geen; er is nog niets te zien. De testresultaten staan in het verslag van de fase.

## Fase 2: trainen

Deze schermen vervangen het testscherm van fase 0.

- [x] **T7. Scherm Vandaag** (E2, E3)
  Sessie kiezen en starten met een zelfgekozen oefening; volgorde van de vorige keer als voorstel.
- [x] **T8. Scherm Oefening** (E4, E6, E10)
  Gewicht en reps, vorige keer, voorstel en notitie. Elke set wordt meteen bewaard.
- [x] **T9. Scherm Lijst** (E3, E5, E7)
  Wisselen, onderbreken en hervatten, superset, een set corrigeren, eerder afronden.

*Test:* een volledige training A en B in willekeurige volgorde; de app halverwege sluiten en verdergaan.

**Controle op de telefoon:** doorloop thuis een training met verzonnen waarden. Sluit de app halverwege en open ze opnieuw.

## Fase 3: rusttimer

- [x] **T10. Timer** (E8, E9)
  Start na "Set klaar", ±15 s, overslaan, trillen, scherm aan.
- [x] **T11. Volgende oefening kiezen tijdens de rust** (E3, E8)
  Inclusief superset: geen rust tussen de twee oefeningen, 60 s erna.

*Test:* juiste rusttijd per oefening; tijd klopt na het wisselen van app; geen laat alarm.

**Controle op de telefoon:** drie sets met rust, waarvan één keer met een andere app open.

## Fase 4: geschiedenis

- [x] **T12. Training klaar** (E15)
  Samenvatting met verhogingen en records.
- [x] **T13. Geschiedenis** (E11)
  Lijst en detail per workout.
- [x] **T14. Corrigeren, toevoegen, verwijderen** (E12)
  Ook datum en duur zijn aan te passen.

*Test:* na een correctie veranderen voorstel en records mee; een training met een oudere datum komt op de juiste plaats.

**Controle op de telefoon:** voer je eerste echte sessie in met de juiste datum en corrigeer één waarde.

## Fase 5: back-up en instellingen

- [x] **T15. Back-up en terugzetten** (E17)
- [x] **T16. CSV-export** (E18)
- [x] **T17. Schema aanpassen** (E22)
  Startgewicht, stap en rusttijd, met terugzetten naar de oorspronkelijke waarden.

*Test:* back-up maken, alles wissen en terugzetten geeft identieke gegevens; een ongeldig bestand wijzigt niets; een schemawijziging verandert de geschiedenis niet.

**Controle op de telefoon:** bewaar een back-up in Google Drive en zet die terug. Vul startgewichten in voor Hip Abduction en training C.

## Fase 6: voortgang

- [x] **T18. Scherm Voortgang** (E13, E14)
  Gedane sessies en een grafiek per oefening.

*Test:* cijfers komen overeen met de workouts; ook leesbaar met nul of één workout.

**Controle op de telefoon:** vergelijk de cijfers met wat je hebt ingevoerd.

## Fase 7: afronden

- [x] **T19. Updates** (E16, E20)
  *Test:* een update tijdens een workout wacht; bestaande resultaten blijven behouden.
- [x] **T20. Volledige controle** (alle eisen)
  Elke eis nalopen, inclusief leesbaarheid (E23) en geen netwerkverkeer met resultaten (E21).
- [x] **T21. Korte handleiding**

**Controle in de sportzaal:** één volledige training. Opmerkingen worden nieuwe taken.
