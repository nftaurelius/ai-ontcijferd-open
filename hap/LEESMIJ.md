# Hap

Een browserspel van AI Ontcijferd. Je bent een klein, hongerig beestje in een Vlaams dorp en eet alles wat kleiner is dan jij.

**Stand:** versie 1.2. Versie, datum en het adres voor samen spelen staan in `site/src/tools/hap/config.json`; de landingspagina is `site/src/pages/hap.astro`. Bij elke wijziging: `meta.versie` en `meta.configBijgewerktOp` ophogen en opnieuw bouwen. Anders dan de andere tools bouwt de site Hap niet zelf: het resultaat van `node bouw.mjs` gaat mee in git.

## Bouwen

    npm install
    npm run bouw      # maakt site/public/hap/app/index.html, één zelfstandig bestand

Pas nooit `site/public/hap/app/index.html` met de hand aan: dat bestand wordt telkens opnieuw gemaakt.

## Bestanden

| Bestand | Wat |
| --- | --- |
| `src/soorten.js` | Alles wat je kunt eten: grootte en vanaf welke maat |
| `src/dorp.js` | Waar alles staat |
| `src/spel.js` | De spelregels, zonder beeld of geluid; het groeiritme staat in `NODIG` en `SCHEMA` |
| `src/vormen.js` | Alle 3D-modellen met hun varianten |
| `src/bouwstenen.js`, `src/gebouwen.js` | Palet en basisvormen; huizen, kerk, frituur, kramen, pomp, draaiorgel |
| `src/lijf.js`, `src/bouwdoos.js` | Het lichaam van het beest (Kaft, een levend boek) en zijn vilten materiaal |
| `src/beest.js` | Hoe het beest beweegt en kijkt; de gemoedstoestanden staan in `GEMOED` |
| `src/stoffen.js` | Baksteen, pannen, kasseien en water als shader, en de lens die van het dorp een miniatuur maakt |
| `src/weergave.js` | Scène, licht, camera, kruimels, automatische kwaliteit |
| `src/muziek.js` | Het draaiorgeldeuntje: partituur en lagen die meegroeien met het beest |
| `src/geluid.js` | Alle andere klanken met Web Audio |
| `src/main.js` | Besturing, schermen, opslag |
| `src/rivalen.js` | De drie computerbeesten: Slokop (gulzig), Bibber (laf) en Loer (sluw) |
| `src/ronde.js` | Welke ronde het is (markt, kermis, koers, regen, nacht, winter, stoet), het parcours van koers en stoet, en de ijsbaan |
| `src/levels.js` | De tocht: vierentwintig levels, hun doelen, sterren en wat er open is |
| `src/teksten.js` | Wat het beest leest: zestien soorten van elk een zestigtal zinnen, de geheimen, en welk ding welke tekst bevat |
| `src/taal.js` | Het kleine taalmodel, het dieet en de titel |
| `src/podium.js` | De apotheose: podium, publiek en het praten |
| `src/tooi.js` | Je bent wat je eet: kleur en hoofddeksel volgens het dieet |
| `src/kaart.js` | "Bewaar als beeld" |
| `src/proef.js` | Het testpaneel (`/hap/app/#test`, moet "39 van 39" tonen) |
| `src/anderen.js` | Hun lijven, en kleur en hoed van medespelers |
| `src/samen.js` | Samen spelen: wat toestellen elkaar vertellen |
| `src/adres.js` | Het adres van de server; leeg = geen knop en geen netwerkverkeer |
| `server/kamer.js` | De server: een doorgeefluik per link |
| `src/speler.js` | De geautomatiseerde speler |

## Het taalmodel

Alles wat eetbaar is, bevat tekst van een soort. Het model in `src/taal.js` telt welk woord op de vorige drie woorden volgde, met terugval op twee en soms één woord, gewogen naar wat er gegeten is. Meer is het niet: een heel klein taalmodel dat woorden telt, geen chatbot.

Eerlijk over de werkwijze: per ronde maakt het model een paar honderd zinnen en kiest een vaste regel er drie uit. Die regel laat zinnen vallen die letterlijk in de teksten staan, die blijven hangen of waarvan de bouw duidelijk breekt, en verkiest zinnen die soorten mengen. Aan de zinnen zelf verandert niets. Wie een geheim dagboek of briefje at, krijgt dat bijna letterlijk terug: zo werkt onthouden bij een model.

Hoeveel tekst er per hap in een soort zit (`MAAT`), is zo gekozen dat alle zestien beesten haalbaar zijn. Verandert het dorp of komt er iets eetbaars bij, draai dan `node test/beesten.mjs 14 --pas`.

## Krachthapjes en verzoeken

Om de elf tot zestien tellen valt er een krachthapje bij een speler in de buurt: koffie (anderhalve keer zo snel), een magneet (eten komt van verder naar je toe) of een gistbol (even een maat groter). De duur staat als `kracht` in `src/soorten.js`, wat het doet in `_kracht` in `src/spel.js`. Ook de computerbeesten gaan erop af.

