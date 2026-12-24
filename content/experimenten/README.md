# Experimentenarchief (bouwplan B50)

Wat modellen konden, per model en per datum. Pagina's: `/lab`, `/lab/<map>`, `/lab/model/<id>`,
`/lab/soort/<soort>` en `/lab/proef/<id>`. Lib: `site/src/lib/experimenten.ts` (daar staat ook de naam
van het archief, `ARCHIEF_NAAM`).

## Twee soorten

- **los**: één keer geprobeerd. Toont wat mogelijk was, bewijst geen vooruitgang.
- **ijkproef**: een vaste opdracht uit `ijkproeven.yaml`, letterlijk herhaald bij elk nieuw frontiermodel.

## Een experiment toevoegen

1. Maak een map `<JJJJ-MM-DD>-<slug>/` (de datum van het experiment, niet van vandaag).
2. Zet erin: `experiment.yaml`, `opdracht.txt` (letterlijk), `invoer.md` als er invoer was, en de uitvoerbestanden zoals
   ze uit het model kwamen. Verbeter niets, ook geen tikfouten.
3. Staat het model nog niet in `modellen.yaml`, voeg het toe.
4. Kijk na met `AO_CONCEPTEN=1 npm run build` (in `site/`).
5. Leg vast: `python3 pipeline/experimenten.py vastleggen <map>`, en commit meteen. Daarna komt het online en stopt de
   bouw bij elke wijziging, behalve aan `verder` (links) en `noten` (`{datum, tekst}`, voor wat je later ontdekt).

## Velden van experiment.yaml

| Veld | Wat |
| --- | --- |
| `titel`, `kort` | Wat er gebeurde. Geen oordeel over hoe slim het model is. |
| `soort` | `tekst`, `code`, `beeld` of `agent` |
| `type`, `proef` | `los`, of `ijkproef` met de id van de proef |
| `datum`, `datum_zeker` | `datum_zeker: false` toont "rond <datum>" |
| `modellen` | Lijst van sleutels uit `modellen.yaml` |
| `tool`, `toegang`, `wie` | Waarin, gratis of betaald, en wie het uitvoerde |
| `opdracht`, `opdracht_noot` | `exact`, `gereconstrueerd` of `niet-bewaard` |
| `invoer`, `invoer_noot` | `letterlijk`, `samengevat` of `geen` |
| `pogingen`, `tijd` | Hoeveel, en of dit de eerste of de beste is. Weet je het niet: "niet genoteerd". |
| `nabewerking` | Wat een mens daarna aanpaste |
| `werkte`, `werkte_niet` | Altijd allebei |
| `uitvoer` | Lijst van `{bestand, naam, vorm, volledig, noot, alt, schermvullend}`; vorm `tekst`, `html` of `beeld`. Niet volledig = zeg wat ontbreekt. `schermvullend: true` is voor een spel: het kader mag dan de muis vastzetten en krijgt een knop voor het volledige scherm (op een telefoon opent het meteen zo). |
| `verder`, `noten` | Links en latere noten; liggen niet vast |

HTML draait op de site in een afgeschermd kader zonder netwerkverkeer, en is te downloaden als platte tekst.
In dat kader kan een tool niets bewaren. Is dat nodig (een spel van een uur), geef de uitvoer dan een veld `eigen_pagina`
(`href, knop, beeld, alt, uitleg, privacy`): bovenaan de pagina komt een knop naar een eigen pagina in `site/public/`, en
het kader verdwijnt. Voorbeelden: `2026-12-23-takeoff`, gebouwd met `site/scripts/takeoff.mjs`,
en `2026-12-23-verdronken-land`, met `site/scripts/verdronken-land.mjs`.

## Grenzen

Geen persoonsgegevens, geen beelden van echte personen, geen werk van anderen zonder toestemming. Alles hier is publiek.

## IJkproeven vaststellen en uitvoeren

1. Duncan stelt de set vast. Zet dan bij elke proef `vastgesteld: <datum>`, en bij een gesloten proef ook `sha256` met de
   vingerafdruk die de pagina toont bij `AO_CONCEPTEN=1`. Daarna stopt de bouw bij elke wijziging aan het materiaal.
2. Voer elke proef uit in een nieuw gesprek, zonder geheugen of eigen instructies, met alleen de opdracht en de bijlagen.
   Noteer model, versie, tool, instellingen en het aantal pogingen. De eerste poging telt.
   Sinds 23/12/2026 doet `pipeline/ijkproeven.py` dit via de API, zonder systeemprompt en zonder hulpmiddelen; dat staat bij
   de uitvoer. Alleen de strip (een beeld) gaat met de hand.
3. Wie de proef maakte of de sleutel kent, voert ze niet zelf uit. Dat geldt ook voor het gesprek waarin ze ontworpen is.
4. Een gesloten proef krijgt `opdracht: gesloten`. Toon geen stuk uitvoer dat de opdracht of het antwoord verklapt.
