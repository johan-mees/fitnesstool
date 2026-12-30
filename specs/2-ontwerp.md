# Ontwerp: fitnesstool

Status: **vastgelegd** op 29 december 2026, bijgewerkt op 30 december 2026 voor [zelf samenstellen](5-eisen-samenstellen.md) (branch `programma`). Hoort bij [1-eisen.md](1-eisen.md); nummers als (E3) verwijzen daarnaar.

## 1. Overzicht

Een installeerbare web-app (PWA). GitHub Pages levert de app-bestanden; alles daarna gebeurt op de telefoon.

```mermaid
flowchart LR
  G[GitHub Pages<br>app-bestanden] -->|installatie en updates| S
  subgraph T[Telefoon]
    S[Offline kopie<br>service worker] --> A[App]
    A <--> D[(Database<br>IndexedDB)]
  end
  A -->|back-up of CSV,<br>door gebruiker| B[Google Drive<br>of bestanden]
  B -->|terugzetten| A
```

Er is geen server en geen login. Resultaten verlaten de telefoon alleen als de gebruiker zelf een back-up of CSV bewaart (E21).

## 2. Keuzes

| Onderwerp | Keuze | Reden |
|---|---|---|
| Techniek | Gewone HTML, CSS en JavaScript, zonder framework of bouwstap | Klein, en eenvoudig te onderhouden |
| Opslag | IndexedDB | Werkt offline en bewaart elke set meteen (E16) |
| Offline | Service worker die alle bestanden vooraf bewaart | Starten in vliegtuigstand (E19) |
| Lettertypes en iconen | Meegeleverd in de app | Geen internet nodig |
| Hosting | GitHub Pages, map `docs/` op `main` | Gratis; `specs/` hoort niet bij de app |
| Tests | Node voor de rekenregels, Playwright voor de schermen | Ook offline en back-up zijn automatisch te testen |

## 3. Bestanden

```
docs/                 de app
  index.html
  app.css
  manifest.webmanifest
  sw.js               offline kopie en updates
  js/model.js         oefeningen, sessies en programma: vorm en regels
  js/omzetten.js      gegevens van de eerste versie omzetten
  js/oud-schema.js    het vaste schema van de eerste versie, alleen voor het omzetten
  js/omgeving.js      wat verschilt in de testversie
  js/toestel.js       verschillen tussen Android en iPhone
  js/regels.js        voorstel, records, volgende sessie (alleen rekenen)
  js/opslag.js        database
  js/backup.js        back-up en CSV maken en controleren
  js/timer.js         rusttimer, trillen, scherm aan
  js/app.js           toestand, navigatie en acties
  js/ui.js            hulpjes voor schermen
  js/schermen/*.js    één bestand per scherm
  fonts/  icons/
tests/
specs/
```

`regels.js` kent geen schermen of opslag. Daardoor zijn de belangrijkste regels los te testen.

## 4. Gegevens

| Tabel | Inhoud |
|---|---|
| `workouts` | Eén record per workout, met alle oefeningen en sets |
| `oefeningen` | Naam, eenheid, reps per kant en notitie |
| `sessies` | Naam en een geordende lijst oefeningen, met sets, reps, startgewicht, stap, rusttijd en superset |
| `programma` | Hoogstens één programma, met weken en geplande sessies ("plekken") |
| `instellingen` | Datum van de laatste back-up en geluid aan of uit |
| `ongedaan` | De laatste 20 wijzigingen, elk met de gegevens van daarvoor |

```mermaid
erDiagram
  PROGRAMMA ||--o{ WEEK : bevat
  WEEK ||--o{ PLEK : bevat
  PLEK }o--|| SESSIE : "verwijst naar"
  SESSIE }o--o{ OEFENING : "bevat, met sets en reps"
  WORKOUT }o--o| PLEK : "vult in"
  WORKOUT }o--|| SESSIE : "is een uitvoering van"
```

Voorbeeld van een workout:

```json
{
  "id": "b0c1…",
  "sessie": "training-a", "naam": "Training A",
  "programma": "Schema van 12 weken", "week": 2, "nr": 2, "plek": "2.2",
  "start": "2026-12-29T18:02:00+01:00",
  "einde": "2026-12-29T18:54:00+01:00",
  "status": "klaar",
  "oefeningen": [
    {
      "id": "matrix-perfect-squat",
      "naam": "Matrix Perfect Squat",
      "doel": { "sets": 2, "min": 8, "max": 12, "stap": 5, "eenheid": "kg totaal" },
      "sets": [
        { "gewicht": 45, "reps": 12, "tijd": "2026-12-29T18:11:00+01:00" },
        { "gewicht": 45, "reps": 12, "tijd": "2026-12-29T18:14:00+01:00" }
      ]
    }
  ]
}
```

