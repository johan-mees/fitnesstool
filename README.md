# Fitnesstool

App om trainingen te registreren, rust te timen en voortgang te bekijken. Werkt zonder internet op Android en iPhone.

- [Eisen](specs/1-eisen.md), [ontwerp](specs/2-ontwerp.md), [taken](specs/3-taken.md) en [controle](specs/4-controle.md)
- Zelf een programma samenstellen: [eisen](specs/5-eisen-samenstellen.md) en [taken](specs/6-taken-samenstellen.md)
- Voortgang uitbreiden: [eisen](specs/7-eisen-voortgang.md)
- Uitvoering bijhouden: [eisen](specs/8-eisen-uitvoering.md)
- Tijdens een training naar de startpagina: [eisen](specs/9-eisen-tussendoor.md)
- Gegevens beschermen: [eisen](specs/10-eisen-opslag.md)
- Gewicht voor de volgende keer kiezen: [eisen](specs/11-eisen-gewicht.md)
- De handleiding staat in de app: Instellingen, Zo werkt de app
- De app staat in `docs/` en wordt gepubliceerd met GitHub Pages.

## Ontwikkelen

Na elke wijziging in `docs/`: `npm run versie`. Anders krijgen telefoons de update niet.

Testversie maken: `node tools/testversie.cjs ../fitnessapp`. Die krijgt een eigen naam, icoon en opslag, en komt in de repository `fitnessapp`.

Testen: `npm test`. Dit vereist Node 20 of nieuwer en Playwright met Chromium.
