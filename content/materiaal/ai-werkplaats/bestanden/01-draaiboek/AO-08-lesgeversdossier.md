---
titel: Lesgeversdossier AI-werkplaats
code: AO-08
onderdeel: lesgeversdossier
pakket: "AI-werkplaats: zelf iets bouwen"
type: volledig
versie: 0.10
datum: 2026-12-22
licentie: CC BY 4.0
---

# Lesgeversdossier AI-werkplaats

Het draaiboek zegt wat je doet; dit dossier zegt wat je moet weten. Lees het één keer volledig, en neem "Wat kan mislopen" en de spiekkaart mee naar de sessie.

Je hoeft geen programmeur te zijn om deze sessie te geven. Je moet wel zelf één klein ding gebouwd hebben, van plan tot test. Zeg gerust dat je niet weet waarom iets misloopt. Dat is precies de houding die deelnemers nodig hebben: je zegt wat je ziet, en de AI zoekt de oorzaak.

## 1. Achtergrond

### De sprong

Wat deelnemers tot nu toe met AI maakten, gebruikten ze één keer: een mail, een plan, een rekenblad. Wat ze hier maken, gebruiken ze honderd keer, en anderen misschien ook. Daarom moet het kloppen, en daarom gaat een kwart van de bouwtijd naar testen en opslaan.

Software maken door te vertellen wat je wil, zonder zelf code te schrijven, heet **vibecoden**. Het werkt echt, en het heeft een grens. Het is goud voor iets kleins voor jezelf, je gezin, je vereniging of je team, waarbij een fout vervelend is maar geen ramp. Je haalt iemand bij voor alles met geld, medische of persoonlijke gegevens, of veel onbekenden die inloggen.

*Meer in de cursus: Deel 3, inleiding en hoofdstuk 1.*

### Het recept, in het groot

| Het recept uit N1 | In deze sessie |
| --- | --- |
| Vertel | het idee in één zin, en het plan |
| Antwoord | het interview: hij vraagt door tot er geen gaten meer zijn |
| Stuur bij | de rondjes: één ding vragen, proberen, zeggen wat je ziet, opslaan |
| Kijk na | testen als een pestkop, en de vijf controles |

Raakt iemand de draad kwijt, ga dan terug naar deze tabel. Er is niets nieuws bij, alleen staat er op het einde iets dat werkt.

### Bram

Bram is materiaalmeester van een jeugdbeweging: veertig tenten, negentig matten, zes gasvuren en een aanhangwagen. Hij is het voorbeeld van de cursus en van deze sessie. Zijn verhaal, zijn plan en zijn pagina staan alleen op jouw scherm. De twee demopagina's in map 03 tonen zijn uitleenlijst: demo 1 is de kleinste versie, demo 2 is dezelfde lijst na drie rondjes. Ze zijn voor dit pakket gemaakt en komen niet uit de cursus.

### Claude Code en Codex, in gewone taal

Dit moet je in zes minuten kunnen vertellen, en daarna in antwoorden op vragen.

**Wat is het?** Een **bouwagent** is een AI die in een map op je computer werkt. Een gewone assistent geeft je tekst in een venster. Een bouwagent maakt bestanden, past ze aan, probeert ze uit, leest de foutmeldingen en herstelt zijn eigen fouten. Jij vertelt, kijkt en beslist.

**Welke zijn er?** Twee springen er vandaag uit: **Claude Code**, van de makers van Claude, en **Codex**, van de makers van ChatGPT. Ze werken allebei vanuit een gewone app met een gewoon venster. Er bestaat ook een versie in een zwart scherm met tekst. Die heb je niet nodig.

**Vier plekken op het scherm.** De **map** waarin hij werkt. Het **tekstvak** waar je vertelt. De **stand**: hoeveel mag hij zonder te vragen? En de plek waar hij **toont wat hij doet**. Wie die vier vindt, kan met allebei werken.

