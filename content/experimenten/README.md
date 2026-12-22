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
| `uitvoer` | Lijst van `{bestand, naam, vorm, volledig, noot, alt}`; vorm `tekst`, `html` of `beeld`. Niet volledig = zeg wat ontbreekt. |
| `verder`, `noten` | Links en latere noten; liggen niet vast |

HTML draait op de site in een afgeschermd kader zonder netwerkverkeer, en is te downloaden als platte tekst.

## Grenzen

Geen persoonsgegevens, geen beelden van echte personen, geen werk van anderen zonder toestemming. Alles hier is publiek.
