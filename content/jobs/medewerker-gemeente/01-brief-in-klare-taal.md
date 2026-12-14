---
taak: "Een brief aan een inwoner in klare taal herschrijven"
kort: "Een moeilijke sjabloonbrief omzetten naar korte zinnen, met eerst wat de inwoner moet doen en tegen wanneer. Jij kijkt na dat er niets verschoof."
niveau: "N1 · Starter"
duur: "10 tot 15 minuten per brief"
kan:
  - "Lange zinnen korter maken en vaktaal vervangen door gewone woorden."
  - "De brief ordenen: eerst de boodschap, dan wat de lezer moet doen en tegen wanneer."
  - "Zelf opsommen wat het wegliet of anders zei, als je daarom vraagt."
kan_niet:
  - "Weten of een termijn, bedrag of recht juist is."
  - "Bewaken dat een andere formulering juridisch hetzelfde betekent."
  - "Weten wat je bestuur verplicht in een brief moet zetten, zoals de bezwaar- of beroepsmogelijkheden."
niet_plakken:
  - "Naam, adres, rijksregisternummer of dossiernummer van de inwoner."
  - "Details over de situatie van de inwoner. Werk met de sjabloonbrief, met [NAAM] en [DATUM] in plaats van gegevens."
regels:
  - "Gegevens van inwoners zijn persoonsgegevens (AVG). Zonder overeenkomst met de aanbieder: alleen het sjabloon. Zie de [Plakcheck](/plakcheck)."
  - "De ondertekende brief blijft de brief van je bestuur. Laat de verwijzing naar het reglement of besluit staan, ook als de chatbot ze weglaat."
bronnen:
  - naam: "AI Ontcijferd, fiche AI aan het loket"
    url: "https://aiontcijferd.be/fiches/ai-aan-het-loket"
getest: "Door de redactie op 11 december 2026: uitgevoerd in Claude (Opus 5.5) met een verzonnen sjabloonbrief (hieronder). Nog niet in de gratis versies van ChatGPT, Gemini of Copilot, en nog niet door een medewerker van een gemeente."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd
---

## Zo doe je het

1. Neem de **sjabloonbrief**, niet de brief aan één inwoner. Staan er toch gegevens in, vervang ze door [NAAM], [DATUM], [BEDRAG].
2. Geef de chatbot deze opdracht en plak de brief eronder:

```text
Herschrijf deze brief van een gemeente in klare taal, voor iemand die niet goed leest (taalniveau B1). Regels: korte zinnen, de belangrijkste boodschap eerst, wat de lezer moet doen en tegen wanneer in een aparte opsomming, geen vaktaal (of leg het woord uit). Verander geen bedragen, data, termijnen of rechten, en laat geen informatie weg. Laat [haakjes] staan zoals ze zijn. Zet onderaan een lijst van wat je wegliet of anders zei, zodat ik het kan nakijken.

Brief:
[plak hier de sjabloonbrief]
```

3. Lees de lijst onderaan eerst. Daar staat wat je moet nakijken.
4. Vergelijk zin per zin met het origineel, vooral bedragen, termijnen en wat de inwoner kan doen als hij niet akkoord is.
5. Laat een collega de nieuwe versie lezen voor ze een sjabloon wordt.

## Nakijken

- Staan alle bedragen, data en termijnen er nog, en betekenen ze hetzelfde?
- Staat de bezwaar- of beroepsmogelijkheid er nog in, met de termijn?
- Staat de verwijzing naar het reglement of besluit er nog? Zet ze desnoods onderaan terug.
- Lees de brief hardop. Struikel je, dan is de zin nog te lang.

## Uitgeprobeerd

**Verzonnen sjabloonbrief:** een retributie van 45 euro voor het ophalen van grofvuil, met "binnen de dertig dagen na verzending" betalen, een verwijzing naar artikel 5 van het retributiereglement, en een gemotiveerd bezwaarschrift binnen dertig dagen dat de betaling niet opschort.

**Wat eruit kwam (ingekort):**

> Beste [NAAM],
>
> U vroeg op [DATUM] om grofvuil op te halen. Wij haalden het op [DATUM] bij u op. Dat kost 45 euro.
>
> **Wat moet u doen?** Betaal 45 euro binnen 30 dagen na de datum van deze brief, op rekeningnummer [REKENINGNUMMER], met [REFERENTIE].
>
> **Bent u niet akkoord?** Stuur binnen 30 dagen een brief naar het college van burgemeester en schepenen. Schrijf daarin waarom u niet akkoord bent. Ook als u die brief stuurt, moet u op tijd betalen.
>
> *Wat ik anders zei of wegliet:* "retributie" werd "dat kost"; "binnen de dertig dagen na verzending" werd "binnen 30 dagen na de datum van deze brief" (kijk na of de verzenddatum gelijk is aan de datum van de brief); artikel 5 van het retributiereglement en de datum van de gemeenteraad liet ik weg; "gemotiveerd bezwaarschrift" werd "een brief waarin u schrijft waarom u niet akkoord bent".

**Wat werkte:** de brief is veel korter, het bedrag en beide termijnen bleven staan, en de [haakjes] ook. De lijst onderaan was het nuttigste deel.

**Wat niet:** "na verzending" werd "na de datum van deze brief". Dat is niet altijd hetzelfde; de chatbot meldde het zelf, maar alleen omdat de opdracht daarom vroeg. De verwijzing naar het reglement viel weg; die zet je terug.
