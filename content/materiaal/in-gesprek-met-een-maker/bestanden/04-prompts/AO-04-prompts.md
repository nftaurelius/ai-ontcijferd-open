---
titel: Prompts In gesprek met een maker
code: AO-04
onderdeel: prompts
pakket: "In gesprek met een maker: wat ik bouwde met AI"
type: formatkit
versie: 0.9
datum: 2026-12-10
licentie: CC BY 4.0
---

# Prompts In gesprek met een maker

Alles wat op de avond tegen de AI gezegd of getypt wordt, staat hier. Het meeste gebeurt in blok 4, "Samen een plan", in het demo-account van de moderator bij [TOOL_A]. De prompts voor de gast zelf (zijn verhaal terugvinden) staan in de gastbrief.

Zet de teksten van blok 4 en de testprompt op [LINK_PROMPTS], zodat deelnemers ze thuis kunnen kopiëren in plaats van overtypen. Na de avond komt daar het plan van de zaal bij.

Volgens de cursus is een prompt vertellen, geen formule. De interviewprompt, de startzin voor de werkplaats, de quizprompt en de testprompt komen letterlijk uit de cursus. De andere teksten zijn eigen aan dit pakket, en volgen het recept. Wat de zaal vertelt, typ je zoals het gezegd wordt: rommelig, in spreektaal.

Zet op [LINK_PROMPTS] ook de quizprompt en de zinnen van de handout, want de handout verwijst ernaar.

## Zo bereid je het voor (ongeveer 45 minuten)

Doe blok 4 één keer volledig zelf, in je demo-account, met een idee uit de twintig eerste projecten van de cursus. Neem er een dat als één pagina kan werken en niets moet onthouden, zoals de rekenhulp "wat kost onze vakantie per dag". Hieronder staat dat voorbeeld uitgewerkt.

1. Doe de braindump, de interviewprompt en de antwoorden (stap 1 en 2). Tijd het interview: duurt het langer dan acht minuten?
2. Laat het plan schrijven en schrap de helft (stap 3).
3. Vraag de kleinste versie (stap 5), en doe één rondje.
4. Bewaar het plan en een schermafbeelding van de kleinste versie. Dat is je plan B: [RESULTAAT_DEMO], gemaakt op [DATUM_DEMO].
5. Vul het testverslag onderaan in.
6. Wis het gesprek in je demo-account, of hou het apart, zodat het op de avond niet in beeld komt.

## Blok 4: samen een plan

**Waarvoor:** de zaal maakt samen een plan van één bladzijde voor een idee uit de zaal, dat iedereen thuis aan zijn eigen AI kan geven.
**Live,** in het demo-account van de moderator. Uit Deel 1, hoofdstuk 2 en 3, en Deel 3, hoofdstuk 3 en 4.
**Opstelling:** [TOOL_A] op het grote scherm, een nieuw gesprek. De gast zit aan het toetsenbord, of de moderator.

### Stap 1: de braindump van de zaal

Stel de vier haakjes aan de zaal: wat wil je, voor wie, wat weet je al, wanneer is het goed? Eerst de opdrachtgever, dan de rest. De gast typt of spreekt in wat er gezegd wordt. Niet mooi maken.

Zo klonk de braindump bij het voorbeeld van de voorbereiding:

```
We gaan in de zomer met het gezin op vakantie, twee weken, en elk jaar weten we achteraf niet waar het geld naartoe ging. Ik wil iets waar ik het verblijf, de reis, het eten en de uitstappen in kan zetten, en dat dan zegt wat het per dag en per persoon kost. Voor ons gezin, met vier. Ik weet het verblijf en de reis al ongeveer, eten en uitstappen schat ik. Het is goed als ik het in vijf minuten invul op mijn telefoon en meteen een getal zie. Geen account, geen gedoe, en het hoeft niets te bewaren.
```

**Wat je aanwijst:** de vier haakjes zitten erin, zonder dat iemand erover nadacht. Het vierde (wanneer is het goed?) maakt het verschil.

**Geen namen van anderen** in de braindump (G7). Iemand noemt toch een naam: laat ze weg bij het typen.

### Stap 2: laat je interviewen

Plak dit boven de braindump, en stuur alles in één bericht. Het is de prompt uit Deel 3, hoofdstuk 3.

```
Ik wil iets laten bouwen. Bouw nog niets. Interview mij eerst:
één tot drie vragen per keer, in gewone taal, ik ben geen
programmeur. Je wil weten:
- wie het gebruikt, en wat die persoon er precies mee doet;
- wat er nu misloopt, zonder dit ding;
- welke gegevens erin zitten, en of die gevoelig zijn;
- hoe het eruitziet als het af is;
- wat het NIET moet kunnen.
Daag me uit waar mijn idee te groot of te vaag is. Schrijf
daarna een plan van één bladzijde, met als eerste stap de
kleinste versie die al nuttig is.

[plak hier de braindump van de zaal]
```

Lees elke vraag van de AI voor. De opdrachtgever antwoordt; de zaal vult aan. De gast typt de antwoorden, kort en gewoon.

Zo antwoordde de zaal bij het voorbeeld:

