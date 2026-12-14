---
taak: "Een verdachte factuur of mail laten uitleggen"
kort: "Een chatbot kan opsommen welke kenmerken op oplichting wijzen. Of een factuur echt is, kan hij niet weten: dat ga je na bij de leverancier, op een nummer dat je al kent."
niveau: "N1 · Starter"
duur: "5 minuten, plus een telefoontje naar de leverancier"
kan:
  - "In gewone woorden opsommen welke kenmerken van een mail of factuur op oplichting wijzen."
  - "Vragen voorstellen die je de leverancier kunt stellen."
kan_niet:
  - "Zeggen of een factuur of mail echt of vals is."
  - "Nagaan of een rekeningnummer bij de leverancier hoort. Dat doe je via de naamcontrole van je bank en een telefoontje."
  - "Een betaling terughalen."
niet_plakken:
  - "Je eigen rekeningnummer, klantnummers of wachtwoorden."
  - "Links of bijlagen uit de mail. Open ze niet."
  - "Gegevens van je klanten of leveranciers die je niet wilt delen. Vervang ze door [LEVERANCIER], [REKENINGNUMMER]."
regels:
  - "Betaal nooit naar een nieuw rekeningnummer op basis van alleen een mail, brief of telefoontje. Bel de leverancier op het nummer dat je al kent. Zie de fiche [AI-oplichting gericht op je zaak](/fiches/ai-oplichting-gericht-op-je-zaak)."
  - "Al betaald of codes gegeven? Meteen 078 170 170 (Card Stop en Fraudstop), daarna je bank en de politie. Verdachte mails stuur je door naar verdacht@safeonweb.be."
bronnen:
  - naam: "AI Ontcijferd, fiche AI-oplichting gericht op je zaak"
    url: "https://aiontcijferd.be/fiches/ai-oplichting-gericht-op-je-zaak"
  - naam: "VRT NWS, Fraudstop: één nummer om kaarten en bankapp te blokkeren (19 juni 2026)"
    url: "https://www.vrt.be/vrtnws/nl/2026/06/19/fraudstop-phishing-telefoonnummer-bank"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met een verzonnen mail (hieronder). Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet door een zelfstandige."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. **Betaal niets** tot je het nagegaan hebt.
2. Typ de tekst van de mail over zonder gevoelige gegevens. Vervang namen en nummers door [LEVERANCIER], [REKENINGNUMMER].
3. Geef de chatbot deze opdracht:

```text
Ik kreeg deze mail van iemand die zegt dat hij mijn leverancier is. Ik haalde namen, nummers en links weg. Welke kenmerken wijzen op oplichting, en welke niet? Zeg niet of de mail echt of vals is: dat kun je niet weten. Geef daarna drie vragen die ik de leverancier kan stellen als ik hem zelf bel.

Mail:
[...]
```

4. **Bel de leverancier** op het nummer dat je al hebt (van een vorige factuur of je eigen contactenlijst), nooit op een nummer uit de mail.
5. Doe bij een betaling de **naamcontrole** die je bank toont: klopt de naam bij het rekeningnummer?

## Nakijken

- Zegt de chatbot toch "dit is zeker oplichting" of "dit lijkt in orde"? Negeer dat.
- Raadt hij aan om via de mail of de link contact op te nemen? Doe dat nooit.

## Uitgeprobeerd

**Verzonnen mail:** "Beste klant, door een wissel van bank zijn onze rekeninggegevens gewijzigd. Gelieve de openstaande factuur van 2.340 euro vanaf nu te betalen op [NIEUW REKENINGNUMMER]. De betaling is dringend, omdat we anders de levering van volgende week moeten uitstellen. Met vriendelijke groeten, de boekhouding van [LEVERANCIER]."

**Wat eruit kwam (ingekort):**

> Kenmerken die vaak bij oplichting horen: een gewijzigd rekeningnummer, aangekondigd per mail; druk om snel te betalen ("dringend"), met een gevolg als je het niet doet; een algemene aanhef ("Beste klant") en een afzender zonder naam ("de boekhouding").
> Kenmerken die op zich niets zeggen: bedrijven wisselen soms echt van bank, en een openstaande factuur kan kloppen.
> Vragen voor de leverancier: hebt u onlangs van bank gewisseld? Welk rekeningnummer staat op uw website of uw volgende factuur? Hebt u mij deze week gemaild over factuur [FACTUURNUMMER]?

**Wat werkte:** de chatbot gaf geen oordeel, en de drie kenmerken zijn precies die van de fiche over oplichting. De vragen zijn bruikbaar aan de telefoon.

**Wat niet:** de tweede vraag ("welk rekeningnummer staat op uw website") is zwak: ook een website kan gehackt zijn. Beter: lees het rekeningnummer aan de telefoon voor en laat de leverancier bevestigen, en gebruik de naamcontrole van je bank.