**Waarin verschillen ze?** Vooral in wat ze vragen. In de vraag-eerst-stand vraagt de ene toestemming voor elke wijziging. De andere werkt binnen je map door, en vraagt het pas als hij erbuiten of op het internet wil. Dat staat op de spiekkaart. Een deelnemer die minder vragen krijgt, heeft dus niet altijd iets fout ingesteld.

**Waar gebeurt het denkwerk?** Op de servers van de maker. De bestanden staan op jouw laptop. Wat de agent leest om te kunnen werken, gaat wel naar de maker, net als een gewoon gesprek. Daarom: een eigen map, zonder gegevens van anderen.

**Welke is de beste?** Die van de assistent die je al kent. Jij toont er een, omdat je er maar een tegelijk kunt tonen, niet omdat hij beter is (G5).

*Meer in de cursus: Deel 3, inleiding en hoofdstuk 4; Toolgids, hoofdstuk 3.*

### Waarom eerst aan het werk, dan pas uitleg

In blok 1 zetten deelnemers hun bouwagent meteen aan het werk, met één zin. Dat dient twee doelen. Ze zien met eigen ogen wat zo'n agent doet: bestanden maken, toestemming vragen, zelf herstellen. En ze lopen in de grootste valkuil van bouwen: meteen beginnen. Binnen enkele minuten staat er iets indrukwekkends, en het is bijna zeker niet wat ze nodig hebben, want de AI moest raden.

Dat gebeurt in een aparte map, `proef`. Wat daar misgaat, zit niet in de weg van hun echte project.

Soms valt het resultaat heel goed mee. Ontken dat niet. Vraag dan: "Wat zou je er morgen mee doen? Wat ontbreekt er dan?"

*Meer in de cursus: Deel 3, hoofdstuk 3.*

### Een goed eerste project

Een goed eerste project herken je aan vier dingen: het ergert je elke week, jij bent de eerste gebruiker, je kunt het in één zin zeggen, en er zit niets gevoeligs in. Deelnemers die N2 volgden, vinden het in hun takenkaart, in de zone "met iets erbij".

De cursus noemt zeven soorten: een rekenhulp, een overzicht, een dashboard, een formulier, een spel of quiz, een website, een hulpje. In drie uur lukken een rekenhulp, een overzicht en een quiz het best. Een formulier waar anderen iets invullen, een website die online moet of een dashboard op eigen cijfers is voor thuis: daar komen gegevens van anderen of het web bij kijken.

*Meer in de cursus: Deel 3, hoofdstuk 2.*

### Het plan van één bladzijde

Het plan heeft zes regels: wat, wie, klaar is, de kleinste nuttige versie, daarna, en niet. Twee regels maken het verschil.

- **De kleinste nuttige versie** is belachelijk klein, en dat is goed. Bij Bram: een lijst van het materiaal met per stuk "vrij" of "weg tot". Nog zonder kalender.
- **Niet** is even belangrijk als de rest. Elke functie die je niet bouwt, kan niet stuk.

"Klaar is" gebruik je twee keer: in blok 3 om te weten waar je naartoe bouwt, en in blok 7 om te zien hoever je staat.

*Meer in de cursus: Deel 3, hoofdstuk 3.*

### Drie dingen die je goed zet

- **Een eigen, lege map** per project. Nooit de hele documentenmap. Wat hij niet ziet, kan hij niet stukmaken.
- **"Vraag het eerst."** De stand waarin hij toestemming vraagt. Niet elke bouwagent staat vanzelf zo, en bij een nieuwe map kan de stand anders zijn. Daarom kijkt iedereen twee keer: in blok 1 en in blok 3.
- **Eerst een plan.** Hij stelt voor, jij keurt goed, dan pas bouwt hij.

*Meer in de cursus: Deel 3, hoofdstuk 4; Toolgids, hoofdstuk 3.*

### De vragen die de agent stelt

