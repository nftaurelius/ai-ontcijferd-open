# De onderzoekslat van AI Ontcijferd

Geldt voor alles wat AI Ontcijferd zelf meet (bouwplan B45): de AI-barometer (B30), de bevragingen (B11), het
voorspellingsregister (B44) en later de modeltest (B46), Staat van AI in Vlaanderen (B47), het taakpanel (B48) en de
proef in een doos (B49). Bovenop de bijsluiter en het redactiestatuut (`prompts/statuut.md`).

Bron: de tweede laag van de visie ("zelf meten en afrekenen", 15 december 2026). Publiek op `/onderzoek`.

## De zeven regels

1. **Vooraf vastleggen.** Vraag, methode en beoordelingscriteria staan online vóór de meting of de uitkomst. Wat we
   achteraf wijzigen, krijgt een regel in het correctieregister.
2. **Alles open.** Ruwe data onder CC BY 4.0, scripts onder MIT, elke versie bewaard, een vaste link en een
   citeerregel per publicatie.
3. **Zeggen wat het niet is.** Elke meting vermeldt haar grenzen: zelfselectie, kleine aantallen, geen
   representatieve steekproef, één tijdstip.
4. **Aanvullen, niet overdoen.** Wat anderen al goed meten (imec.digimeter, de AI-barometer van EWI, Statbel,
   EuroEval), bundelen en duiden we. Zelf meten we alleen waar een gat zit.
5. **Geen proeven op mensen zonder hun toestemming.** We testen op onszelf, met verzonnen voorbeelden, of met
   vrijwillige, anonieme deelnemers. Proeven met leerlingen doen we niet zelf.
6. **Tegenspraak ingebouwd.** De tegenspreker en, waar het kan, een externe lezer kijken de methode na vóór
   publicatie. Er staat bij wat agents deden en wat Duncan nakeek.
7. **Geen totaalcijfer dat meer zegt dan de data.** Liever een stand per indicator dan één score die misleidt.

## Wat een agent doet bij een nieuwe of gewijzigde meting

1. Zet de meting in `content/onderzoek/metingen.yaml` (velden staan bovenaan dat bestand). Elk veld beantwoordt een
   regel; de bouw stopt als er een ontbreekt (`site/src/lib/onderzoek.ts`).
2. Leg vraag, methode en criteria vast en publiceer ze **voor** de eerste uitkomst. Bij het voorspellingsregister doet
   `pipeline/voorspellingen.py vastleggen` dat met vingerafdrukken; bij de barometer staan de drempels in
   `content/barometer/barometer.yaml`; bij de bevragingen liggen de vragen vast vanaf `open_van`.
3. Zorg dat de data als bestand te downloaden is (YAML of CSV) en dat elk script in de repo staat. Persoonsgegevens
   gaan er nooit in: geen namen, adressen of herkenbare details.
4. Laat de methode nakijken door de tegenspreker (`prompts/tegenspreker.md`, met de vraag: "Is deze methode eerlijk,
   en wat zou een kritische onderzoeker eraan aanmerken?") en schrijf in `tegenspraak` wat die vond en wat je ermee
   deed. Schrijf eerlijk wie wat deed: agents, Duncan, een externe lezer. Nog niet gedaan = dat staat er.
5. Wijzig je achteraf een criterium, drempel of vraag: verhoog `versie`, zet een regel in `content/correcties.json`
   met `editie: "onderzoek/<slug>"`, en laat de oude versie in de geschiedenis staan.
6. Een uitkomst in één getal samenvatten mag alleen als dat getal niet meer zegt dan de onderdelen. Twijfel je: toon de
   onderdelen.

## Wat we nooit doen

- Een representatieve uitspraak doen over "de Vlamingen" op basis van een open bevraging.
- Een meting achteraf aanpassen zonder spoor.
- Een uitkomst publiceren zonder de grenzen ernaast.
- Een cijfer van een ander als eigen meting voorstellen.
