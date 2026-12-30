# Eisen: gegevens beschermen

Status: **voorstel** van 30 december 2026, wacht op goedkeuring. Er is nog niets gebouwd.

## 1. Doel

Mijn gegevens staan alleen in de browser van mijn telefoon. Ik wil dat de kans op verlies klein is, dat ik het merk als bewaren mislukt, en dat ik op tijd aan een back-up denk.

Ruimte is geen probleem: tien jaar trainen (2080 nagebootste trainingen) neemt een paar MB in, en de browser staat veel meer toe. De app krijgt daarom geen eigen limiet.

## 2. Eisen

**E55. De app vraagt om mijn gegevens blijvend te bewaren.**
- Zodra er gegevens in de app staan, vraagt ze dat aan de browser. De browser beslist. Weigert hij, dan vraagt de app het opnieuw als ik ze later weer open.
- Bij Instellingen staat of de gegevens beschermd zijn tegen automatisch opruimen, en hoe groot ze ongeveer zijn.
- Kan de browser dit niet, of weigert hij, dan zegt de app dat gewoon, met de raad om back-ups te maken. Alles blijft verder werken.
- Beschermd betekent niet dat een back-up overbodig is: zelf wissen, verlies en een defect blijven mogelijk.

**E56. Ik merk het duidelijk als bewaren mislukt.**
- Is er geen plaats meer, dan zegt de app dat de telefoon vol is, wat er niet bewaard is en wat ik kan doen.
- Wat ik had ingevuld, blijft staan, zodat ik opnieuw kan proberen. Wat eerder bewaard was, blijft ongewijzigd.
- Bij een andere fout blijft de melding zoals ze nu is.

**E57. De app herinnert mij aan een back-up.**
- De herinnering staat als één regel op de startpagina als mijn laatste back-up ouder is dan 14 dagen en ik sindsdien getraind heb.
- Heb ik nog nooit een back-up gemaakt, dan telt de dag van mijn eerste training.
- Ze noemt het aantal trainingen dat nog niet in een back-up staat. Een tik brengt mij naar Instellingen.
- Ze verdwijnt vanzelf na een back-up. Er komt geen venster en geen melding buiten de app, en tijdens een training staat ze er niet.

## 3. Beslissingen

| Nr. | Vraag | Voorstel | Status |
|---|---|---|---|
| V31 | Krijgt de opslag een eigen limiet? | Nee, wel de grootte tonen | **Beslist** |
| V32 | Na hoeveel dagen komt de herinnering? | 14 | **Beslist** |

## 4. Scenario's

| Nr. | Gegeven | Als ik… | Dan… |
|---|---|---|---|
| R1 | Lege app | ze open | vraagt ze nog geen blijvende opslag |
| R2 | Er staan gegevens in de app | ze open | vraagt ze blijvende opslag, zonder mij te storen |
| R3 | De browser staat het toe | Instellingen open | staat er dat mijn gegevens beschermd zijn, met de grootte |
| R4 | De browser weigert of kent dit niet | Instellingen open | staat dat er ook, met de raad om back-ups te maken |
| R5 | Telefoon vol, tijdens een training | **Set klaar** kies | zegt de app dat de set niet bewaard is, en blijven gewicht en reps staan |
| R6 | Na R5 plaats vrijgemaakt | opnieuw **Set klaar** kies | is de set precies één keer bewaard |
| R7 | Telefoon vol | een sessie of oefening bewaar, of een back-up terugzet | is er niets gewijzigd en zegt de app waarom |
| R8 | Laatste back-up 15 dagen oud, daarna 5 keer getraind | de startpagina open | staat de herinnering er, met 5 trainingen |
| R9 | Laatste back-up 15 dagen oud, daarna niet getraind | de startpagina open | staat er geen herinnering |
| R10 | Laatste back-up 14 dagen oud of jonger | de startpagina open | staat er geen herinnering |
| R11 | Nooit een back-up, eerste training 15 dagen geleden | de startpagina open | staat de herinnering er |
| R12 | Herinnering zichtbaar | erop tik en een back-up bewaar | verdwijnt ze |
| R13 | Herinnering zou er staan, training bezig | de startpagina open | staat ze er niet; na de training wel |
| R14 | Geen internet, smalle telefoon | alles hierboven doe | werkt en past het |

## 5. Mockups

Alle schermen samen: [mockups.html](mockups/opslag/mockups.html). De gegevens zijn verzonnen.

![Herinnering en opslag](mockups/opslag/1-herinnering.png)
![Meldingen](mockups/opslag/2-meldingen.png)

## 6. Taken na goedkeuring

- [ ] **T59. Blijvende opslag en de grootte bij Instellingen** (E55; R1–R4)
- [ ] **T60. Duidelijke melding als de telefoon vol is** (E56; R5–R7)
- [ ] **T61. Herinnering aan de back-up** (E57; R8–R13)
- [ ] **T62. Handleiding, controle van alle schermen en update** (R14)