- Alles verwijst naar elkaar met een vaste `id`. Een naam is dus vrij te wijzigen; de schermen tonen altijd de huidige naam.
- Of een plek **gedaan** is, wordt niet bewaard maar volgt uit de workouts. Verwijder je de workout, dan staat de plek vanzelf weer open (X9). Alleen "overgeslagen" staat bij de plek zelf.
- Bij een losse sessie zijn `programma`, `week`, `nr` en `plek` leeg.
- Een verwijderde oefening of sessie met resultaten krijgt het merk `verwijderd`: weg uit de keuzelijst, maar de geschiedenis blijft kloppen.
- `status` is `bezig` of `klaar`. Er is hoogstens één workout `bezig`; die opent de app na een herstart (E16).
- De volgorde in `oefeningen` is de volgorde waarin ze gedaan zijn (E3).
- Het doel wordt meegekopieerd. Een wijziging in een sessie verandert de geschiedenis dus niet (E34).
- Records, grafieken en voorstellen worden niet opgeslagen maar telkens berekend (E12).
- De app vraagt Android om de gegevens niet automatisch op te ruimen. Android kan dat weigeren; daarom blijft de back-up nodig.

### Omzetting van de eerste versie (E25)

- De database wordt bijgewerkt in één transactie. Lukt er iets niet, dan blijven de oude gegevens ongewijzigd.
- Oude back-ups gaan door dezelfde omzetting en worden daarvoor en daarna gecontroleerd.
- Een niet gedane training C die al voorbij is, wordt "overgeslagen". Anders zou de app ze alsnog voorstellen, nu C een gewone sessie is.

## 5. Gedrag

### Gewichtsvoorstel (E32)

Het eerste wat van toepassing is:

1. De laatste workout met **dezelfde sessie** en minstens één set van deze oefening: het laagste gewicht, plus de stap als alle sets het doel van toen haalden.
2. Het startgewicht.
3. De laatste keer in een **andere sessie**, zonder verhoging.
4. Leeg.

Het vooraf ingevulde aantal reps is de bovengrens. Vanaf de tweede set neemt de app het gewicht van de vorige set over.

### Ongedaan maken (E38)

- Een wijziging en de stap om ze terug te draaien worden in dezelfde transactie bewaard. Het een kan dus niet zonder het ander.
- Een stap bevat de oude versie van elk gewijzigd record. Terugdraaien gaat altijd in omgekeerde volgorde.
- Correcties aan één workout vormen samen één stap, zolang ze open blijft.
- De eerste keer dat een workout bewaard wordt, vervallen alle stappen. Terwijl een workout loopt, weigert de database elke andere wijziging.

### Programma en weken (E28, E29, E35)

- Weken en geplande sessies hebben een eigen id. Het weeknummer volgt uit de plaats, dus latere weken schuiven vanzelf op.
- Een gekopieerde week komt achteraan en staat helemaal open. Verwijderde of lege sessies gaan niet mee.
- Verwijder je een workout, dan staat de geplande sessie weer open. Bestaat die sessie niet meer of is ze leeg, dan verdwijnt ze uit de week.

### Wisselen en toevoegen tijdens een workout (E31)