In de vraag-eerst-stand krijgen deelnemers in een kwartier misschien tien vragen, vaak met woorden die ze niet kennen. De verleiding is groot om overal ja te klikken, of om "altijd toestaan" te kiezen. Leer hun één antwoord: "Leg in één zin uit wat je wil doen en wat er kan misgaan."

Drie soorten vragen komen het vaakst voor:

| Wat hij vraagt | Wat het betekent | Wat je meestal doet |
| --- | --- | --- |
| Een bestand maken of wijzigen in je map | hij bouwt | ja, als het in je projectmap is |
| Een opdracht uitvoeren, zoals de pagina openen of testen | hij probeert uit | ja, als hij kan uitleggen wat het doet |
| Iets installeren, downloaden of buiten je map werken | hij wil meer dan nodig | vandaag nee: "Kan het ook zonder iets te installeren?" |

### Waar staan de gegevens?

Vroeg of laat vraagt een deelnemer waarom zijn lijst leeg is na het verversen, of waarom de buur zijn lijst niet ziet. Wat je moet weten:

- **Een pagina die niets onthoudt** begint elke keer opnieuw. Voor een rekenhulp of quiz is dat prima.
- **Een pagina die onthoudt in de browser** bewaart de gegevens op die ene laptop, in die ene browser. Wis je de browsergegevens, dan zijn ze weg. Niemand anders ziet ze. Voor een eerste versie is dat meestal de eenvoudigste keuze.
- **Een pagina die in een bestand in je map bewaart**, heeft een klein hulpprogramma nodig dat op je laptop draait. De agent kan dat voorstellen. Voor de eerste versie is het zelden nodig.
- **Een pagina op het web** kan op ieders telefoon werken, met gegevens bij een dienst. Dan gelden de vijf controles in volle ernst.

Je hoeft dit niet uit te leggen aan de groep. De vraag wel: "Waar staan mijn gegevens, en wat gaat er verloren als mijn laptop uitvalt?" De cursus vertelt hoe Brams agent de gegevens in een bestand in zijn map bewaart. Bij deelnemers mag het ook in de browser.

### Opslagpunten

Een **opslagpunt** is een bewaarde toestand waar je altijd naar terug kunt, zoals in een computerspel voor je het kasteel binnengaat. De agent gebruikt daarvoor een hulpmiddel dat Git heet. Deelnemers hoeven het niet te begrijpen. Ze moeten de gewoonte hebben: telkens iets werkt, opslaan.

Staat Git niet op de laptop, dan werkt een kopie van de map ook: kopieer de hele projectmap en zet er een nummer achter. Dat is een noodoplossing van dit pakket. Git zelf installeren hoort bij de instapopdracht.

*Meer in de cursus: Deel 3, hoofdstuk 4.*

### Rondjes, en vastlopen

Een rondje is: vraag één ding, probeer het, zeg wat je ziet, maak een opslagpunt. Deelnemers hoeven nooit te weten waaróm iets niet werkt. Hun werk is zo precies mogelijk vertellen wat er gebeurt.

| Zo help je hem niet | Zo wel |
| --- | --- |
| "Het werkt niet." | "Ik tik op 'reserveer' bij tent 4. Er verschijnt even 'bezig', en dan staat ze nog altijd op vrij. Bij tent 5 werkt het wel." |

Het loopt een keer vast, altijd. Vier uitwegen, in deze volgorde:

1. Terug naar het laatste opslagpunt.
2. Denkwerk vragen in plaats van herstelwerk: "Verander niets. Geef me drie mogelijke oorzaken, en hoe we elk ervan kunnen testen."
3. Een vers gesprek in dezelfde map. De bestanden zijn er nog, de verwarring niet.
4. Het kleiner maken.

Het **bouwdagboek** is een bestand in de map met wat het project is, welke keuzes gemaakt werden en wat er nog moet gebeuren. De agent leest het bij elke nieuwe start. Het is de contextbrief uit N2, maar dan voor een project.

