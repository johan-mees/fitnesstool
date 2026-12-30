# Fitnesstool

App om trainingen te registreren, rust te timen en voortgang te bekijken. Werkt zonder internet op een Android-telefoon.

- [Eisen](specs/1-eisen.md), [ontwerp](specs/2-ontwerp.md), [taken](specs/3-taken.md) en [controle](specs/4-controle.md)
- De handleiding staat in de app: Instellingen, Zo werkt de app
- De app staat in `docs/` en wordt gepubliceerd met GitHub Pages.

## Ontwikkelen

Na elke wijziging in `docs/`: `npm run versie`. Anders krijgen telefoons de update niet.

Testversie maken: `node tools/testversie.cjs ../fitnessapp`. Die krijgt een eigen naam, icoon en opslag, en komt in de repository `fitnessapp`.

Testen: `npm test`. Dit vereist Node 20 of nieuwer en Playwright met Chromium.