Wie alleen speelt, krijgt vanaf de tweede ronde een verzoek: "Het dorp wil een Burgemeester horen." Lukt het, dan is er applaus en een ster in de verzameling; punten of straf zijn er niet. Het dorp vraagt alleen wat er in die ronde genoeg te eten is (`haalbaar` in `src/taal.js`).

## Levels

Wie voor het eerst komt, begint met level 1 van "De tocht door het dorp": vierentwintig levels in vier streken, op een kaart als een ganzenbord. Elk level is één object in `LEVELS` in `src/levels.js`: de soort ronde, de duur, de maat waarmee je begint, welke computerbeesten meedoen, het doel en de grenzen voor twee en drie sterren. Een level stopt zodra het doel gehaald is. `voortgang` en `sterren` zeggen hoe ver je staat; `doelwit` zoekt waar de gele pijl naar wijst. Zoekt een level iets kleins of middelgroots, dan zorgt `_vulAan` in `src/spel.js` dat er altijd iets van in de buurt ligt.

Een level gaat open als je het vorige haalt, of na twee mislukte pogingen: niemand blijft vastzitten. Er zijn geen levens, wachttijden of straffen. Na een level zegt het beest één zin in plaats van drie. "Vrij spelen" op de kaart geeft de gewone rondes van twee minuten; samen spelen kent geen levels. Wijzig je een level, meet dan opnieuw met `test/moeilijkheid.mjs`.

## Samen spelen

Twee tot zes spelers openen dezelfde link (`#samen=<code>`) en komen in hetzelfde dorp. Elk toestel rekent zijn eigen beest uit en meldt twaalf keer per seconde waar het is en wat het at. Eén toestel, de baas, beslist over de bewoners, de computerbeesten, de klok en wie wie opeet. Valt dat toestel weg, dan neemt het volgende over; het beest van wie wegvalt, wordt een computerbeest tot die speler terugkomt.

De server (`server/kamer.js`, een Cloudflare Worker met een Durable Object) geeft alleen berichten door. Hij bewaart geen spelgegevens of adressen; enkel een plaatsnummer per willekeurige toestelcode, hoogstens twee uur. Spelers typen niets in: ze krijgen een verzonnen naam.

Lokaal proberen:

    npm i --no-save miniflare@4
    HAP_SERVER=ws://localhost:8787 node bouw.mjs beelden/proef.html
    node server/lokaal.mjs               # spel op http://localhost:8080
    node test/samen.mjs basis            # ook: eten, wissel
    ECHT=1 node test/samen.mjs basis     # hetzelfde tegen het echte doorgeefluik, met het gebouwde spel

Online zetten: `npx wrangler deploy` in `server/`, het adres (`wss://...`) invullen in `site/src/tools/hap/config.json` onder `samenSpelen` en opnieuw bouwen. De bouw voegt dan alleen dat ene adres toe aan de Content Security Policy.

## Testen

    npm run rondes                       # 50 rondes per soort speler en scherm, in Node
    node test/spelen.mjs [laptop|telefoon|opslag]   # echte toetsen, muis en vinger in Chromium
    node test/levels.mjs [laptop|telefoon]  # de tocht: halen, mislukken, overslaan, kaart, onthouden
    node test/moeilijkheid.mjs 0 4 5     # hoe moeilijk is elk level? (deel 0 van 4, vijf keer per speler)
    node test/paneel.mjs                 # het testpaneel in Chromium, en wissen
    node test/taal.mjs 200 1             # 200 uitspraken om te lezen, en controle van de teksten
    node test/beesten.mjs 14             # welke beesten komen er uit echte rondes?
    node test/slot.mjs [laptop|telefoon] # praten, uitslag, kaart en verzameling in beeld
    node test/prooi.mjs [laptop|telefoon]  # zie je wie je kunt opeten, en wie jou?
    node test/rondesoorten.mjs           # een beeld van elke soort ronde
    npm run beelden -- telefoon gewoon   # schermafbeeldingen tijdens een ronde
    node test/tempo.mjs                  # rekentijd per beeld
    node test/laden.mjs                  # waar de laadtijd heen gaat
    node test/kwaliteit.mjs              # kiest het spel de juiste kwaliteit?
    node test/geluid.mjs                 # meet alle klanken en muzieklagen, schrijft muziek.wav
    node test/plein.mjs                  # het plein vanuit vaste standpunten
    node test/reeks.mjs 4                # negen beelden van een groeisprong

Alle beelden komen in `beelden/` (niet in git). Zet `SCHERP=2` ervoor voor dubbele resolutie. In `schetsen/` staan de drie ontwerpen voor het beest (`bekijk.mjs`), zijn gemoedstoestanden (`gemoed.mjs`) en de losse modellen (`modellen.mjs`).

De browsertests gebruiken Playwright. Open het spel met `#speler=vlot`, `#speler=gewoon` of `#speler=beginner` om de geautomatiseerde speler te zien spelen.

## Licentie

Code: MIT. Teksten: CC BY 4.0. [three.js](https://threejs.org) valt onder de MIT-licentie; de volledige licentietekst staat in het gebouwde bestand.