*Meer in de cursus: Deel 3, hoofdstuk 5.*

### Testen, en de vijf controles

Een agent is optimistisch. Hij zegt "klaar" zoals een stagiair, oprecht en een beetje te vroeg. Daarom test eerst een mens (de buur, zonder uitleg) en daarna een vers gesprek, want de agent die het bouwde, kijkt met dezelfde blinde vlek als de maker.

Voor je iets deelt, loop je vijf controles na: wie kan erbij, welke gegevens zitten erin, waar staan ze, wat als het wegvalt, en wie past het aan? In het voorjaar van 2026 vonden onderzoekers duizenden zelfgebouwde apps die zomaar gegevens lekten. Dat kwam bijna nooit door hackers. Meestal wist de maker niet dat zijn pagina voor iedereen zichtbaar was.

Bewaart een app gegevens van anderen, ook al is het maar een naam en een telefoonnummer, dan gelden de privacyregels (de AVG). In deze sessie bouwt daarom niemand met echte gegevens van anderen (G7).

*Meer in de cursus: Deel 3, hoofdstuk 6; veiligheidskaart, "Iets bouwen".*

### Verzorgen, en soms niet bouwen

Een app is als een hond: leuk, maar ze moet eten. Reken op een uur per maand voor iets wat anderen gebruiken. En soms bouw je beter niet: als er een goed en betaalbaar programma bestaat, als een gedeeld rekenblad volstaat, als het probleem eigenlijk een afspraak is, of als er geld, gezondheid of veiligheid van afhangt. Komt een deelnemer tot dat besluit, dan is dat een geslaagde sessie.

*Meer in de cursus: Deel 3, hoofdstuk 7.*

### De instapopdracht en de gratis route

De meeste problemen in deze sessie zijn problemen met installeren. Daarom gebeurt dat thuis, met de instapopdracht. Lukt het iemand niet, dan is er de gratis route: bouwen in de gewone assistent, met een gratis account. De cursus noemt dat "proef het eerst gratis". Het idee moet dan passen: één pagina die niets hoeft te onthouden.

Dring nooit aan op een abonnement. Zeg wat de cursus zegt: proeven kan gratis, echt bouwen vraagt één betaald abonnement, en je neemt het pas als je begint, voor één maand.

### Wat je niet hoeft te weten

Hoe je zelf code schrijft, welke programmeertaal de agent kiest, hoe een server werkt of hoe je iets in een appwinkel krijgt. Krijg je zulke vragen, zeg dan: "Vraag het aan je bouwagent: leg het uit alsof ik twaalf ben." Over dingen die uit zichzelf lopen, verwijs je naar [VOLGENDE_SESSIES] en Deel 4.

## 2. Vragenbank

Weet je het antwoord niet, zeg dat dan: "Dat weet ik niet zeker. Vraag het aan je agent, en laat hem uitleggen waarom." Of: "Dat valt buiten wat we vandaag doen."

**V1. Moet ik kunnen programmeren?**
Nee. Je vertelt wat je wil, je kijkt wat er komt, en je zegt wat er anders moet. Wil je iets leren van de code, vraag dan: "Leg dit bestand uit, stuk voor stuk."
*Meer: Deel 3, h1 en h4.*

**V2. Moet ik betalen?**
Voor Claude Code of Codex wel: één abonnement. Wil je niet betalen, dan bouw je met de gratis route één pagina, zoals een quiz of rekenhulp. De prijs staat op de handout. Neem het voor één maand, en zet in je agenda wanneer je beslist of je verdergaat, want het stopt niet vanzelf.
*Meer: Deel 3, inleiding; Toolgids, h2.*

**V3. Welke bouwagent is de beste?**
Kies die van de assistent die je al kent. Claude Code en Codex werken op dezelfde manier. Ik raad er geen aan boven de andere.
*Meer: Deel 3, h4; grens G5.*

