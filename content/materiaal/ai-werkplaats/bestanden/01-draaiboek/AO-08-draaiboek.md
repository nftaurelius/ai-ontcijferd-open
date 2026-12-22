---
titel: Draaiboek AI-werkplaats
code: AO-08
onderdeel: draaiboek
pakket: "AI-werkplaats: zelf iets bouwen"
type: volledig
versie: 0.10
datum: 2026-12-22
licentie: CC BY 4.0
---

# Draaiboek AI-werkplaats

Drie uur, maximaal [MAX_WERKPLAATS: 12] deelnemers, elk op de eigen laptop. Deelnemers werken van het eerste kwartier met een bouwagent: Claude Code of Codex. Ze zien wat zo'n agent doet, maken een plan van één bladzijde voor iets dat ze zelf nodig hebben, en laten de kleinste nuttige versie bouwen. Die verbeteren ze in rondjes, en iemand anders test ze.

## In het kort

| | |
| --- | --- |
| **Niveau** | N3 · Power user |
| **Toegangslabel** | D · je eigen laptop, een betaald abonnement en vooraf geïnstalleerde software. Voor wie geen betaald abonnement heeft, is er de gratis route. |
| **Voorwaarde** | De instapopdracht is gedaan vóór [DEADLINE_INSTAPOPDRACHT] |
| **Meebrengen** | De laptop met lader, [ACCOUNT_NODIG], en een idee in één zin |
| **Zaalvorm** | Werkplaats in [ZAAL], maximaal [MAX_WERKPLAATS: 12] deelnemers, [AANTAL_LAPTOPS] reservelaptops voor de gratis route |
| **Duur** | [DUUR: 3 uur], met een pauze van 15 minuten; de variant van 2 uur 30 staat onderaan |
| **Lesgever en helper** | [LESGEVER] en [HELPER], ook bij een kleine groep |
| **Materiaal** | presentatie (02); instapopdracht, spiekkaart, projectkaart, gratis route, oefenplannen, handout, twee demopagina's (03); prompts (04); zelftoets en exitkaartje (06) |
| **Lees vooraf** | het lesgeversdossier, zeker "Claude Code en Codex, in gewone taal" en de grenzen (G1–G13), en de spiekkaart |

**De rol van deze sessie.** In N1 leerden deelnemers vertellen, in N2 zochten ze waarvoor. Hier maken ze iets dat blijft werken. Dat is geen nieuwe vaardigheid: het is het recept uit N1, in het groot. Vertellen wordt een plan, antwoorden een interview, bijsturen de rondjes, en nakijken het testen.

**Wat een geslaagde sessie is.** Elke deelnemer heeft een plan van één bladzijde, een kleinste versie die opent en iets doet, en minstens één rondje gedaan. Een afgewerkte app is geen doel. Zeg dat bij het begin, dan hoeft niemand zich te haasten.

**Alles gebeurt in de bouwagent.** De meeste deelnemers werken met Claude Code of Codex, in twee mappen: `proef` om de agent te leren kennen, en `mijn-project` voor hun eigen idee. Het zijn twee verschillende programma's met dezelfde manier van werken. Jij toont er één op je scherm. De spiekkaart zet ze naast elkaar, zodat iedereen meekan.

**De gratis route loopt ernaast.** Wie geen betaald abonnement heeft, of bij wie de bouwagent niet werkt, bouwt in de gewone assistent één pagina die niets onthoudt. Die persoon volgt dezelfde blokken, met het blad "De gratis route" naast zich. Dat blad zegt per blok wat er anders is. Zo hoef jij maar één les te geven.

## De vijf fasen

