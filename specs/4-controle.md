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