**V4. Is het niet gevaarlijk, een AI die in mijn computer werkt?**
Daarom krijgt hij één eigen map, en vraagt hij eerst toestemming. Begrijp je een vraag niet, zeg dan niet ja, maar vraag uitleg in één zin.
*Meer: Deel 3, h4; veiligheidskaart, "Iets bouwen".*

**V5. Mag ik "altijd toestaan" kiezen? Dat gaat sneller.**
Vandaag niet. Het voelt traag, maar zo leer je wat hij doet. De cursus raadt aan om die stand de eerste weken aan te laten.
*Meer: Deel 3, h4; grens G10.*

**V6. Hoe weet ik dat de code goed is?**
Niet door ze te lezen, wel door te testen: als een pestkop, met iemand anders, en met een vers gesprek. Voor iets met geld, gezondheid of veel gebruikers haal je een vakmens bij.
*Meer: Deel 3, h6.*

**V7. Kan ik het op mijn telefoon gebruiken?**
Wat je vandaag maakt, staat op je laptop. Een rekenhulp of quiz in één bestand kun je doorsturen. Iets dat onthoudt en op ieders telefoon werkt, moet op het web staan. Dat doe je thuis, na de vijf controles.
*Meer: Deel 3, h7.*

**V8. Waarom is mijn lijst leeg als ik de pagina ververs?**
Omdat ze nog niets onthoudt. Goed dat je het zag. Dat is een mooi rondje: "Ik voeg iets toe, ik ververs de pagina, en dan is het weg. Laat het bewaard blijven op deze laptop."
*Meer: dit dossier, "Waar staan de gegevens?".*

**V9. Mag ik iets maken voor de ledenlijst van mijn vereniging?**
Zodra je gegevens van anderen bewaart, gelden de privacyregels. Bouw vandaag met verzonnen voorbeelden. Thuis bewaar je alleen wat nodig is, je legt het uit aan je leden, en je loopt eerst de vijf controles na.
*Meer: Deel 3, h6; grens G7.*

**V10. Mag ik dit op mijn werk gebruiken?**
Op het werk bouw je nooit iets met werkgegevens zonder dat je ICT-dienst het weet. Vandaag werk je op je eigen laptop aan iets voor jezelf.
*Meer: Deel 3, h6; Toolgids, h3 en h6; grens G13.*

**V11. Van wie is wat ik laat bouwen?**
Dat staat in de voorwaarden van de dienst die je gebruikt. Wil je er geld mee verdienen, vraag dan advies aan een jurist.
*Meer: grens G2.*

**V12. Wat als de dienst stopt, of ik mijn abonnement opzeg?**
Wat een bouwagent maakt, staat als gewone bestanden in jouw map. Je kunt het blijven gebruiken, en later verdergaan met een andere agent.
*Meer: Deel 3, h4.*

**V13. Hoelang duurt het voor zoiets af is?**
De kleinste versie is vaak af in een uur. Bram deed vier uur over zijn eerste pagina. Je eerste project hoort op een zaterdag af te zijn. Is het dat niet, dan was het te groot.
*Meer: Deel 3, h1 tot h3.*

**V14. Hij zegt dat het klaar is, maar het klopt niet.**
Dat gebeurt vaak. Zeg wat je deed en wat je zag, met een schermafbeelding als dat kan. Vraag één ding tegelijk.
*Meer: Deel 3, h5 en h6.*

**V15. Waarom zou ik iets bouwen als er al apps voor bestaan?**
Vaak moet dat ook niet. Bestaat er iets goeds en betaalbaars, gebruik het dan, en bouw alleen het stukje dat ontbreekt.
*Meer: Deel 3, h7.*

**V16. Kan iemand mijn app hacken?**
Wat alleen op je laptop staat, is niet zichtbaar voor anderen. Zet je het online, dan is het grootste risico meestal dat ze voor iedereen openstaat zonder dat je het weet. Open je link in een privévenster: wat je dan ziet, ziet de hele wereld.
*Meer: Deel 3, h6.*

