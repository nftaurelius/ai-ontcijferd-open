# Strijd om Olympus

Een browserspel in het lab van AI Ontcijferd. Je speelt een van zestien Griekse goden, bouwt een beschaving op en vecht om de
troon van Olympus. Pagina: `/lab/2026-12-24-olympus`, het spel zelf: `/olympus/app/`.

## Bouwen

    npm install
    npm run bouw      # maakt site/public/olympus/app/index.html, één zelfstandig bestand

Pas `site/public/olympus/app/index.html` nooit met de hand aan. De versie in `content/experimenten/2026-12-24-olympus/` ligt vast
en verandert niet mee: vernieuw je het spel, zet er daar een regel bij onder `noten`.

## Bestanden

| Bestand | Wat |
| --- | --- |
| `js/data.js` | Goden, wonderen, gebouwen, legers, gunsten, gebeden en de raad |
| `js/sim.js` | De spelregels en de tegenstanders, zonder beeld of geluid; draait ook in Node |
| `js/guide.js` | De drie lessen, de raadgever (`counsel`), de weg naar de troon en de uitleg na verlies |
| `js/models.js`, `js/render.js` | 3D-modellen, terrein, zee, licht en camera |
| `js/art.js`, `js/icons.js` | Portretten in vaasstijl; iconen van game-icons.net |
| `js/audio.js` | Alle klanken met Web Audio |
| `js/ui.js`, `js/main.js` | Schermen, besturing, spelverloop en bewaren |

De moeilijkheid zit in `sim.js` in de rijtjes met `[S.diff]`: Sterveling, Held, Titaan.

## Licenties

Code MIT, teksten CC BY 4.0. Iconen van game-icons.net (Lorc, Delapouite en anderen), CC BY 3.0. Lettertypes Alegreya Sans en GFS
Neohellenic, SIL Open Font License 1.1. three.js, MIT.
