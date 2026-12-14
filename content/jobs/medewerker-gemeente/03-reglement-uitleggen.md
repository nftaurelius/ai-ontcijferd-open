---
taak: "Een reglement of besluit uitleggen aan een inwoner"
kort: "Een openbaar reglement samenvatten in gewone woorden: voor wie, wat, hoeveel, tegen wanneer. Met het artikelnummer bij elk punt, zodat je snel nakijkt."
niveau: "N1 · Starter"
duur: "5 tot 10 minuten"
kan:
  - "De hoofdpunten van een lange tekst op een rij zetten: voor wie, wat, hoeveel, tegen wanneer."
  - "Bij elk punt het artikelnummer vermelden, zodat je het kunt nakijken."
  - "Zeggen wat niet in de tekst staat, als je daarom vraagt."
kan_niet:
  - "Weten of het de geldende versie van het reglement is."
  - "Een uitzondering of een speciale situatie van een inwoner juist beoordelen."
  - "Beslissen of iemand recht heeft op een premie of vergunning."
niet_plakken:
  - "Gegevens of de situatie van de inwoner die de vraag stelt. Het reglement zelf is openbaar en mag erin."
regels:
  - "Een samenvatting is geen rechtsgrond. Verwijs de inwoner altijd naar het reglement zelf."
  - "Over een aanvraag beslist je bestuur, niet een chatbot. Zie de fiche [AI aan het loket](/fiches/ai-aan-het-loket)."
bronnen:
  - naam: "AI Ontcijferd, fiche AI aan het loket"
    url: "https://aiontcijferd.be/fiches/ai-aan-het-loket"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met een verzonnen premiereglement (hieronder). Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet aan een loket."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. Neem de **geldende versie** van het reglement, van de website van je bestuur.
2. Geef de chatbot deze opdracht en plak het reglement eronder:

```text
Hieronder staat een openbaar reglement van een gemeente. Vat het samen voor een inwoner, in klare taal: voor wie geldt het, wat moet je doen, wat krijg of betaal je, tegen wanneer, en waar vraag je het aan. Gebruik alleen wat in de tekst staat. Zet bij elk punt het artikelnummer tussen haakjes. Staat iets er niet in, schrijf dan "staat niet in het reglement".

Reglement:
[plak hier het reglement]
```

3. Kijk elk punt na in het artikel dat erbij staat.
4. Geef de inwoner de samenvatting mee, met de link naar het reglement.

## Nakijken

- Klopt elk punt met het artikel dat erbij staat?
- Staan de uitzonderingen en voorwaarden er nog in, of werden ze zachter ("mogelijk", "meestal")?
- Waar staat "staat niet in het reglement"? Zoek dat op, of vraag het na bij de dienst.

## Uitgeprobeerd

**Verzonnen reglement:** een gemeentelijke premie voor een regenwaterput bij een bestaande woning: 50 procent van de factuur met een maximum van 300 euro (artikel 2), een put van minstens 3.000 liter die aangesloten is op een toilet of de wasmachine (artikel 3), aanvragen binnen zes maanden na de factuur met formulier, factuur en foto (artikel 4), één premie per woning en niet te combineren met een premie van de rioolbeheerder voor dezelfde werken (artikel 5), geldig van 1 januari 2027 tot en met 31 december 2028 (artikel 6).

**Wat eruit kwam (ingekort):**

> **Voor wie?** Voor wie een regenwaterput plaatst bij een bestaande woning (art. 1).
> **Wat krijg je?** De helft van je factuur, maar nooit meer dan 300 euro (art. 2).
> **Welke voorwaarden?** De put is minstens 3.000 liter groot en aangesloten op een toilet of de wasmachine (art. 3). Je krijgt maar één premie per woning. Kreeg je voor dezelfde werken al een premie van de rioolbeheerder, dan krijg je deze niet (art. 5).
> **Tegen wanneer?** Binnen zes maanden na de datum van je factuur (art. 4). Het reglement loopt tot en met 31 december 2028 (art. 6).
> **Waar vraag je het aan?** Staat niet in het reglement. Je hebt het aanvraagformulier nodig, een kopie van de factuur en een foto van de aansluiting (art. 4).

**Wat werkte:** elk punt had een artikelnummer en klopte met het reglement. De uitzondering in artikel 5 bleef volledig staan. Waar je de premie aanvraagt, verzon de chatbot niet: hij schreef dat het er niet in staat.

**Wat niet:** "aangesloten op minstens één toilet of de wasmachine" werd "aangesloten op een toilet of de wasmachine". Hier betekent dat hetzelfde, maar zo'n kleine verschuiving kan elders wel tellen. Lees de voorwaarden dus woord voor woord na.