**V17. Wat is Git?**
Het hulpmiddel waarmee je agent opslagpunten maakt. Je hoeft het niet te begrijpen. Vraag gewoon: "Maak een opslagpunt."
*Meer: Deel 3, h4.*

**V18. Kan mijn app zelf een AI gebruiken?**
Dat kan, maar niet als eerste project. Je hebt dan een geheime sleutel nodig, en je betaalt per vraag op een aparte rekening. Begin zonder.
*Meer: grens G8.*

**V19. Kan mijn kind dit ook?**
De bouwagenten en assistenten hebben een minimumleeftijd: zie de toolbijlage. Een quiz of oefenspel kun je samen maken, waarbij jij het account bedient.
*Meer: toolbijlage.*

**V20. Hebben we straks nog programmeurs nodig?**
Dat weet niemand zeker. Wat de cursus zegt: bouwen door te vertellen is goud voor iets kleins, en het heeft een grens.
*Meer: Deel 3, h1; grens G6.*

**V21. Hoeveel stroom verbruikt dit?**
Meer dan een gewone vraag: een agent leest, bouwt en test veel stappen na elkaar. Exacte cijfers per project ken ik niet. Een goed plan helpt: hoe minder je herbegint, hoe minder hij rekent.
*Meer: Toolgids, h2.*

**V22. Mijn buur krijgt veel meer vragen van zijn agent dan ik. Doe ik iets fout?**
Niet altijd. De ene bouwagent vraagt het bij elke wijziging, de andere alleen als hij buiten je map of op het internet wil. Kijk op je spiekkaart of de juiste stand aanstaat.
*Meer: dit dossier, "Claude Code en Codex, in gewone taal".*

**V23. Ziet de maker van mijn bouwagent wat er op mijn computer staat?**
Niet je hele computer. Wat de agent leest om te werken, gaat naar de maker, zoals in een gewoon gesprek. Daarom geef je hem één map, zonder gegevens van anderen.
*Meer: Deel 3, h4; grens G7.*

**V24. Wanneer ben ik klaar voor de volgende stap?**
Als er minstens één persoon is die iets gebruikt wat jij bouwde, zonder dat jij erbij moet zijn.
*Meer: Deel 3, h8.*

## 3. Wat kan mislopen

