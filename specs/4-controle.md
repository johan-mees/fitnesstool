# Controle van de eisen

Uitgevoerd op 29 december 2026, na fase 6. Elke eis heeft minstens één automatische test; de naam van de test begint met het nummer van de eis. Alles draait met `npm test`.

| Eis | Testbestanden | Nog te controleren op de telefoon |
|---|---|---|
| E1, E22 Schema en aanpassen | `schema`, `instellingen` | |
| E2–E7 Trainen | `trainen`, `trainen2`, `regels` | Een volledige training in de sportzaal |
| E8, E9 Rusttimer | `rust`, `schema` | Trillen en het scherm aan tijdens een volledige training |
| E10 Gewichtsvoorstel | `regels`, `trainen2`, `geschiedenis` | |
| E11, E12 Geschiedenis | `geschiedenis`, `regels`, `opslag`, `voortgang` | |
| E13, E14 Voortgang | `voortgang`, `regels` | |
| E15 Samenvatting | `geschiedenis`, `regels` | |
| E16 Opslag | `opslag`, `trainen`, `eisen` | |
| E17, E18 Back-up en CSV | `backup`, `instellingen` | Delen naar Google Drive en terugzetten; CSV openen in Excel |
| E19, E20 Offline en updates | `offline`, `eisen` | |
| E21 Privacy | `offline`, `eisen` | |
| E23 Leesbaarheid | `eisen`, `offline`, `geschiedenis`, `instellingen`, `voortgang` | Leesbaar op armlengte in de sportzaal |

## Updates

Naast de tests is elke gepubliceerde versie van fase 2 tot en met 6 met een lopende training bijgewerkt naar de versie van fase 7. De update wachtte telkens tot de training klaar was en de sets bleven behouden.

*Beperking (E20):* sluit Android de app helemaal af terwijl er een update klaarstaat, dan opent de app met de nieuwe versie, ook als er een training bezig is. Je gaat verder waar je was en er gaat niets verloren.

## Zelf samenstellen (E24–E39)

Uitgevoerd op 30 december 2026, na fase 12, in de testversie. Alle 83 scenario's uit [5-eisen-samenstellen.md](5-eisen-samenstellen.md) hebben een automatische test; `dekking.test.js` bewaakt dat. De scenario's voor samenstellen, programma en einde draaien helemaal zonder internet (G6).

| Eis | Scenario's | Testbestanden | Nog te controleren op de telefoon |
|---|---|---|---|
| E24, E26, E27, E30 Oefeningen en sessies | A1–A5, A8–A11, B7, C10, D3–D5, D8, D9 | `samenstellen`, `samenstellen2`, `model` | |
| E25 Omzetten | G1–G3 | `omzetten`, `bijwerken`, `backup` | Een echte back-up terugzetten in de testversie |
| E28, E29 Programma volgen | A6, A7, B1–B6, D1, D2, D6, D7 | `programma`, `model` | |
| E31 Wisselen en toevoegen | B8, B9, B10 | `einde`, `programma2` | Een sessie met één gewisselde oefening |
| E32 Gewicht | C1–C11, D10 | `gewicht`, `regels` | |
| E33 Einde van het programma | F1–F8 | `einde` | |
| E34, E35, E38 Wijzigen, verwijderen, ongedaan maken | X1–X15, O1–O9 | `samenstellen`, `samenstellen2`, `programma`, `programma2` | |
| E36 iPhone | G5, G7, G8 | `iphone` | **Alles**: de tests bootsen een iPhone na in Chrome |
| E37 Back-up | G4, G5 | `backup`, `iphone`, `programma2` | Delen naar iCloud Drive |
| E39 Leegmaken | O10 | `einde` | |

Extra controles, eenmalig uitgevoerd:

- Vijf oudere versies, van het vaste schema tot fase 12, zijn met een lopende workout bijgewerkt. Alle gegevens bleven gelijk.
- 233 willekeurige wijzigingen aan een programma zijn teruggedraaid tot exact het begin.
- Een script tikte duizenden keren willekeurig op knoppen, met rare invoer, herladen en de terugknop. Dat vond twee fouten, die nu een eigen test hebben: teruggaan terwijl er een venster openstaat, en een terugknop die niets leek te doen na het starten van een workout via Schema.

## Trainen en aanpassen gescheiden (E40–E43)

Uitgevoerd op 30 december 2026, na fase 14, in de testversie. Scenario's S1–S15 staan in `start.test.cjs`, S3 ook in `einde` en S4 ook in `programma`. `dekking.test.js` bewaakt nu alle 98 scenario's.

- Zes oudere versies, van het vaste schema tot fase 13, zijn met een lopende workout bijgewerkt zonder verlies.
- Willekeurig tikken, ook met Training hervatten, gaf geen fouten in de app.
- Op de telefoon nog te controleren: of de startpagina in de sportzaal vlot genoeg werkt.

## Voortgang uitgebreid (E44–E47)

Uitgevoerd op 30 december 2026, na fase 15, in de testversie. Scenario's P1–P16 staan in `voortgang2.test.cjs` en `regels.test.js`; `dekking.test.js` bewaakt ze.

- De gegevens zijn niet gewijzigd: alles wordt berekend uit de bewaarde sets.
- Op de telefoon nog te controleren: of de kalender en de groepen kloppen met echte trainingen, en of alles goed werkt op een iPhone.

## Uitvoering bijhouden (E48–E51)

Uitgevoerd op 30 december 2026, na fase 16, in de testversie. Scenario's U1–U16 staan in `uitvoering.test.cjs`, `gewicht.test.js` en `backup.test.js`; `dekking.test.js` bewaakt ze.

- Op de telefoon nog te controleren: of de vraag na een oefening vlot werkt tijdens een echte training, en of alles goed werkt op een iPhone.

## Tijdens een training naar de startpagina (E52–E54)

Uitgevoerd op 30 december 2026, na fase 18, in de testversie. Scenario's H1–H15 staan in `tussendoor.test.cjs`; `dekking.test.js` bewaakt ze.

- Op de telefoon nog te controleren: of heen en weer gaan vlot werkt tijdens een echte training, en het signaal na de rust op een iPhone.

## Gegevens beschermen (E55–E57)

Uitgevoerd op 30 december 2026, na fase 19, in de testversie. Scenario's R1–R14 staan in `opslag2.test.cjs`; `dekking.test.js` bewaakt ze.

- De tests bootsen een volle telefoon na met de fout `QuotaExceededError`. In een losse proef met een kunstmatig lage limiet gaf Chrome dezelfde fout.
- Op de telefoon nog te controleren: of Android en iPhone de blijvende opslag toestaan. Dat staat bij Instellingen, onder Opslag.

## Gewicht voor de volgende keer kiezen (E58, E59)

Uitgevoerd op 2 januari 2027, na fase 20, in de testversie. Scenario's K1–K15 staan in `volgende.test.cjs`, `gewicht.test.js` en `backup.test.js`; `dekking.test.js` bewaakt ze.

- De eerste echte training, op Android en iPhone, is op 2 januari 2027 gelukt.
- Drie oudere tests zijn aangepast: twee rekenden op een datum in hetzelfde jaar, één keek te vroeg naar het scherm. De app was juist.
- De gebruiker keurde de testversie goed op 2 januari 2027. Daarna is ze overgezet naar de echte app.
- Op de telefoon nog te controleren: of de vraag vlot werkt tijdens een echte training, op Android en iPhone.
