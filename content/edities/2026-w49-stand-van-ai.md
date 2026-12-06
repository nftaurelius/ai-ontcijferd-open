---
titel: "Stand van AI — week 49, 2026"
week: 2026-w49
datum: 2026-12-04
status: klaar
labels: ["Burgers", "Lokale overheden", "Onderwijs", "Werk"]
---

## De week in één alinea
De Amerikaanse NSA vraagt om "onmiddellijk" te versnellen naar post-quantumcryptografie, versleuteling die ook toekomstige kwantumcomputers moet weerstaan. De aanleiding zijn ontdekkingen die AI-bedrijven in vertrouwen meldden, maar wat die inhouden, is niet bekend. Het Belgische CCB vraagt dringende actie, zonder paniek. Deelnemers aan een Amerikaanse meting van Epoch AI herkenden beelden van recente AI-modellen in 54 procent van de gevallen als AI, waar gokken 50 procent geeft. Mistral lanceert watermerken (onzichtbare herkenningssignalen) en metadata (extra gegevens in een bestand) om AI-uitvoer uit zijn eigen producten te herkennen. Dat werkt alleen voor uitvoer die Mistral zelf markeert. Het Kenniscentrum Data & Maatschappij zet praktische tools voor de AI Act (de Europese AI-wet) en voor AI-geletterdheid op een rij voor bedrijven. Een enquête in opdracht van een rekruteringsbedrijf zegt dat drie op de vier jobzoekers AI gebruiken. Google krijgt een nieuwe privacy-instelling.

## NSA: versnel nu naar post-quantumcryptografie, na ontdekkingen van AI-bedrijven
**Labels:** Lokale overheden, Werk, Burgers
**Hype-meter:** Terecht — onze inschatting, want aandacht meten we niet: koppen als "AI kraakt encryptie" gaan verder dan wat bekend is, maar de oproep om nu over te stappen raakt ook Vlaamse organisaties.

**Wat gebeurde er?** De Amerikaanse inlichtingendienst NSA vroeg op 2 december om [nu te versnellen naar post-quantumcryptografie](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/). Dat is versleuteling die ook bestand moet zijn tegen toekomstige kwantumcomputers. De oproep richt zich tot beheerders en leveranciers van Amerikaanse nationale veiligheidssystemen. De reden volgens de NSA: AI-bedrijven aan de frontier meldden de overheid in vertrouwen ontdekkingen die sommige versleuteling in gebruik raken. Welke bedrijven, welke ontdekkingen en welke versleuteling, zegt de NSA niet.