| Nr. | Situatie | Signaal | Wat je doet |
| --- | --- | --- | --- |
| M1 | **De techniek werkt niet** | geen wifi, een laptop start niet | Eén laptop: een reservelaptop, met de gratis route. Valt het internet weg, schakel dan over op je tweede verbinding. Werkt niets, doe dan blok 3 op papier met de projectkaart en de oefenplannen, en toon blok 4 tot 6 met de twee demopagina's: die werken zonder internet. |
| M2 | **Een blok loopt uit** | deelnemers zijn nog bezig als de tijd om is | Bouwtijd in blok 4 is heilig. Win tijd in het praten: Bram in twee minuten, twee mensen in plaats van vier in blok 2. In blok 6 is het verse gesprek voor thuis. De vijf controles blijven altijd. |
| M3 | **Iemand loopt achter** | nog bij de vorige stap | Stuur de helper. In blok 1: niets na tien minuten, dan meekijken bij de buur. In blok 3: neem een oefenplan. In blok 4: de kleinste versie nog eens halveren. |
| M4 | **Eén persoon neemt het over** | iemand vertelt lang over zijn eigen project | Bedank, vat samen in één zin, en geef het woord aan een ander. |
| M5 | **Een idee is persoonlijk of gevoelig** | een app voor medicatie, schulden, een ziek familielid, gegevens van klanten | Geen oordeel. "Dat is het vierde vinkje. Zoiets bouw je niet zelf als eerste project." Zoek samen een buur-idee zonder gevoelige gegevens, of geef een oefenplan. Verwijs door als er een vraag achter zit (onderaan). |
| M6 | **Gevoelige gegevens op een scherm** | een naam, een adres, een klantenlijst | Rustig: "Vervang dat even door voorbeelden: tent 1, tent 2, persoon A." Breng niemand in verlegenheid. |
| M7 | **Een demo lukt niet** | je agent laadt traag, je pagina opent niet | Gebruik de twee demopagina's: die staan op je laptop en hebben geen internet nodig. Zeg gerust dat het live ook bij jou vastloopt. |
| M8 | **De limiet is bereikt** | de agent of assistent vraagt te wachten | Verder met de gratis route in een andere, gratis assistent, met het plan. Wie die al volgde: een tweede gratis assistent. Of samenwerken met de buur. Het plan en de bestanden zijn niet weg. |
| M9 | **De bouwagent werkt niet** | instapopdracht niet gedaan, geen toegang tot de bouwagent, een foutmelding | De helper kijkt tijdens blok 1 en de pauze, met de spiekkaart. Lukt het na de pauze niet, dan volgt die persoon de gratis route. Niet installeren in de zaal (G13). |
| M10 | **Een idee is te groot** | "een app voor heel onze club, met inloggen en betalingen" | "Wat is het kleinste stukje dat volgende week al nuttig is?" Betalingen en inloggen gaan naar "niet". |
| M11 | **Iemand heeft geen idee** | een leeg vak op de projectkaart | "Welk lijstje hou je op papier bij? Wat reken je telkens opnieuw uit?" Lukt het niet binnen twee minuten, geef dan een oefenplan. Dat is een volwaardige keuze. |
| M12 | **Het interview blijft duren** | na negen minuten nog geen plan | "Kies zelf voor wat nog open is, en schrijf nu het plan van één bladzijde." |
| M13 | **De agent vraagt iets wat niemand begrijpt** | vreemde woorden, een vraag om iets te installeren | "Leg in één zin uit wat je wil doen en wat er kan misgaan." Wil hij iets installeren of downloaden: "Doe het zonder iets te installeren. Kies een eenvoudigere manier." |
| M14 | **Het loopt vast** | na drie pogingen is het erger dan ervoor | Dia 26: terug naar het opslagpunt, denkwerk vragen, een vers gesprek, kleiner maken. In die volgorde. |
| M15 | **Iemand klikt overal ja** | vragen verdwijnen zonder lezen, of de stand staat op automatisch | "Wat vroeg hij net?" Laat de stand terugzetten (spiekkaart). Kijk mee of hij in de juiste map werkt. |
| M16 | **Er is geen opslagpunt mogelijk** | Git staat niet op de laptop | Kopieer de projectmap en zet er een nummer achter. Gratis route: het bestand downloaden als versie-1, versie-2. Git installeren is voor thuis. |
| M17 | **Iemand is veel verder** | drie rondjes klaar terwijl anderen nog bouwen | De prompts voor wie verder staat. Of vraag of hij de pestkop wil zijn voor iemand anders. |
| M18 | **Iemand is ontgoocheld** | "Is dat alles?", "Het mijne doet bijna niets" | "Dat is de bedoeling: ze is klein en ze werkt." Leg het plan ernaast: haalt ze de kleinste versie? Wijs op "daarna". |
| M19 | **Iemand wil het meteen online zetten** | "Kan ik de link al doorsturen?" | Vandaag niet (G11). Eerst de vijf controles, thuis, met het privévenster. Wat de cursus daarover zegt, staat op de handout. |
| M20 | **Een laptop of idee van het werk** | een laptop met een label van de werkgever, een klantenbestand | Een bouwagent op een werklaptop mag niet zonder de ICT-dienst. Die persoon volgt de gratis route op een reservelaptop, met een idee van thuis. |

## 4. Grenzen

De grenzen volgen de veiligheidskaart van de cursus.

