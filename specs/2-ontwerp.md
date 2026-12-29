# Ontwerp: fitnesstool

Status: **vastgelegd** op 29 december 2026. Hoort bij [1-eisen.md](1-eisen.md); nummers als (E3) verwijzen daarnaar.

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
  js/schema.js        het schema van 12 weken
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
| `notities` | Notitie per oefening |
| `aanpassingen` | Eigen startgewicht, stap of rusttijd per training en oefening |
| `instellingen` | Datum van de laatste back-up en versie van de gegevens |

Voorbeeld van een workout:

```json
{
  "id": "b0c1…",
  "week": 2, "sessie": 2, "training": "A",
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

- `status` is `bezig` of `klaar`. Er is hoogstens één workout `bezig`; die opent de app na een herstart (E16).
- De volgorde in `oefeningen` is de volgorde waarin ze gedaan zijn (E3).
- Het doel wordt meegekopieerd. Een schemawijziging verandert de geschiedenis dus niet (E22).
- Records, grafieken en voorstellen worden niet opgeslagen maar telkens berekend (E12).
- De app vraagt Android om de gegevens niet automatisch op te ruimen. Android kan dat weigeren; daarom blijft de back-up nodig.

## 5. Gedrag

### Gewichtsvoorstel (E10)

1. Zoek de laatste workout met status `klaar`, van vóór deze workout, met dezelfde training en minstens één set van deze oefening.
2. Niets gevonden: neem het startgewicht, of laat het gewicht leeg.
3. Neem het laagste gewicht van die sets.
4. Zijn alle geplande sets gedaan en haalde elke set de bovengrens, tel dan de huidige stap erbij op.

Het vooraf ingevulde aantal reps is de bovengrens. Vanaf de tweede set neemt de app het gewicht van de vorige set over.

### Superset (E3)

In training B vormen Dumbbell Curl en Cable Triceps Pushdown een superset. Na de curl opent meteen de pushdown, zonder rust. De rusttimer van 60 s start na de pushdown. Het schema noemt hiervoor geen rusttijd; 60 s komt uit het bestaande Trainingslog.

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
