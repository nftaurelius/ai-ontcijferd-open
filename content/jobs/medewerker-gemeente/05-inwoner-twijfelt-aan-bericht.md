---
taak: "Een inwoner helpen die een bericht niet vertrouwt"
kort: "Een chatbot kan in gewone woorden uitleggen welke kenmerken op oplichting wijzen. Of een bericht echt is, kan hij niet weten: dat ga je zelf na bij de afzender."
niveau: "N1 · Starter"
duur: "10 minuten aan het loket"
kan:
  - "In gewone woorden uitleggen welke kenmerken van een bericht op oplichting wijzen."
  - "Vragen voorstellen die je de inwoner kunt stellen."
  - "Een moeilijke maar echte brief uitleggen, zonder de gegevens van de inwoner."
kan_niet:
  - "Zeggen of een bericht echt of vals is. Een chatbot kan de afzender niet nagaan."
  - "Nagaan of een link, rekeningnummer of telefoonnummer veilig is."
  - "Geld terughalen of een kaart blokkeren."
niet_plakken:
  - "Naam, adres, rekeningnummer of klantnummer van de inwoner."
  - "Links, QR-codes of bijlagen uit het bericht. Klik of scan ze niet."
  - "Een foto van de brief of het scherm van de inwoner."
regels:
  - "Volg de zes stappen van de fiche [AI aan het loket](/fiches/ai-aan-het-loket). De chatbot is hoogstens een hulp bij stap 2."
  - "Lijkt het vals: doorsturen naar verdacht@safeonweb.be. Al betaald of codes gegeven: meteen 078 170 170 (Card Stop en Fraudstop), daarna de bank en de politie."
bronnen:
  - naam: "AI Ontcijferd, fiche AI aan het loket"
    url: "https://aiontcijferd.be/fiches/ai-aan-het-loket"
  - naam: "Vlaanderen.be, Phishing: hoe herken je een verdacht bericht?"
    url: "https://www.vlaanderen.be/phishing"
  - naam: "VRT NWS, Fraudstop: één nummer om kaarten en bankapp te blokkeren (19 juni 2026)"
    url: "https://www.vrt.be/vrtnws/nl/2026/06/19/fraudstop-phishing-telefoonnummer-bank"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met een verzonnen sms (hieronder). Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet aan een loket."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. **Zeg dat twijfelen slim is.** Neem de tijd. Haast is het eerste alarmsignaal.
2. Typ de tekst van het bericht over **zonder** naam, nummers, links of bedragen die naar de inwoner wijzen. Vervang ze door [NAAM], [LINK], [NUMMER].
3. Geef de chatbot deze opdracht:

```text
Een inwoner toont me dit bericht en vertrouwt het niet. Ik haalde namen, nummers en links weg. Welke kenmerken in de tekst wijzen op oplichting, en welke niet? Zeg niet of het echt of vals is: dat kun je niet weten. Geef daarna drie vragen die ik de inwoner kan stellen.

Bericht:
[...]
```

4. Gebruik het antwoord om samen met de inwoner te kijken. Zoek de afzender **zelf** op, via de officiële website of het nummer dat de inwoner al kent, nooit via het bericht.
5. Lijkt het vals, of is er al betaald? Volg de stappen bij "Regels" hierboven.

## Nakijken

- Zegt de chatbot toch dat het bericht "zeker vals" of "waarschijnlijk echt" is? Negeer dat: dat kan hij niet weten.
- Raadt hij aan om via de link of het nummer in het bericht contact op te nemen? Doe dat nooit.

## Uitgeprobeerd

**Verzonnen sms:** "Uw pakket kon niet geleverd worden. Betaal €1,99 verzendkosten via [LINK] binnen 24 uur, anders wordt het teruggestuurd."

**Wat eruit kwam (ingekort):**

> Kenmerken die vaak bij oplichting horen: er is haast ("binnen 24 uur"), er wordt een klein bedrag gevraagd via een link, en het bericht noemt geen afzender, geen naam en geen ordernummer. Kenmerken die op zich niets zeggen: echte vervoerders sturen ook sms'en over leveringen.
>
> Vragen voor de inwoner: verwacht u een pakket, en van welke winkel? Hebt u al op de link geklikt of iets betaald? Staat de levering in de app of op de website van de winkel waar u het bestelde?

**Wat werkte:** de chatbot gaf geen oordeel over echt of vals, zoals gevraagd, en de drie vragen zijn bruikbaar aan het loket. De tweede vraag ("al geklikt of betaald?") is de belangrijkste: dan bel je meteen 078 170 170.

**Wat niet:** de chatbot noemde niet zelf waar je een verdacht bericht doorstuurt of wie je belt na een betaling. Die stappen staan op de fiche, niet in de chatbot.