| Fase | Tijd | Blokken | De vraag of opdracht voor deelnemers |
| --- | --- | --- | --- |
| **Betrekken** | 0:00–0:20 | Welkom | Wat ergert je elke week? En wat is een bouwagent? |
| **Onderzoeken** | 0:20–0:45 | 1. Je bouwagent aan het werk | Geef hem één zin. Wat doet hij, wat vraagt hij, wat moet hij raden? |
| **Uitleggen** | 0:45–1:00 | 2. Wat zag je? | Vertel wat je zag. Daarna: hoe hij werkt, en begin bij het einde. |
| **Verdiepen** | 1:00–1:25 | 3. Je plan | Laat je interviewen, en schrap de helft. |
| *Pauze* | 1:25–1:40 | | |
| **Verdiepen** | 1:40–2:48 | 4. De kleinste versie; 5. Drie rondjes; 6. Maak het stuk | Bouw de kleinste versie, verbeter ze, laat ze testen. |
| **Evalueren** | 2:48–3:00 | 7. En nu verzorgen | Toets jezelf, kijk naar "klaar is", plan je volgende rondje. |

## Voorbereiding

### Vier weken vooraf

- [ ] De toolbijlage nagekeken, zeker de stappen om een bouwagent klaar te zetten. De instapopdracht hangt ervan af.
- [ ] [ZAAL] gereserveerd: tafels, een stopcontact per laptop, een scherm en stabiele wifi.
- [ ] Inschrijvingen open, maximaal [MAX_WERKPLAATS: 12], met de link naar de niveaucheck ([LINK_NIVEAUCHECK]). Bij de inschrijving kiest iedereen een route.
- [ ] [HELPER] gevraagd, iemand die zelf al iets bouwde. De helperfiche bezorgd.
- [ ] [LINK_PROMPTS] klaar: een pagina met de prompts uit map 04 en de oefenplannen, te openen zonder aanmelding.

### Drie weken vooraf

- [ ] De instapopdracht verstuurd met de bevestiging, met [DEADLINE_INSTAPOPDRACHT] een week voor de sessie.

### In de week voor de sessie

Reken de eerste keer op ongeveer zeven uur, de volgende keren op anderhalf uur.

- [ ] Nagegaan wie de instapopdracht deed. Wie vastzit, is geholpen of kiest de gratis route.
- [ ] De hele sessie zelf gedaan als deelnemer, met een eigen idee, in [TOOL_B] (prompts, "Zo bereid je het voor").
- [ ] Blok 1 ook gedaan in de andere bouwagent, zodat je beide schermen kent.
- [ ] De gratis route één keer gedaan in [TOOL_A], met een gratis account.
- [ ] De twee demopagina's geopend op de laptop waarmee je lesgeeft.
- [ ] De spiekkaart en de toolbijlage bijgewerkt, de peildatum aangepast.
- [ ] De presentatie doorlopen. Dia 9 ([LINK_PROMPTS]) en dia 35 ([VOLGENDE_SESSIES], [LINK_NIVEAUCHECK]) zijn ingevuld.

### Twee dagen vooraf: printen

- [ ] 15 spiekkaarten, A4: één per deelnemer, één voor jou, één voor de helper, één reserve.
- [ ] 14 projectkaarten, A4 dubbelzijdig.
- [ ] 6 bladen "De gratis route", A4.
- [ ] 14 handouts, A4 dubbelzijdig.
- [ ] 4 sets oefenplannen, A4.
- [ ] 14 zelftoetsen (A5, alleen de eerste bladzijde) en 14 exitkaartjes (A5).
- [ ] Voor jezelf: dit draaiboek, de prompts en "Wat kan mislopen" uit het lesgeversdossier. Voor de helper: de helperfiche.

### Op de dag

- [ ] Gebruik zelf je demo-account de laatste vijf uur zo weinig mogelijk: je limiet telt mee.
- [ ] De zaal is 20 minuten vroeger open. Wie er is, opent de bouwagent en doet de proef "dag wereld" opnieuw. Zo zie je problemen vóór het begin.
- [ ] Op elke plaats een spiekkaart, een projectkaart en een pen.
- [ ] Een flap of bord, met drie kolommen: "Dit deed hij", "Dit vroeg hij", "Dit moest hij raden".
- [ ] Je laptop met de presentatie, de twee demopagina's en je demo-account: geen persoonlijk account, meldingen uit.

## Verloop