- De lopende workout bewaart `wissels` (oude id naar nieuwe id) en `extra` (id's). De sessie zelf verandert niet. Bij het afronden vervallen beide.
- Een gewisselde oefening bewaart in `voor` welke oefening ze verving. Zo blijft de volgorde de volgende keer gelijk.
- Het gewicht is dat van de laatste keer, zonder verhoging, ook als dat in dezelfde sessie was.
- Een nieuwe oefening wordt samen met de workout bewaard, in dezelfde transactie.

### Einde van het programma (E33)

- Of een programma afgelopen is, volgt uit de plekken en de workouts. Het wordt niet apart bewaard.
- Een nieuwe ronde geeft elke week en plek een nieuwe id. Oude workouts tellen dus niet meer mee in de teller, maar wel voor de gewichten.
- `later` in `instellingen` onthoudt voor welke ronde je **Later kiezen** koos. Verandert de ronde, dan stelt de app de vraag opnieuw.

### Superset (E3)

Twee opeenvolgende oefeningen kunnen gekoppeld zijn. Na de eerste opent meteen de tweede, zonder rust. De rusttijd van de tweede start daarna, en dan ga je verder met de volgende set van de eerste.

### Rusttimer (E8, E9)

- De timer staat bovenaan, ook als je scrolt. Na de laatste set van een oefening staat hij groot boven de lijst, zodat je de volgende oefening kiest. Tussen twee sets staat hij compact boven de volgende set.
- Na de allerlaatste set van de training start er geen rust.

- De app bewaart het **eindtijdstip**, niet een aftellende teller. Zo klopt de tijd na het wisselen van app.
- Trillen en scherm aan houden worden mogelijk na een tik op "Set klaar", omdat browsers dat vereisen. De app maakt geen geluid.
- Is de rust al voorbij als je terugkomt, dan staat er "Rust voorbij" zonder laat alarm.

### Corrigeren en toevoegen (E12)

- Elke wijziging wordt meteen bewaard; er is geen aparte knop "Wijzigingen bewaren" zoals in de mockup.
- Een set zonder reps telt als niet gedaan. Een training houdt minstens één set; anders moet je ze verwijderen.
- Een toegevoegde training wordt pas bewaard zodra de eerste set is ingevuld.

### Back-up (E17, E18)

- Een back-up is één bestand met alle tabellen en een versienummer. De app opent het deelscherm van Android, zodat je Google Drive kunt kiezen. Lukt delen niet, dan wordt het bestand gedownload.
- Bij terugzetten controleert de app eerst het hele bestand. Pas na bevestiging worden de gegevens in één keer vervangen.
- CSV gebruikt puntkomma's en decimale komma's, zodat een Nederlandstalige Excel het juist opent.

### Updates (E20)

Een nieuwe versie wordt op de achtergrond opgehaald. Ze wordt pas actief als er geen workout bezig is.

## 6. Schermen

De resultaten in de mockups zijn verzonnen.

| Schermen | Eisen |
|---|---|
| 1 Vandaag, 2 Oefening | E2, E3, E4, E6, E10 |
| 3 Rust, 4 Lijst | E3, E5, E7, E8, E9 |
| 5 Training klaar, 6 Geschiedenis | E11, E12, E15, E17 |
| 7 Corrigeren, 8 Voortgang | E12, E13, E14 |
| 9 Instellingen, 10 Oefening aanpassen | E17, E18, E19, E22 |

![Vandaag en Oefening](mockups/1-vandaag-oefening.png)
![Rust en Lijst](mockups/2-rust-lijst.png)
![Training klaar en Geschiedenis](mockups/3-klaar-geschiedenis.png)
![Corrigeren en Voortgang](mockups/4-corrigeren-voortgang.png)
![Instellingen en Oefening aanpassen](mockups/5-instellingen-aanpassen.png)

## 7. Risico's

| Risico | Aanpak |
|---|---|
| Geen alarm bij een vergrendeld scherm | Scherm blijft aan tijdens de workout; de tijd klopt altijd bij terugkeer |
| Gegevens kwijt door verlies van de telefoon of het wissen van Chrome-gegevens | Back-up aanbieden na elke workout |
| Offline, trillen of delen werkt anders op de eigen telefoon | Eerst een kleine testversie op de telefoon, vóór de rest gebouwd wordt |
| Andere sites onder hetzelfde GitHub-adres delen dezelfde browseropslag | Eigen namen voor database en offline kopie |

## Startpagina en scheiding (fase 14)

- `start` is het begin van de navigatie (`OUDER` in `app.js`), of `lijst` zolang er een workout bezig is. Er is geen menu onderaan meer; elk scherm heeft **Terug**.
- De schermen in `AANPASSEN` krijgen een blauwe kop. Trainen starten, overslaan en weer openen bestaan daar niet.
- Hervatten zet dezelfde workout terug op `bezig`. Wissels en toegevoegde oefeningen worden afgeleid uit wat bewaard is (`hervatWorkout` in `model.js`), dus de vorm van de gegevens verandert niet.
- Een update wordt alleen op de startpagina geactiveerd.

## Voortgang (fase 15)

- `schat`, `oefeningStand` en `records` in `regels.js` rekenen; `voortgang.js` toont het overzicht (`voortgang`) en één oefening (`oefvoortgang`).
- Schattingen worden pas bij het tonen afgerond, zodat één rep meer ook bij lichte gewichten telt.
- `detailVan` onthoudt of een training vanuit Geschiedenis of vanuit de kalender geopend is, zodat Terug klopt.
- De as van de grafiek toont datums in plaats van weken, want losse sessies hebben geen week.

## Uitvoering (fase 16)

- Een oefening in een workout kan `uitvoering` hebben: `goed`, `twijfel` of `niet`. Zonder dat veld is er niets ingevuld. De database blijft versie 3.
- De instelling `uitvoering` bepaalt of het zichtbaar is en meetelt. `voorstel(..., opVorm)` geeft `remt` als een oordeel de verhoging tegenhoudt.
- De back-up blijft versie 2, met `instellingen.uitvoering` erbij. Ontbreekt dat, dan blijft de instelling van de telefoon staan.

## Tijdens een training naar de startpagina (fase 18)

- De startpagina is altijd het begin van de geschiedenis van de browser. De lijst met oefeningen ligt er één stap onder. De app opent wel nog in de lopende workout.
- `laatVervallen()` wist een workout zonder sets, wissels of extra oefeningen zodra de startpagina getoond wordt.
- `app.workouts` bevat ook de lopende workout, zodat een back-up haar meeneemt. Alle berekeningen gebruiken alleen workouts met status `klaar`.
- De database en de back-up veranderen niet.

## Gegevens beschermen (fase 19)

- `vraagBlijvend()` vraagt `navigator.storage.persist()` zodra de app gegevens bevat, en opnieuw als de app weer in beeld komt en het nog niet toegestaan is.
- De grootte is die van de back-up van dit moment. Het cijfer van de browser telt ook de testversie mee, want die staat op hetzelfde adres.
- `meldFout()` herkent `QuotaExceededError`. Een actie kan zelf zeggen wat er niet bewaard is.
- `zonderBackup()` in `regels.js` bepaalt de herinnering. De database en de back-up veranderen niet.