```
Ik vul het zelf in, de anderen kijken alleen naar het getal. Nu verliezen we het overzicht na drie dagen. Er zitten geen gevoelige gegevens in, alleen bedragen. Af is: één scherm, vier vakken, en onderaan het bedrag per dag en per persoon. Het moet niet kunnen: bankrekeningen koppelen, wisselkoersen opzoeken, iets bewaren.
```

**Op een vraag die er niet toe doet:** "Kies zelf."

**Vraagt hij te veel, of na acht minuten nog altijd:**

```
Kies zelf voor wat nog open is, en schrijf nu het plan van één bladzijde.
```

**Wat je nakijkt:** staat er een "niet"-lijst in het plan? Staat de kleinste nuttige versie bovenaan, en is ze echt klein?

### Stap 3: schrap de helft

Overloop de functies met de zaal: "Nu, of daarna?" Handen per functie. Dan vraagt de gast:

```
Schuif deze functies naar "daarna": [de functies die de zaal schrapte]. Hou in de kleinste nuttige versie alleen wat nodig is om het al één keer te gebruiken. Schrijf het plan opnieuw, op één bladzijde, met dezelfde kopjes.
```

**Wat je nakijkt:** zou de opdrachtgever de kleinste versie volgende week al gebruiken? Zo ja, dan is ze klein genoeg.

### Stap 4: de startzin

Dit is de zin waarmee iedereen het plan thuis aan zijn eigen AI geeft. Hij komt boven het plan, op [LINK_PROMPTS].

**Met een bouwagent** (de eerste zin in de werkplaats, Deel 3, hoofdstuk 4):

```
Dit is mijn plan. Ik ben geen programmeur. Maak eerst een voorstel voor de kleinste versie, in gewone taal. Kies de eenvoudigste manier die op een telefoon werkt. Bouw nog niets.

[plak hier het plan]
```

**Gratis proeven, in je gewone assistent** (alleen voor iets wat niets moet onthouden):

```
Bouw de kleinste nuttige versie uit dit plan, als één pagina waarop ik kan klikken. Alleen de kleinste nuttige versie, niets van "daarna". Stel me eerst de vragen die je nog nodig hebt.

[plak hier het plan]
```

### Stap 5: de kleinste versie, als de zaal het wil

Alleen als de meerderheid het wil zien, en het idee niets moet onthouden. In hetzelfde gesprek:

```
Bouw nu de kleinste nuttige versie uit dit plan, als één pagina waarop ik kan klikken. Alleen de kleinste nuttige versie. Begin maar meteen.
```

Daarna één rondje. De zaal zegt wat ze ziet; de gast typt het, zo precies mogelijk:

```
Ik vul bij eten 400 in en ik zie het bedrag per dag niet veranderen. De andere vakken werken wel. Pas alleen dat aan.
```

**Wat je aanwijst:** "zeg wat je ziet", niet wat je denkt dat er fout is. Eén ding per keer.

**Wat je nakijkt:** reken één bedrag na, hardop of met de zaal. Klopt het? Dat is gewoonte 1: kijk na.

**Plan B:** lukt het niet of laadt het te traag, toon dan je eigen kleinste versie uit de voorbereiding ([RESULTAAT_DEMO], gemaakt op [DATUM_DEMO]), en zeg dat het die van een ander idee is.

## Na de avond: het plan delen

1. Vroeg de opdrachtgever het plan niet online te zetten, sla dan stap 2 en 3 over. Anders: kopieer het plan van de zaal uit je demo-account.
2. Kijk het na: geen namen, geen gegevens van iemand in de zaal.
3. Zet het op [LINK_PROMPTS], met de twee startzinnen van stap 4 erboven.
4. Wis daarna het gesprek in je demo-account.

## Voor thuis: laat het testen

De testprompt uit Deel 3, hoofdstuk 6. Hij staat op [LINK_PROMPTS] en de handout. Je gebruikt hem in een **nieuw gesprek**, want de AI die het bouwde, kijkt met dezelfde blinde vlek als jij.

```
Iemand anders bouwde dit. Bekijk het als een strenge tester die
het stuk wil krijgen. Verander niets.
1. Wat gebeurt er bij foute, lege of vreemde invoer?
2. Kan iemand gegevens zien of wijzigen die niet van hem zijn?
3. Staan er ergens wachtwoorden of sleutels in de bestanden?
4. Wat gaat er verloren als de computer uitvalt?
5. Wat zou een gebruiker verkeerd begrijpen?
Geef een lijst van ernstig naar klein, in gewone taal, met bij
elk punt een voorstel.
```

## Testverslag

Vul in bij de voorbereiding, en opnieuw na de avond.

| | Voorbereiding | De avond |
| --- | --- | --- |
| Datum | | |
| Assistent ([TOOL_A]) | | |
| Het idee | | |
| Hoe lang duurde het interview? | | |
| Hoeveel vragen stelde de AI? | | |
| Stond er een "niet"-lijst in het plan? | | |
| Hoe lang duurde het bouwen van de kleinste versie? | | |
| Klopte de nagerekende uitkomst? | | |
| Wat liep anders dan verwacht? | | |

---
"Prompts In gesprek met een maker" door Duncan Panis, AI Ontcijferd (aiontcijferd.be),
gelicentieerd onder CC BY 4.0,
https://creativecommons.org/licenses/by/4.0/deed.nl
