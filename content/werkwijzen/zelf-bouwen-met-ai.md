---
titel: "Zelf bouwen met AI: wanneer wel, wanneer niet"
soort: prompt
samenvatting: "Je wilt met AI zelf een app, formulier of rekenblad maken. Deze prompt helpt je eerst beslissen: bouwen, iets bestaands gebruiken, of er een vakmens bij halen."
voor: ["Werk", "Lokale overheden", "Onderwijs", "Zelfstandigen", "Verenigingen", "Bibliotheken"]
niveau: "N2–N4 · Gebruiker tot Bouwer"
versie: "1.0"
bijgewerkt: 2026-12-23
getest: "Nog niet getest in een los gesprek. Probeer je het? Laat weten met welk model en wat het gaf."
licentie: "CC BY 4.0"
status: beschikbaar
---

## Wanneer gebruik je dit

Met AI heb je op een avond een werkende app. Dat is het makkelijke deel. Daarna moet iemand ze veilig houden, aanpassen en herstellen als ze stukgaat. Zelf bouwen haalt je afhankelijkheid niet weg: ze verschuift van een leverancier naar wie het ding onderhoudt. In een vereniging of klein team is dat vaak één persoon.

## Wanneer wel

- Het is voor jezelf of een kleine groep, en het mag een dag stuk zijn.
- Er zitten geen gegevens van anderen in, of alleen wat echt nodig is.
- Je kunt zelf nakijken of de uitkomst klopt.
- Bestaande programma's doen het niet, of veel te veel.
- Minstens één ander weet hoe het werkt.

Goede voorbeelden: een rekenhulp in één bestand, een quiz voor een les, een sjabloon dat een lijst omzet in etiketten.

## Wanneer niet

| Bouw niet als … | Doe dit in de plaats |
| --- | --- |
| er een goed en betaalbaar programma bestaat | gebruik dat, en bouw alleen het stukje dat ontbreekt |
| een gedeeld rekenblad ook volstaat | maak het rekenblad, in tien minuten |
| het probleem eigenlijk een afspraak is | maak de afspraak |
| er geld, gezondheid of veiligheid van afhangt | haal er een vakmens bij |
| je gegevens van burgers, leerlingen of klanten wilt bewaren | vraag het eerst aan wie daarvoor verantwoordelijk is, en aan je ICT-dienst |

De eerste vier rijen komen uit [deel 3 van de AI-cursus](/cursus/deel3).

## Waarom voorzichtig

Onderzoekers keken 200 openbare webapps na die bijna volledig door AI geschreven waren. In 91% vonden ze minstens één beveiligingslek, en twee op de drie lekken waren ernstig. Het vaakst kon iemand bij gegevens die niet van hem waren.

Dat cijfer zegt niet dat elke zelfgebouwde app gevaarlijk is. Het gaat om apps die op het internet staan, gemaakt met twee tools, en om een artikel dat bij ons weten nog niet door vakgenoten is beoordeeld. Een rekenhulp die alleen op je eigen computer draait, loopt dat risico veel minder. Bron: [Deng, Fan en Meng, Understanding the (In)Security of Vibe-Coded Applications, 2026](https://arxiv.org/html/2606.23130v4).

## De prompt

```
Ik denk eraan om met AI zelf iets te bouwen. Help me eerst beslissen
of dat een goed idee is. Bouw nog niets en schrijf geen code.

Stel me deze vragen, één per keer, en wacht op mijn antwoord:
1. Welk probleem moet het oplossen, en voor wie?
2. Hoe doen we het nu, en wat is daar mis mee?
3. Welke gegevens komen erin? Zijn er gegevens van anderen bij?
4. Wat gebeurt er als het een week stuk is, of een fout antwoord geeft?
5. Wie kan erbij: alleen ik, een kleine groep, of iedereen op internet?
6. Wie zorgt ervoor over een jaar, en wie als die persoon wegvalt?

Vraag door als mijn antwoord vaag is. Vraag nooit naar echte namen of
gegevens.

Geef daarna één advies uit deze lijst, met de reden in twee zinnen:
- Maak een afspraak, je hebt geen programma nodig.
- Gebruik een rekenblad.
- Gebruik een bestaand programma. Zeg welk soort, en noem een merk
  alleen als je zeker bent dat het bestaat.
- Bouw het zelf, maar klein. Beschrijf de kleinste versie en wat ze
  niet moet kunnen.
- Bouw dit niet zelf. Zeg welke vakmens je nodig hebt.

Bij geld, gezondheid, veiligheid of gegevens van klanten, leerlingen
of burgers geef je nooit het advies om zelf te bouwen.

Sluit af met wat jij niet weet en wat ik zelf moet nakijken.
```

## Wat je nakijkt

- **Is het advies te enthousiast?** Een assistent zegt graag ja. Vraag dan: "Geef de drie sterkste redenen om dit niet te bouwen."
- **Bestaat het programma dat hij noemt?** Zoek het zelf op, met de prijs erbij.
- **Bouw je toch?** Loop dan eerst de vijf controles uit [deel 3 van de cursus](/cursus/deel3) na: wie kan erbij, welke gegevens, waar staan ze, wat als het wegvalt, en wie past het aan.
- **Komen er gegevens van anderen in?** Dan gelden de privacyregels, ook voor een lijstje met namen en telefoonnummers.

## Verder

- [De AI-werkplaats](/materiaal/ai-werkplaats): samen iets kleins bouwen, om zelf te geven.
- [Afhankelijkheidsscan](/afhankelijkheidsscan): waar hang je nu al van af?
- [Bijsluiters van open alternatieven](/bijsluiters/open-alternatieven): misschien bestaat het al.