- **G1. Geen gevoelige gegevens in een tool.** Niet van deelnemers, niet van anderen, niet van jezelf.
- **G2. Geen medisch, financieel of juridisch advies.** Ook niet via een app die iemand bouwt of een AI-antwoord dat je samen bekijkt.
- **G3. Jij beslist, niet de AI.** Je toont nooit een resultaat als juist zonder het na te kijken of te zeggen dat dat moet.
- **G4. Geen herkenbare personen.** Geen foto's van deelnemers of anderen in een tool of een app.
- **G5. Geen reclame.** Claude Code en Codex noem je, want je werkt ermee. Je zegt niet welke beter is, je verkoopt geen abonnement, en je zegt altijd dat er een gratis route is.
- **G6. Geen beloftes over wat AI later kan.** Over de toekomst zeg je dat niemand het zeker weet.
- **G7. Geen gegevens van anderen in wat je bouwt.** In de sessie werkt iedereen met verzonnen voorbeelden: tent 1, tent 2, persoon A.
- **G8. Niets met geld, gezondheid, wachtwoorden of inloggen.** Geen betalingen, geen medische gegevens, geen geheime sleutels. Een rekenhulp met eigen schattingen, zoals een vakantie per dag, mag.
- **G9. Lesgever en helper typen, klikken en keuren niets goed** op het toestel van een deelnemer. Dat geldt zeker voor de vragen van de agent. Je leest mee; de deelnemer beslist.
- **G10. Een eigen, lege map, en de vraag-eerst-stand blijft aan.** Niemand zet hem uit, ook niet wie verder staat.
- **G11. In de sessie gaat niets online.** Geen link delen, geen pagina op het web zetten. Dat doe je thuis, na de vijf controles.
- **G12. Reservelaptops alleen voor de gratis route.** In een privévenster, zonder wachtwoord te bewaren, met afmelden op het einde. Daarna kijk je ze na: downloads, prullenbak en klembord leeg.
- **G13. Niemand installeert een bouwagent of koopt een abonnement in de zaal.** Dat gebeurt thuis, op de eigen laptop, nooit op die van het werk.

**Leeftijd.** Deze werkplaats is voor wie minstens [MIN_LEEFTIJD: 18] is, omdat een betaald abonnement en een van de bouwagenten dat vragen (toolbijlage).

**Doorverwijzen**

| Vraag of probleem | Waarheen |
| --- | --- |
| Gezondheid | de huisarts of apotheker |
| Geld, bank, oplichting | de eigen bank; bij doorgegeven kaartgegevens Card Stop, 078 170 170 |
| Een verdachte mail of sms | verdacht@safeonweb.be |
| Rechten, eigendom, privacyregels voor een vereniging of zaak | een juridische dienst, of wie er bij de organisatie verantwoordelijk is voor privacy |
| Bouwen op het werk | de eigen werkgever of de ICT-dienst |
| Verder leren met AI | [VOLGENDE_SESSIES] en de niveaucheck: [LINK_NIVEAUCHECK] |

## 5. Bronnen

De AI-cursus vind je op AI Ontcijferd (aiontcijferd.be). Alles wat je nodig hebt om de sessie te geven, staat ook in dit dossier.

- AI-cursus, editie 2027 (december 2026): Deel 3, Bouwen, volledig, met de bijlagen; Deel 1, hoofdstuk 3, het recept; Deel 2, hoofdstuk 2, de takenkaart; de veiligheidskaart; de Levende Toolgids 5.0, hoofdstukken 2, 3 en 6.
- De toolbijlage van dit pakket, met de spiekkaart en de peildatum.
- Eigen toevoegingen van dit pakket: de tabel met de vragen van de agent, "Waar staan de gegevens?", de kopie van de map als noodoplossing, en de twee demopagina's.

---
"Lesgeversdossier AI-werkplaats" door Duncan Panis, AI Ontcijferd (aiontcijferd.be),
gelicentieerd onder CC BY 4.0,
https://creativecommons.org/licenses/by/4.0/deed.nl