| Tijd | Fase | Blok | Wat je doet | Wat deelnemers doen | Dia's | Als het misloopt |
| --- | --- | --- | --- | --- | --- | --- |
| 0:00–0:20 | Betrekken | **Welkom** | Bram, Claude Code en Codex, het idee, de afspraken | aanmelden, een idee en een cijfer opschrijven | 1–7 | M1, M9, M11, M20 |
| 0:20–0:45 | Onderzoeken | **1. Je bouwagent aan het werk** | meedoen op je scherm, rondlopen, weinig uitleggen | map en stand kiezen, een app uit één zin, noteren | 8–10 | M3, M8, M9, M13, M15 |
| 0:45–1:00 | Uitleggen | **2. Wat zag je?** | eerst de deelnemers; dan hoe hij werkt, en Brams plan | vertellen, vier vinkjes zetten | 11–15 | M4, M5, M10 |
| 1:00–1:25 | Verdiepen | **3. Je plan** | de interviewprompt tonen, rondlopen | nieuwe map, interview, de helft schrappen | 16–18 | M5, M6, M10, M11, M12 |
| 1:25–1:40 | | **Pauze** | nagaan wie overstapt naar de gratis route | | 19 | M9 |
| 1:40–2:10 | Verdiepen | **4. De kleinste versie** | de startzin tonen, rondlopen | voorstel lezen, bouwen, opslagpunt | 20–22 | M8, M13, M15, M16 |
| 2:10–2:35 | Verdiepen | **5. Drie rondjes** | het ritme tonen met de demo | vragen, proberen, zeggen, opslaan | 23–27 | M7, M14, M16, M17 |
| 2:35–2:48 | Verdiepen | **6. Maak het stuk** | de pestkop, het verse gesprek, de vijf controles | elkaars werk testen, de controles invullen | 28–31 | M2, M18, M19 |
| 2:48–3:00 | Evalueren | **7. En nu verzorgen** | zelftoets, "klaar is", vier weken | zichzelf toetsen, vergelijken, plannen | 32–37 | M2, M18 |

### Per blok

#### Welkom (20 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 4 | **Welkom.** Stel jezelf en de helper voor. Vraag: "Wie werkt met Claude Code? Wie met Codex? Wie volgt de gratis route?" Zet wie hetzelfde gebruikt naast elkaar. Zeg wat vandaag geslaagd is: een plan, een kleinste versie en één rondje. | laptop open, aanmelden, gaan zitten |
| 4 | **Bram.** Vertel het verhaal uit de cursus: veertig tenten, een schriftje, en elke zomer een groep zonder tent. Op een regenachtige zondag vertelde hij het aan zijn AI, en vier uur later stond er een pagina met een groene knop "kamp". "Het gekke is dat het gewoon het recept was." | luisteren |
| 6 | **Claude Code en Codex.** Toon je eigen bouwagent op het scherm. Wijs vier plekken aan: de map, het tekstvak, de stand, en waar hij toont wat hij doet. "Een gewone assistent praat met je. Een bouwagent werkt in een map op je computer." Leg niet meer uit: straks zien ze het zelf. | kijken, de vier plekken zoeken op de spiekkaart |
| 3 | **Jouw idee.** Iedereen schrijft het idee in één zin op de projectkaart, en een cijfer van 1 tot 5: "Hoe zeker ben je dat jij vandaag iets kunt maken dat werkt?" | schrijven |
| 3 | **Vier afspraken.** Geen gegevens van anderen. Niets met geld, gezondheid of wachtwoorden. De agent vraagt toestemming, en jij leest voor je ja zegt. Vandaag gaat niets online. | luisteren |

