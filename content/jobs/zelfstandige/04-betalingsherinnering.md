---
taak: "Een eerste betalingsherinnering schrijven"
kort: "Een vriendelijke maar duidelijke herinnering voor een klant die niet betaalde. Bij een particuliere klant gelden wettelijke regels voor de eerste herinnering: die zet je er zelf in."
niveau: "N1 · Starter"
duur: "10 minuten, daarna herbruikbaar als sjabloon"
kan:
  - "Een vriendelijke, duidelijke toon vinden die de relatie met de klant spaart."
  - "Een herinnering opbouwen: welke factuur, welk bedrag, tegen wanneer, hoe betalen."
  - "Een sjabloon maken met [haakjes] dat je telkens opnieuw gebruikt."
kan_niet:
  - "De wettelijke regels voor herinneringen aan consumenten juist toepassen. Die zet je er zelf in."
  - "Berekenen welke intresten of kosten je mag aanrekenen."
niet_plakken:
  - "Naam, adres of rekeningnummer van de klant. Werk met [KLANT] en [FACTUURNUMMER]."
regels:
  - "Is je klant een consument, dan is de eerste herinnering kosteloos, en moet je de klant minstens 14 kalenderdagen geven om te betalen voor je intresten of een schadebeding mag aanrekenen. Bij een herinnering per post begint die termijn pas op de derde werkdag na verzending. De herinnering moet ook een aantal verplichte vermeldingen bevatten (Boek XIX \"Schulden van de consument\" van het Wetboek van economisch recht, sinds 1 september 2023)."
  - "Twijfel je over de verplichte vermeldingen of kosten, vraag het na bij je boekhouder, je sociaal secretariaat of je ondernemersorganisatie."
bronnen:
  - naam: "Securex, Algemene verkoopsvoorwaarden en inningsprocedures (Boek XIX WER)"
    url: "https://www.securex.be/nl/lex4you/zelfstandige/nieuws/algemene-verkoopsvoorwaarden-en-inningsprocedures"
  - naam: "Test-Aankoop, Laattijdige betaling: de nieuwe regels"
    url: "https://www.test-aankoop.be/familie-prive/consumentenrechten/dossier/laattijdige-betaling"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met een verzonnen factuur (hieronder), de termijn en de kosteloosheid nagekeken tegen de bronnen. Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet door een zelfstandige."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. Ga na of je klant een **consument** (particulier) of een **onderneming** is. Voor consumenten gelden de regels hierboven.
2. Geef de chatbot deze opdracht:

```text
Schrijf een eerste betalingsherinnering van mijn zaak ([soort zaak]) aan een particuliere klant. Gegevens: factuur [FACTUURNUMMER] van [DATUM], bedrag [BEDRAG], vervaldag [DATUM]. De herinnering is gratis. Geef de klant [aantal, minstens 14] kalenderdagen om te betalen, en zeg pas daarna wat er gebeurt als hij niet betaalt. Vriendelijk en kort (maximaal 120 woorden), standaard Nederlands, met "u". Laat [haakjes] staan zoals ze zijn. Zet geen kosten of intresten in deze herinnering.
```

3. Vul de **verplichte vermeldingen** aan die je boekhouder of ondernemersorganisatie opgeeft.
4. Bewaar de herinnering als sjabloon.

## Nakijken

- Staan er kosten of intresten in de eerste herinnering? Bij een consument mag dat niet.
- Krijgt de klant minstens 14 kalenderdagen, en klopt de datum die je noemt?
- Staan de verplichte vermeldingen erin?

## Uitgeprobeerd

**Verzonnen factuur:** schilderwerken, factuur 2026-118 van 3 november 2026, 1.450 euro, vervaldag 3 december 2026; de klant krijgt 14 kalenderdagen.

**Wat eruit kwam:**

> Beste [KLANT],
>
> Volgens onze gegevens is factuur 2026-118 van 3 november 2026, voor een bedrag van 1.450 euro, nog niet betaald. De vervaldag was 3 december 2026. Misschien is ze aan uw aandacht ontsnapt.
>
> Wilt u het bedrag binnen 14 kalenderdagen na deze herinnering overschrijven op [REKENINGNUMMER], met vermelding van het factuurnummer? Deze herinnering is gratis.
>
> Betaalde u intussen al? Dan mag u deze brief als niet verzonden beschouwen. Hebt u een vraag over de factuur, neem dan gerust contact op via [TELEFOONNUMMER].
>
> Met vriendelijke groeten,

**Wat werkte:** geen kosten of intresten, de termijn van 14 kalenderdagen stond erin, en het bedrag en de data bleven gelijk. 86 woorden.

**Wat niet:** de chatbot zei niets over wat er gebeurt na de termijn, en zette geen verplichte vermeldingen in die verder gaan dan factuur, bedrag en termijn. Dat moet je zelf aanvullen. "Binnen 14 kalenderdagen na deze herinnering" is ook vaag bij een brief per post (dan begint de termijn pas op de derde werkdag): noem liever een concrete datum.