Dezelfde dag zeiden de NSA, het cyberagentschap CISA en het cyberkantoor van het Witte Huis samen dat die ontdekkingen ["geen onmiddellijke en wijdverspreide dreiging"](https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf) vormen. Acht techbedrijven, onder wie Amazon, Anthropic, Apple, Google, Microsoft en OpenAI, steunden de oproep in een [verklaring van twee zinnen](https://openai.com/index/joint-statement-post-quantum-cryptography). Twee dagen eerder publiceerde Anthropic [vier theoretische papers](https://www.techzine.eu/news/security/146175/anthropic-cracks-the-math-behind-pqc-but-practical-security-remains-intact/) over de wiskunde onder de nieuwe post-quantumstandaarden. Of de NSA daarop doelt, is niet bekend.

**Waarom doet het ertoe voor Vlaanderen?** Het Centrum voor Cybersecurity België (CCB) vroeg op 4 december [aandacht en dringende actie, zonder paniek](https://ccb.belgium.be/nl/news/voorbereiden-op-het-kwantumtijdperk-het-ccb-vraagt-aandacht-en-dringende-actie-zonder-paniek). Europa had al een tijdlijn: alle lidstaten [beginnen de overstap tegen eind 2026](https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography), dus deze maand. Kritieke infrastructuur moet uiterlijk eind 2030 over zijn.

Voor gemeenten en bedrijven begint zowel de NSA als het Britse NCSC bij een inventaris: weten waar versleuteling zit. Denk aan de website, de VPN, digitale handtekeningen en toestellen met eigen software. De haast komt van "nu verzamelen, later ontcijferen": wie vandaag versleutelde gegevens onderschept, kan ze misschien later openen. Dat telt voor gegevens die lang geheim moeten blijven, zoals dossiers van burgers. De oproepen richten zich tot organisaties en hun leveranciers, niet tot burgers.

<details><summary>Verdieping</summary>

- **Twee boodschappen op één dag.** Het persbericht van de NSA klinkt dringend. De gezamenlijke verklaring is [veel rustiger](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html). Volgens een geciteerde expert beantwoorden ze een andere vraag: hoe groot de dreiging vandaag is, en hoe snel je moet overstappen.
- **Wat de NSA concreet vraagt.** Inventariseren waar versleuteling en digitale handtekeningen zitten, en kwetsbare systemen opvolgen. Bij elke aankoop de nieuwe algoritmen eisen, en plannen voor toestellen die niet over kunnen. Firmware en ingebouwde beveiligingschips zijn het moeilijkst te vervangen. Een nieuwe deadline geeft de NSA niet.
- **Wat Anthropic vond.** Een intern Claude-model vond een kwantumaanval op bepaalde roosterproblemen. Dat is de wiskunde achter ML-KEM en ML-DSA, de post-quantumstandaarden van het Amerikaanse NIST uit 2024. Een groep van 21 onafhankelijke cryptografen noemt de nodige rekenkracht [galactisch](https://www.malwarebytes.com/nl/blog/ai/2026/12/can-ai-break-post-quantum-encryption-heres-what-anthropic-found). De aanval is dus niet uitvoerbaar. Huidige versleuteling zoals RSA is voor een kwantumcomputer [veel makkelijker te kraken](https://mezha.ua/en/news/claude-quantum-cryprography-attack-317735/) dan de nieuwe standaarden. De overstap blijft dus het advies.
- **Andere landen.** Het Britse NCSC [houdt zijn advies ongewijzigd](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html): plannen tegen 2028, de belangrijkste systemen tegen 2031, alles tegen 2035. Australië vraagt om te versnellen waar het risico hoog is.
- **Wat we niet weten.** Welke bedrijven iets meldden, wat ze vonden en welke versleuteling geraakt is. Cloudflare-topman Matthew Prince zegt dat zijn bedrijf ingelicht is en dat het [om iets anders gaat](https://mspbusiness.com/security-en-privacy/nsa-wil-versnelde-overstap-op-post-quantumcryptografie-na-ontdekkingen-door-ai/) dan de papers van Anthropic. Geruchten dat RSA-2048 gekraakt is, zijn niet bevestigd.
- **Bronnen.** De oproep zelf staat in primaire bronnen van de NSA en de Amerikaanse overheid. Wat AI-bedrijven ontdekten, kan niemand buiten de overheid en die bedrijven nagaan.
- **Over onze eigen werkwijze.** Dit stuk is geschreven met Claude, een model van Anthropic, dat zelf in dit verhaal voorkomt. Daarom steunen de beweringen over Anthropic op onafhankelijke cryptografen en media, niet op Anthropic zelf.

</details>

<!-- NAKIJKEN: (1) De CCB-pagina kon niet rechtstreeks geopend worden; de titel en de zin over de eerste beoordeling van de Cryptography Incident Review Group komen uit de zoekweergave van ccb.belgium.be. Lees de pagina zelf na op eventuele stappen voor Belgische organisaties. (2) De verklaring van de bedrijven: OpenAI en alle media noemen acht ondertekenaars; een opgeslagen kopie van de pagina van Anthropic noemde ook Meta. Controleer op anthropic.com. (3) De uitspraak van Prince komt uit MSP Business; The Hacker News citeert hem anders ("Yes, it's a big deal"). (4) De hype-stand "Terecht" is een voorstel van Claude, geen meting. -->

## Deelnemers aan Amerikaanse meting herkennen recente AI-beelden bijna niet meer
**Labels:** Burgers, Onderwijs
**Hype-meter:** Onderschat — onze inschatting, want aandacht meten we niet: de uitkomst raakt hoe iedereen online beelden beoordeelt, al is de meting Amerikaans.

**Wat gebeurde er?** Proefpersonen herkenden slechts 54 procent van de AI-beelden van negen modellen uit 2025 of later als AI. Gokken geeft 50 procent. Dat blijkt uit een [meting van Epoch AI](https://epoch.ai/data-insights/ai-image-detection-accuracy) van 3 december onder 761 Amerikaanse volwassenen. Zij kozen bij elke foto tussen "echt" en "AI". Bij het oude Midjourney v1 (een beeldgenerator) was dat nog 72 procent.

**Waarom doet het ertoe voor Vlaanderen?** Voor burgers geldt: "het ziet er echt uit" zegt in deze meting weinig. Stel dat een opvallende foto rondgaat in een buurtgroep. Alleen kijken volstaat dan mogelijk niet. Voor het onderwijs heeft mediawijsheid die op oogopslag steunt weinig houvast in deze meting. Mogelijk wordt de herkomst van een beeld belangrijker dan hoe het eruitziet, maar dat toetst Epoch zelf niet. De deelnemers waren Amerikaans, niet Vlaams.

<details><summary>Verdieping</summary>

- **De cijfers.** Midjourney v1 en v5 werden 72 en 70 procent herkend, v6.1 (juli 2024) 60 procent. Voor de negen modellen sinds 2025 is dat samen 54 procent (1.592 van 2.922 beoordelingen). Het 90%-betrouwbaarheidsinterval (de bandbreedte waarin de echte waarde waarschijnlijk ligt) loopt van 53 tot 56 procent. De daling vóór 2025 is alleen binnen Midjourney gemeten.
- **Wat de test meet.** Eén beslissing per beeld, op tien onderwerpen als dieren, architectuur en portretten. Echte foto's werden in 54 procent van de gevallen juist als echt herkend. Zelfverzekerde antwoorden waren iets vaker juist (57 procent, tegenover 53 procent bij weinig zekerheid).
- **Wat de test niet meet.** De deelnemers zijn geen representatieve steekproef: 53 procent hogeropgeleid tegenover 34 procent in de Amerikaanse bevolking. De AI-beelden kwamen uit één beschrijving, zonder bijsturing of selectie, en metadata was verwijderd. Andere onderwerpen of werkwijzen kunnen andere uitkomsten geven.
- **Onzekerheid.** Per model gaat het om enkele honderden beoordelingen, dus de marges zijn breed. De meeste verschillen tussen recente modellen vallen daarbinnen.
- **Bronnen.** Dit steunt op één bron, Epoch zelf. Een onafhankelijke herhaling ontbreekt.

</details>

## Mistral markeert AI-uitvoer uit zijn producten met watermerk en metadata
**Labels:** Onderwijs, Lokale overheden, Burgers
**Hype-meter:** Terecht — onze inschatting, want aandacht meten we niet: een nuttige maar begrensde stap, want herkennen lukt alleen voor uitvoer die Mistral zelf markeert.

**Wat gebeurde er?** Mistral [kondigde op 2 december aan](https://mistral.ai/news/content-authenticity/) dat zijn producten AI-uitvoer markeren en detecteren. Dat gebeurt met een onzichtbaar watermerk (een statistisch signaal in de uitvoer zelf). Daarnaast komt er C2PA-metadata (een open standaard met digitale handtekening en tijdstempel). Volgens Mistral staat markering in Vibe altijd aan, ook voor modellen van andere aanbieders die in Vibe draaien. In API (de koppeling waarmee je Mistral in eigen software gebruikt) en Studio staat ze volgens Mistral standaard uit en zet je haar zelf aan. Mistral publiceerde ook [onderzoek naar een nieuwe watermerkmethode voor tekst](https://mistral.ai/news/keyrings-textorca-watermark/).

**Waarom doet het ertoe voor Vlaanderen?** Voor scholen geldt: Mistrals detectie herkent alleen uitvoer die via zijn markering is gemarkeerd. Tekst uit diensten buiten Mistral-producten valt daarbuiten, net als uitvoer uit API of Studio als markering daar uit stond. Geen markering betekent dus niet dat een mens het schreef.

Voor lokale overheden en bedrijven hangt het af van de inzetvorm. In API en Studio kun je markering zelf aanzetten. Op Mistral Private Cloud loopt de uitrol volgens Mistral nog. Wie zelf host, moet sleutels en certificaten zelf beheren. Mistral zegt dat dit past bij regelgeving zoals de AI Act, maar dat is zijn eigen oordeel. Burgers kunnen bestanden controleren op mistral.ai/verify.

<details><summary>Verdieping</summary>

- **Fouten zijn mogelijk.** Mistral erkent dat detectie statistisch is. De detector kan gemarkeerde tekst missen (fout-negatief) of ongemarkeerde tekst ten onrechte als gemarkeerd aanmerken (fout-positief). Langere teksten werken beter. Is een deel van een document AI-tekst, dan kan volgens Mistral het hele document gemarkeerd worden. Wie er iets mee wil bewijzen, moet dus voorzichtig zijn.
- **Niet alles wordt gemarkeerd.** Sommige categorieën uitvoer blijven volgens Mistral om juridische of technische redenen onmarkeerd. In Vibe zijn OCR-modellen (tekstherkenning in scans) en spraaktranscriptiemodellen uitgezonderd.
- **Onderzoeksclaim.** Volgens de maker detecteren Keyrings en Keyrings + Copula (met detector TextOrca) 91 tot 95 procent van de gemarkeerde antwoorden. Dat is gemeten op 256 tokens (woordfragmenten) lange ML4-uitvoer (wat dat precies is, licht Mistral in de samenvatting niet toe). De vergelijking gebeurde bij gelijk verlies aan variatie tussen antwoorden, en Mistral zegt beter te scoren dan SynthID-Text, textGrain en TextSeal-2. De 0,1 procent is de ingestelde grens voor ongemarkeerde teksten die ten onrechte als gemarkeerd worden aangemerkt. Het is niet het aandeel fouten onder alle meldingen. Kwaliteit en agent-benchmarks (tests voor AI die zelfstandig taken uitvoert) zouden niet significant verschillen. Over herschreven of vertaalde tekst geven die cijfers geen uitsluitsel.
- **Bronnen.** Alles komt van Mistral zelf. Een onafhankelijke evaluatie ontbreekt.
- **Verband met de meting hierboven.** Als deelnemers recente AI-beelden nauwelijks herkennen, kan de herkomst belangrijker worden. Herkomstsporen werken alleen als de maker ze toevoegt.

</details>

<!-- NAKIJKEN: brontekst Keyrings was afgekapt; geen info over robuustheid na herschrijven, en "ML4" wordt niet uitgelegd. Nagekeken 6/12: Vibe altijd aan, API en Studio standaard uit, Private Cloud in uitrol, zelf hosten met eigen sleutels: klopt met Mistrals pagina. -->

## AI Act en AI-geletterdheid: drie praktische sessies uit Mechelen
**Labels:** Werk, Onderwijs
**Hype-meter:** Onderschat — onze inschatting, want aandacht meten we niet: gratis tools en een AI Act-checklist van een Vlaams kenniscentrum zijn direct bruikbaar voor Vlaamse werkgevers.

**Wat gebeurde er?** Het Kenniscentrum Data & Maatschappij publiceerde op 2 december een [terugblik](https://data-en-maatschappij.ai/nieuws/terugblik-flanders-ai-forum-2026-drie-verdiepende-sessies) op drie sessies op het Flanders AI Forum (20 oktober, Nekkerhal Mechelen). Ze gaan over medewerkers betrekken bij AI en over de AI Act toepassen via een checklist. De derde sessie gaat over AI-geletterdheid in het hele bedrijf (met VAIA). De presentaties zijn te downloaden.

**Waarom doet het ertoe voor Vlaanderen?** Werkgevers vinden gratis hulpmiddelen: de "Wat is jouw idee voor AI?"-tool en de GenAI Blind Spots-kaartenset om ideeën en blinde vlekken te vinden. Voor de AI Act zeggen de organisatoren dat de Digital Omnibus (zij leggen niet uit wat dat precies is) enkele deadlines voor hoogrisicosystemen opschuift. Dat zijn AI-toepassingen waarvoor de AI Act strengere eisen stelt. De basisverplichtingen blijven. Voor onderwijs is het verslag vooral een inspiratiebron: het richt zich op bedrijven en noemt scholen niet.

<details><summary>Verdieping</summary>

- **AI-geletterdheid** is de kennis om AI te begrijpen en verstandig te gebruiken. De sessie stelt dat een eenvormige aanpak zelden werkt. Verschillende functies vragen volgens het verslag andere kennis en andere leertrajecten.
- **Deadlines.** Welke deadlines precies zijn verschoven, vermeldt het verslag niet. Dat staat mogelijk in de presentatie. De uitleg en juridische status van de Digital Omnibus komen hier alleen van de organisatoren.
- **Beperking.** Dit is het verslag van de organisator over de eigen sessies. Een onafhankelijke beoordeling van de tools of de checklist ontbreekt. Het verslag zegt ook niet voor welke bedrijfsgrootte ze bedoeld zijn.

</details>

<!-- NAKIJKEN: de pdf-presentaties zelf niet beoordeeld; controleer welke AI Act-deadlines opgeschoven zijn en zoek een primaire beleidsbron voor uitleg en status van de Digital Omnibus en de definitie van hoogrisicosystemen. VAIA niet uitgeschreven in de bron. -->

## Drie op de vier jobzoekers gebruikt AI, volgens een enquête van een rekruteringsbedrijf
**Labels:** Werk
**Hype-meter:** Terecht — onze inschatting, want aandacht meten we niet: een bruikbaar signaal uit één enquête, maar zonder gecontroleerde methode geen bewijs van een trend.

**Wat gebeurde er?** [Data News meldt op 1 december](https://trends.knack.be/ondernemen/drie-op-de-vier-jobzoekers-gebruiken-ai-bij-het-solliciteren/) dat drie op de vier jobzoekers AI gebruiken bij hun zoektocht naar werk. Bij 35- tot 44-jarigen is dat 78 procent, bij 18- tot 24-jarigen 67 procent. De enquête is gemaakt in opdracht van rekruteringsbedrijf Accent.

**Waarom doet het ertoe voor Vlaanderen?** Voor werkgevers en HR-diensten is dit een momentopname uit één enquête. Er is geen eerdere meting genoemd, dus er volgt geen trend uit, en voor Vlaanderen is de uitkomst niet vastgesteld. Volgens de enquête lopen jongeren niet voorop. Hoeveel gewicht het cijfer verdient, hangt af van de methode en de representativiteit, en die zijn niet vastgesteld.

<details><summary>Verdieping</summary>

- **Wat we niet weten.** In de inleiding van het bericht staan geen steekproefgrootte, periode of regio. Ze zegt ook niet of het om Vlaamse jobzoekers gaat. "AI gebruiken" kan van eenmalig een brief laten schrijven tot dagelijks gebruik betekenen.
- **Het leeftijdsverschil.** 78 tegenover 67 procent kan echt zijn of ruis. Zonder steekproefgrootte is dat niet te beoordelen.
- **Bronnen.** Dit steunt op één bron en een opdrachtgever uit de rekrutering. Onafhankelijke bevestiging, bijvoorbeeld van een arbeidsmarktonderzoeker, ontbreekt.

</details>

<!-- NAKIJKEN: alleen de eerste alinea van het artikel lag voor; controleer het volledige artikel op methode, steekproef, periode en regio vóór publicatie. Hype-stand "Terecht" is voorlopig; heroverweeg na die controle. -->

## Google: nieuwe instelling om je activiteit uit AI-training te houden
**Labels:** Burgers, Bibliotheken
**Hype-meter:** Terecht — onze inschatting, want aandacht meten we niet: een kleine, nuttige instelling met beperkte impact.

**Wat gebeurde er?** Google kondigde op 30 november [een nieuwe instelling aan](https://blog.google/products-and-platforms/products/search/search-services-history-controls/). Je kunt Search Services History aan laten staan en toch weigeren dat je toekomstige activiteit in Google Search, Maps en Shopping dient om generatieve AI-modellen te trainen. Dat zijn systemen die tekst of beelden maken. De uitrol is wereldwijd "in de komende maanden".

**Waarom doet het ertoe voor Vlaanderen?** Burgers kunnen na de uitrol zelf kiezen op de pagina Search Services History. Bibliotheken en andere digitale hulppunten kunnen dit meenemen als tip. Google noemt geen datum voor België.

<details><summary>Verdieping</summary>

- **Wat het bericht niet zegt.** Het is niet duidelijk of de instelling standaard aan of uit staat. Het bericht gaat over toekomstige activiteit, niet over wat al verzameld is. Search, Maps en Shopping worden genoemd als voorbeelden ("including"), niet als volledige lijst.
- **Bronnen.** Dit is Googles eigen beschrijving (volgens de maker). Een onafhankelijke controle van hoe de instelling werkt, ontbreekt nog.

</details>

## Ruis van de week
Geen deze week.

## Woord van de week
**Watermerk (bij AI-tekst).** Een watermerk is een verborgen statistisch patroon in de woordkeuze van een AI. Lezers zien het niet, maar met een geheime sleutel is het te herkennen. Het zegt alleen iets over tekst van het systeem dat het patroon inbouwt, en nooit met zekerheid: fouten in beide richtingen zijn mogelijk. Een tekst zonder watermerk is dus niet automatisch door een mens geschreven.

## Mijn inschatting

**Over de waarschuwing van de NSA.** Volgens mij panikeren veel mensen harder dan nu nodig is. De Amerikaanse overheid zegt zelf dat er geen onmiddellijke, wijdverspreide dreiging is ([ONCD, NSA en CISA](https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf)). Toch neem ik het ernstig. AI-bedrijven stapten zelf naar de Amerikaanse overheid met ontdekkingen die bepaalde versleuteling raken. Welke bedrijven en welke versleuteling, is niet bekend. Dat RSA gekraakt zou zijn, de versleuteling waarop een groot deel van het internet steunt, is een gerucht en niet bevestigd. Dat de NSA er meteen een advies over uitstuurt, toont wel hoe ernstig de situatie is.

Ik denk dat ze op tijd aan de alarmbel trekken. De volledige overstap stond gepland tegen 2035, zowel in [Europa](https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography) als bij de NSA. Ik verwacht dat die planning flink vervroegd wordt. Nog geen reden tot paniek dus, maar in het tempo waarin AI vooruitgaat, kan dat snel veranderen.

Wat kun je doen? Als burger: blijf je toestellen, besturingssystemen, apps en browsers bijwerken zodra er een update is. Zo komt post-quantumversleuteling vanzelf bij jou terecht. Chrome en Firefox gebruiken ze nu al standaard voor beveiligde verbindingen ([Cloudflare](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/)).

Organisaties en bedrijven gaan best nu samenzitten met wie hun cyberveiligheid verzorgt. Breng je eigen situatie in kaart en stap zo snel mogelijk over. Ik houd er rekening mee dat 2027 het jaar wordt waarin de huidige versleuteling echt onder druk komt. Daarbij komt "nu verzamelen, later ontcijferen": kwaadwilligen verzamelen vandaag versleutelde gegevens die ze nog niet kunnen openen, in de hoop dat later wel te kunnen ([NSA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/)). Wees dus voorzichtig.

**Over de AI-beelden.** Ik zeg het al langer: dit is nog maar het begin. Hoe verder AI zich ontwikkelt, hoe meer deepfakes en onherkenbare beelden er zullen rondgaan. Het baart me zorgen dat mensen nu al moeite hebben om echt van AI te onderscheiden, al is het ook logisch. In mijn eigen omgeving zie ik hetzelfde als in deze meting: mensen kunnen echt en vals niet meer uit elkaar houden.

Dat gaat in de toekomst grote problemen geven. Daarom praten we er beter vandaag al over: welke regels en wetten hebben we nodig? Europa zette een eerste stap. Sinds 2 december moeten alle AI-generators op de Europese markt hun beelden, video, audio en tekst machineleesbaar markeren ([ons dossier](/plus/dossiers/2026-11-23-ai-act-2-december)).

**Over Mistral.** In een [vorige editie](/edities/2026-w45) schreef ik al dat AI-bedrijven watermerken beginnen toe te voegen. Ik kan niet anders zeggen dan dat dit een goede ontwikkeling is. Zulke markeringen maken duidelijk welke beelden door AI gemaakt zijn. Alleen werkt dat bij makers die markeren: een beeld zonder watermerk is daarom nog niet echt.

**Over het Flanders AI Forum.** Een goede zaak, maar er zouden al veel meer van zulke evenementen moeten zijn. Er zijn nu nog veel meer vragen dan antwoorden. En de antwoorden die er komen, blijven in een kleine bubbel van bedrijven die al met AI bezig zijn. Wil je AI breed laten ingang vinden en burgers erover opleiden, dan moeten zulke evenementen toegankelijker worden voor anderen.

**Over de jobzoekers.** Dat drie op de vier jobzoekers AI gebruiken, vind ik een normale evolutie. Wie vandaag werk zoekt, kan nog moeilijk om AI heen. Wat me wel verbaasde: het gebruik ligt het hoogst bij 35- tot 44-jarigen. Toch is ook dat logisch. Volgens een Amerikaanse enquête van Gartner gebruiken millennials generatieve AI het vaakst van alle generaties ([Gartner](https://www.gartner.com/en/newsroom/press-releases/2026-12-01-gartner--marketing-survey-finds-millennials-have-surpassed-gen-z-in-regular-ai-usage)), en die zitten precies in die leeftijdsgroep.

Een kanttekening: hoe je meet, maakt veel uit. Een representatieve Belgische bevraging van Partena Professional kwam begin dit jaar veel lager uit. Ongeveer één op zes werknemers had ooit AI gebruikt voor een cv, en wie jonger was dan 35 deed dat ongeveer dubbel zo vaak als wie ouder was ([Partena Professional](https://blog.forumforthefuture.be/nl/article/werkgevers-overschatten-massaal-ai-gebruik-bij-sollicitaties-amper-1-op-5-gebruikt-het/30635)).

**Over Google.** Opnieuw een goede ontwikkeling: mensen kunnen zelf beslissen of hun gegevens gebruikt worden om AI te trainen. Transparantie en soevereiniteit over je eigen gegevens zijn de toekomst.

## Zo is dit gemaakt

- AI-agents verzamelden en selecteerden het nieuws, schreven het concept en controleerden het. Schrijver: claude-sonnet-5-5 (anthropic); controle: gpt-6-astra (openai).
- De tegenspreker maakte 12 opmerking(en), waarvan 3 kritiek; kritieke punten zijn opgelost of geschrapt.
- Het onderwerp over post-quantumcryptografie voegde de eindredactie achteraf toe. Claude (anthropic) zocht de bronnen en schreef het. Anthropic komt zelf in dat verhaal voor; de tegenspreker controleerde dit onderwerp niet.
- Duncan Panis las alles na, paste aan waar nodig en schreef zelf "Mijn inschatting".
- Meer over onze werkwijze: [Zo werken we](/zo-werken-we).

## Bronnen
1. [NSA Advises Immediate Transition to Post-Quantum Cryptography to Protect National Security Systems](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), NSA
2. [Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities](https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf), ONCD, NSA en CISA
3. [Joint statement on transition to post-quantum cryptography](https://openai.com/index/joint-statement-post-quantum-cryptography), Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI en Oracle
4. [Voorbereiden op het kwantumtijdperk: het CCB vraagt aandacht en dringende actie, zonder paniek](https://ccb.belgium.be/nl/news/voorbereiden-op-het-kwantumtijdperk-het-ccb-vraagt-aandacht-en-dringende-actie-zonder-paniek), Centrum voor Cybersecurity België
5. [EU reinforces its cybersecurity with post-quantum cryptography](https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography), Europese Commissie
6. [Anthropic cracks the math behind PQC, but practical security remains intact](https://www.techzine.eu/news/security/146175/anthropic-cracks-the-math-behind-pqc-but-practical-security-remains-intact/), Techzine
7. [NSA urges immediate post-quantum shift after AI labs report cryptography breakthroughs](https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html), CSO Online
8. [NSA Urges Immediate Post-Quantum Migration After Undisclosed AI Cryptography Discoveries](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html), The Hacker News
9. [NSA wil versnelde overstap op post-quantumcryptografie na ontdekkingen door AI](https://mspbusiness.com/security-en-privacy/nsa-wil-versnelde-overstap-op-post-quantumcryptografie-na-ontdekkingen-door-ai/), MSP Business
10. [Can AI break post-quantum encryption? Here’s what Anthropic found](https://www.malwarebytes.com/nl/blog/ai/2026/12/can-ai-break-post-quantum-encryption-heres-what-anthropic-found), Malwarebytes
11. [Claude quantum cryptography attack](https://mezha.ua/en/news/claude-quantum-cryprography-attack-317735/), Mezha
12. [People spot AI-generated images from recent models 54% of the time, close to chance](https://epoch.ai/data-insights/ai-image-detection-accuracy), Epoch AI
13. [Engineering Content authenticity and detection tools for generative AI transparency](https://mistral.ai/news/content-authenticity/), Mistral AI
14. [Research Keyrings and TextOrca: a diversity-preserving, distortion-free watermark and a stronger detector](https://mistral.ai/news/keyrings-textorca-watermark/), Mistral AI
15. [Terugblik Flanders AI Forum 2026: drie verdiepende sessies](https://data-en-maatschappij.ai/nieuws/terugblik-flanders-ai-forum-2026-drie-verdiepende-sessies), Kenniscentrum Data & Maatschappij
16. [Drie op de vier jobzoekers gebruiken AI bij het solliciteren](https://trends.knack.be/ondernemen/drie-op-de-vier-jobzoekers-gebruiken-ai-bij-het-solliciteren/), Data News
17. [We're rolling out a new model training control for Search Services History](https://blog.google/products-and-platforms/products/search/search-services-history-controls/), Google

<!-- NAKIJKEN: niet opgenomen. K8 en K9 (De Standaard): betaalmuur, alleen kop beschikbaar. K12 (Grok 4.6): gepubliceerd 12 augustus 2026, buiten de periode 28/11 tot en met 04/12. K4 (post-quantum verklaring) is op vraag van Duncan alsnog als eerste onderwerp toegevoegd. K10 (OpenAI-standpunt over superintelligentie) en K11 (Voxtral Transcribe 3) uit selectie gevallen. K11 noemt 53 talen waaronder 22 officiële EU-talen, maar zegt in het beschikbare deel niet of Nederlands erbij zit, en rapporteert geen resultaten voor Vlaamse uitspraak. Overweeg K11 alsnog als de rest van de bron dit bevestigt. Maximaal twee Mistral-onderwerpen toegestaan; nu zijn K5 en K6 samengevoegd tot één. Hype-standen zijn redactionele inschattingen zonder meting van mediaaandacht; eindredactie moet ze bevestigen. -->