#### 1. Je bouwagent aan het werk (25 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 5 | **Openen.** Doe het samen, stap voor stap: open je bouwagent, kies de lege map `proef`, zet de vraag-eerst-stand aan. De helper kijkt bij iedereen of de stand juist staat. Bij wie het niet lukt: M9. | openen, map kiezen, stand nakijken |
| 10 | **Meteen beginnen.** "We doen eerst wat iedereen doet." Iedereen vraagt een app uit één zin. Zeg niet dat het tegenvalt. Komt er een vraag van de agent: "Lees ze. Begrijp je ze niet, vraag dan uitleg in één zin." | plakken, vragen lezen, ja of nee zeggen, de pagina openen |
| 5 | **De buur klikt.** Wissel van laptop. De buur probeert de pagina uit zonder uitleg, en zegt hardop wat hij ziet. | klikken, luisteren |
| 5 | "Schrijf op: wat deed hij in je map, wat vroeg hij, en welke drie dingen moest hij raden?" Laat iedereen de map ook eens gewoon openen op de computer. | in de map kijken, noteren |

#### 2. Wat zag je? (15 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 4 | **Eerst de deelnemers.** "Wat deed hij? Wat vroeg hij? Wat moest hij raden?" Schrijf hun woorden in de drie kolommen op de flap. Vul niets aan. | vertellen |
| 4 | **Hoe hij werkt.** Neem de eerste twee kolommen. Hij maakt bestanden in jouw map, probeert ze uit en herstelt zijn fouten. Hij vraagt toestemming, en die vraag is jouw rem. Daarom drie dingen: een eigen map, de vraag-eerst-stand, en eerst een plan. | herkennen |
| 5 | **Begin bij het einde.** Neem de derde kolom: "Al deze dingen wist jij wel, maar hij niet." Toon het plan van Bram. Sta stil bij twee regels: de **kleinste nuttige versie** en **niet**. | kijken, herkennen |
| 2 | **Vier vinkjes.** Het ergert je elke week, jij bent de eerste gebruiker, het past in één zin, en er zit niets gevoeligs in. Minder dan vier? Dan wordt het idee kleiner of anders. | vier vinkjes zetten |

#### 3. Je plan (25 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 3 | **Een nieuwe map.** Eén project, één map: iedereen opent `mijn-project` in de bouwagent, en kijkt opnieuw na of de vraag-eerst-stand aanstaat. Toon de interviewprompt. "Antwoord zoals aan een vakman die bij je aan tafel zit." | map kiezen, stand nakijken, plakken |
| 13 | Iedereen laat zich interviewen, tot er een plan van één bladzijde is. Zeg na negen minuten: "Vraag nu het plan." Wie geen idee heeft, neemt een oefenplan (M11). | antwoorden |
| 5 | **Schrap de helft.** "Alles wat volgende week nog niet nodig is, gaat naar 'daarna'." Dan laten ze het plan als bestand in de map bewaren. | schrappen, het plan bewaren |
| 4 | **Lees voor.** Iedereen leest "klaar is" en de kleinste versie voor aan de buur. De buur vraagt één ding: "En wat moet het níét kunnen?" | voorlezen, overnemen op de projectkaart |

#### Pauze (15 minuten)

Loop met de helper rond. Beslis samen wie overstapt naar de gratis route: wie zijn bouwagent nu nog niet open heeft, begint er na de pauze niet meer aan.

#### 4. De kleinste versie (30 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 6 | **Eerst een voorstel.** Iedereen plakt de startzin. Lees samen één voorstel van een vrijwilliger. "Snap je het? Vraag anders: leg het uit alsof ik twaalf ben." Vraag ook: "Waar staan mijn gegevens?" | plakken, het voorstel lezen, akkoord geven |
| 17 | **Bouwen.** De agent werkt en stelt vragen. Ze herkennen dit uit blok 1. Zeg: "Terwijl hij werkt, schrijf je op wat je straks als eerste probeert." | vragen lezen, ja of nee zeggen, de pagina openen |
| 5 | **Opslagpunt.** Zodra het opent en één ding doet: "Dit werkt. Maak een opslagpunt." Leg het uit met het computerspel: voor je het kasteel binnengaat, sla je op. | opslaan, afvinken |
| 2 | Speling. Wie klaar is, begint aan het eerste rondje. | |

