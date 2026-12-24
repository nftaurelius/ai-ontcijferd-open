# De gratis tools

Elke tool staat in een eigen map en wordt bij het bouwen één zelfstandig HTML-bestand op `/<slug>/app/`, met een strenge
Content Security Policy: geen netwerkverkeer, geen opslag. `site/src/lib/toolbouw.ts` zet de delen in elkaar.

| Bestand | Wat het is |
|---|---|
| `<slug>/tool.html` | De tekst en de secties. Bovenaan een commentaar met `titel` en `beschrijving`. |
| `<slug>/tool.js` | De redactionele keuzes, de rekenregels, de pagina en de tests. |
| `<slug>/logica.js` | Alleen bij de Afsprakenkaart: de afspraken en de kaart, zonder pagina. De ingevulde voorbeelden op de site gebruiken dezelfde code. |
| `<slug>/tool.css` | Alleen wat deze tool anders of extra heeft. |
| `<slug>/config.json` | Alles wat verandert: versie, datum, feiten, prijzen, met bron. |
| `deel/basis.css` | Huisstijl, kop en knoppen, voor elke tool. |
| `deel/kit.css`, `deel/kit.js`, `deel/logica.js`, `deel/staart.html` | Keuzes en velden, kopiëren, afdrukken, bronnen, testpaneel, hoogte van het kader, deellinks. |
| `deel/scan.css` | De Organisatiescan en de Afhankelijkheidsscan. |

"Wat doet AI met mijn job?" haalt zijn gegevens uit `content/mijn-job/` (`site/src/lib/mijnjob.ts`) en heeft daarom geen `config.json`.

**Hap** is een spel met een eigen bouwscript: de bron staat in `hap/` (lees `LEESMIJ.md` daar), hier staat alleen `hap/config.json`.
Het gebouwde bestand staat in `site/public/hap/app/`. Van de tools bewaart alleen Hap iets in de browser: score, verzameling en instellingen. (De spellen Takeoff, Verdronken Land, Stormvogel en Strijd om Olympus in het lab doen dat ook, zie `content/experimenten/README.md`.)

## Regels voor config.json

- Elk gegeven heeft een bron, `laatstGecontroleerd` en `status`: `gecontroleerd` (op die datum nagekeken) of `TE CONTROLEREN`
  (alleen secundaire bronnen gezien, of niet nagekeken). `gecontroleerdDoor` zegt door wie: `model` las de bron zelf,
  `eindredacteur` bevestigde ze. `meerBronnen` is optioneel: een lijst van `naam` en `url`.
- De redactionele keuzes in de code hebben hun stand onder `regels`. Verandert er een, zet `regels.status` dan terug op
  `TE CONTROLEREN` tot de eindredacteur ze naleest.
- Bij elke wijziging: `meta.versie` en `meta.configBijgewerktOp` ophogen.

## Nakijken

Testpaneel: `/<slug>/app/#test` of Ctrl+Shift+T. Verwacht: Plakcheck 38, Afsprakenkaart 42, Organisatiescan 17,
Afhankelijkheidsscan 21, Hap 21, Wat doet AI met mijn job? 85 (één meer per nieuwe job).

## Een nieuwe tool

Een map hier, een item in `TOOLS` (`site/src/lib/tools.ts`) en in `DELEN` (`toolbouw.ts`), en een landingspagina op basis van
`layouts/ToolPagina.astro`.
