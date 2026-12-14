---
taak: "Eén bericht over wegenwerken voor de website, het gemeenteblad en Facebook"
kort: "Uit één lijst met gegevens drie teksten maken, elk op maat van het kanaal. De chatbot verzint niets en zet open vragen apart."
niveau: "N1 · Starter"
duur: "15 minuten"
kan:
  - "Uit dezelfde gegevens drie teksten van verschillende lengte maken."
  - "Beginnen bij wat bewoners merken, in plaats van bij wat de gemeente doet."
  - "Opmerken welke vragen bewoners nog zullen hebben."
kan_niet:
  - "Weten of data, omleidingen en haltes kloppen. Die komen van de dienst openbare werken."
  - "Een kaart van de omleiding maken die je kunt vertrouwen."
  - "Inschatten wat in jouw gemeente gevoelig ligt."
niet_plakken:
  - "Namen van bewoners, klachten of mails van inwoners."
  - "Interne informatie die nog niet openbaar is, zoals een gegund bedrag of een conflict met de aannemer."
regels:
  - "Een tekst die AI maakte om inwoners te informeren over iets van algemeen belang, moet je als AI-tekst vermelden, tenzij een mens hem nalas en iemand de redactionele verantwoordelijkheid draagt (AI Act, artikel 50, lid 4). Lees dus altijd na; de communicatiedienst draagt de verantwoordelijkheid."
  - "Gebruik de tool waarvoor je bestuur een overeenkomst heeft. Openbare informatie over werken mag ook in een gratis tool."
bronnen:
  - naam: "AI Act, artikel 50 (transparantieverplichtingen), via artificialintelligenceact.eu"
    url: "https://artificialintelligenceact.eu/article/50/"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met verzonnen gegevens (hieronder), woorden nageteld. Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet door een communicatiedienst."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. Zet de **feiten** van de dienst openbare werken in een korte lijst: waar, wat, van wanneer tot wanneer, verkeer, openbaar vervoer, contact.
2. Geef de chatbot deze opdracht en plak de lijst eronder:

```text
Je schrijft voor de communicatiedienst van een Vlaamse gemeente. Maak uit deze gegevens drie teksten over wegenwerken:
(1) een webbericht van ongeveer 150 woorden met een titel,
(2) een bericht voor het gemeenteblad van ongeveer 80 woorden,
(3) een bericht voor Facebook van maximaal 50 woorden.
Schrijf in standaard Nederlands, met "je", in korte zinnen. Begin met wat bewoners merken. Gebruik alleen de gegevens hieronder; verzin niets. Ontbreekt er iets wat bewoners willen weten (bijvoorbeeld afvalophaling, bereikbaarheid van handelaars, een contactpunt), zet dat dan als vraag onderaan, niet in de tekst.

Gegevens:
[plak hier je lijst]
```

3. Beantwoord de vragen onderaan bij de dienst openbare werken, en vul de teksten aan.
4. Kijk elke datum, straatnaam en halte na tegen je lijst.

## Nakijken

- Kloppen data, dagen van de week, straatnamen en haltes?
- Staat er niets in wat niet in je lijst stond?
- Past de lengte bij het kanaal? Tel na: chatbots zitten vaak naast de gevraagde lengte.
- Klopt het contactpunt, en staat de link naar de webpagina in het Facebook-bericht?

## Uitgeprobeerd

**Verzonnen gegevens:** Molenstraat tussen de Kerkstraat en het Stationsplein, nieuwe riolering en voetpaden, van maandag 11 januari tot vrijdag 5 maart 2027, geen doorgaand verkeer, bewoners met de auto tot aan de werfzone, omleiding via de Nieuwstraat, bus 82 stopt tijdelijk aan het Stationsplein, contact: dienst openbare werken.

**Wat eruit kwam (Facebook-versie):**

> Van 11 januari tot 5 maart werken we aan de Molenstraat: nieuwe riolering en voetpaden. Doorgaand verkeer rijdt via de Nieuwstraat. Bus 82 stopt tijdelijk aan het Stationsplein. Bewoners kunnen tot aan de werfzone. Meer info: [LINK]

En onderaan vier vragen: hoe gebeurt de afvalophaling tijdens de werken, kunnen fietsers en voetgangers door de straat, zijn de handelaars bereikbaar en waar parkeren klanten, en is er een infomoment voor de bewoners?

**Wat werkte:** de chatbot verzon niets. Alle data, straten en de bus klopten met de gegevens, en de ontbrekende informatie stond als vraag onderaan in plaats van in de tekst. Het Facebook-bericht telde 37 woorden.

**Wat niet:** het webbericht telde 97 woorden in plaats van ongeveer 150, het bericht voor het gemeenteblad 51 in plaats van 80. Met deze gegevens is dat eerder goed dan slecht (er was niet meer te zeggen), maar tel na als de lengte vastligt.