#### 5. Drie rondjes (25 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 4 | **Het ritme.** Open demo 1, de kleinste versie van Bram. Leen een tent uit, ververs de pagina: alles is weg. "Wat zeg ik nu?" Laat de zaal de zin maken: wat deed ik, wat zag ik. Open demo 2: hetzelfde na drie rondjes. | kijken, de zin zoeken |
| 17 | Iedereen doet rondjes: één ding vragen, proberen, zeggen wat je ziet, opslagpunt. Hoor je "het werkt niet", vraag dan: "Wat deed je, en wat zag je?" Loopt iemand vast, toon dan dia 26. | drie rondjes, of zoveel als lukt |
| 2 | **Het bouwdagboek.** Iedereen vraagt een bestand met de afspraken en de stand van zaken. | vragen |
| 2 | Speling. Iedereen maakt nog een opslagpunt vóór het testen. | |

#### 6. Maak het stuk (13 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 5 | **De buur is de pestkop.** Wissel van laptop. Zonder uitleg, en alleen op de pagina zelf. De maker zwijgt en noteert waar de buur stokt. Lege vakken, een datum in het verleden, drie keer snel klikken. | testen, zwijgen, noteren |
| 4 | **Een vers gesprek pest mee.** Toon de testprompt. Iedereen plakt hem in een nieuw gesprek en leest alleen het ernstigste punt. Herstellen doe je thuis. | plakken, lezen, noteren |
| 4 | **Vijf controles.** Overloop ze één voor één. Iedereen vult ze in op de projectkaart. "Kun je er één niet beantwoorden, deel het dan nog niet." Eindig met wanneer je beter niet bouwt. | invullen |

#### 7. En nu verzorgen (12 minuten)

| Minuten | Wat je doet | Wat deelnemers doen |
| --- | --- | --- |
| 3 | **Zelftoets.** Iedereen vult hem alleen in. Lees de juiste antwoorden met de uitleg voor. Geen handen. | invullen, zelf nakijken |
| 2 | **"Klaar is".** Iedereen leest die regel van het plan opnieuw. Haalt de kleinste versie ze al? En welk cijfer geef je jezelf nu? | vergelijken |
| 3 | **Vier weken.** Eén uur per week, telkens één rondje, en na vier weken gebruikt één ander persoon het. Iedereen zet het eerste uur in de agenda. Noem [VOLGENDE_SESSIES]. | plannen |
| 4 | **Exitkaartje en afsluiten.** Vraag de agent het bouwdagboek bij te werken. Wie een reservelaptop had, stuurt zijn bestand naar zichzelf en meldt zich af. Deel de handout uit. | invullen, afsluiten |

## Variant van 2 uur 30

| Fase | Tijd | Wat verandert |
| --- | --- | --- |
| Betrekken | 0:00–0:16 | Bram in 2 minuten; de afspraken samen met het idee in 4. |
| Onderzoeken | 0:16–0:36 | Blok 1 in 20 minuten, zonder de buur. |
| Uitleggen | 0:36–0:48 | 12 minuten: twee mensen vertellen in plaats van vier. |
| Verdiepen | 0:48–1:08 | Blok 3 in 20 minuten: het interview stopt na 9 minuten. |
| *Pauze* | 1:08–1:18 | 10 minuten. |
| Verdiepen | 1:18–2:18 | Blok 4 in 28 minuten, zonder speling. Blok 5 in 20, met één of twee rondjes. Blok 6 in 12, met de buur en de vijf controles; het verse gesprek is voor thuis. |
| Evalueren | 2:18–2:30 | Ongewijzigd. |

## De gratis versie voor een hele groep

Wil je de sessie geven zonder betaalde abonnementen, dan kan dat met hetzelfde pakket. De sessie heeft dan toegangslabel C, en niemand hoeft iets te installeren.

- **Iedereen** volgt het blad "De gratis route". Print er één per deelnemer; de spiekkaart valt weg.
- **De instapopdracht:** alleen stap 3 en 4.
- **Welkom:** toon Claude Code of Codex toch zes minuten op jouw scherm. Zo weten deelnemers wat de volgende stap is.
- **Blok 1 en 2:** dezelfde proef in de gewone assistent. De flap krijgt één kolom: "Dit moest hij raden". Sla dia 8 en 12 over.
- **Blok 4:** neemt meestal minder tijd. Geef de winst aan blok 5.
- **Ideeën:** alleen wat op één pagina past en niets hoeft te onthouden, zoals oefenplan A en B.

## Kernzinnen

- **Welkom:** "Een mail is klaar als je hem verstuurt. Wat je bouwt, begint dan pas."
- **Welkom, de bouwagent:** "Een gewone assistent praat met je. Een bouwagent werkt in een map op je computer."
- **1. Aan het werk:** "Wat hij niet ziet, kan hij niet stukmaken."
- **2. Wat zag je?** "Beschrijf eerst hoe het eruitziet als het af is. Dan weet je AI waar hij naartoe bouwt, en jij wanneer je kunt stoppen."
- **3. Je plan:** "Elke functie die je niet bouwt, kan niet stuk."
- **4. De kleinste versie:** "Zo klein dat ze vandaag nog werkt."
- **5. Drie rondjes:** "Zeg wat je ziet, niet wat je denkt dat er fout is."
- **5. Vastlopen:** "Vastlopen is geen teken dat je het niet kunt. Het is een teken dat je een opslagpunt te ver bent."
- **6. Maak het stuk:** "Je AI zegt dat het werkt. Jij bent degene die het moet weten."
- **7. En nu verzorgen:** "Wil ik hier over een jaar nog voor zorgen?"

## Nummers in het lesgeversdossier

| Nr. | Wat kan mislopen | Nr. | Wat kan mislopen |
| --- | --- | --- | --- |
| M1 | De techniek werkt niet | M11 | Iemand heeft geen idee |
| M2 | Een blok loopt uit | M12 | Het interview blijft duren |
| M3 | Iemand loopt achter | M13 | De agent vraagt iets wat niemand begrijpt |
| M4 | Eén persoon neemt het over | M14 | Het loopt vast |
| M5 | Een idee is persoonlijk of gevoelig | M15 | Iemand klikt overal ja |
| M6 | Gevoelige gegevens op een scherm | M16 | Er is geen opslagpunt mogelijk |
| M7 | Een demo lukt niet | M17 | Iemand is veel verder |
| M8 | De limiet is bereikt | M18 | Iemand is ontgoocheld |
| M9 | De bouwagent werkt niet | M19 | Iemand wil het meteen online zetten |
| M10 | Een idee is te groot | M20 | Een laptop of idee van het werk |

**Grenzen:** G1 tot G6 zijn de vaste grenzen voor elk pakket. G7: geen gegevens van anderen in wat je bouwt. G8: niets met geld, gezondheid, wachtwoorden of inloggen. G9: lesgever en helper typen, klikken en keuren niets goed op het toestel van een deelnemer. G10: een eigen map, en de vraag-eerst-stand blijft aan. G11: in de sessie gaat niets online. G12: reservelaptops alleen voor de gratis route. G13: niemand installeert een bouwagent of koopt een abonnement in de zaal.

## Na afloop

- [ ] Elke reservelaptop nagekeken: niemand nog aangemeld, downloads, prullenbak en klembord leeg.
- [ ] Exitkaartjes verzamelen. Hou de contactstrookjes apart.
- [ ] Tel vraag 6 van het exitkaartje. Wie "de kleinste versie werkt" en "minstens één rondje" aankruiste, haalde het doel.
- [ ] Noteer per blok of de tijd klopte, zeker blok 1 en 4: hoeveel mensen hadden om 2:10 iets dat werkte?
- [ ] Noteer wie de gratis route volgde, en waarom. Dat bepaalt hoe je de instapopdracht de volgende keer verstuurt.
- [ ] Voeg nieuwe vragen toe aan de vragenbank, en nieuwe knoppen aan de spiekkaart.

---
"Draaiboek AI-werkplaats" door Duncan Panis, AI Ontcijferd (aiontcijferd.be),
gelicentieerd onder CC BY 4.0,
https://creativecommons.org/licenses/by/4.0/deed.nl
