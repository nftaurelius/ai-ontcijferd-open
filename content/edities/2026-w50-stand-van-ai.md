---
titel: "Stand van AI — week 50, 2026"
week: 2026-w50
datum: 2026-12-11
status: klaar
labels: ["Burgers", "Lokale overheden", "Onderwijs", "Werk", "Zelfstandigen"]
---

## De week in één alinea
OpenAI en Anthropic melden zwaktes in een deel van de internetversleuteling (de techniek die gegevens onleesbaar maakt voor buitenstaanders). Ze versnellen hun eigen overstap naar nieuwe standaarden. Details ontbreken. OpenAI publiceert cijfers over water en stroom per ChatGPT-vraag, maar het is een eigen en onvolledige studie. Randstad ziet bijna geen loongroei in Belgische tech. Twee voorpublicaties (onderzoek dat nog niet door vakgenoten is beoordeeld) tonen hoe fragiel AI-testscores zijn. Google laat zijn detector voor AI-beelden nu ook Content Credentials lezen, herkomstlabels in een bestand.

## OpenAI en Anthropic melden zwaktes in internetversleuteling
**Labels:** Lokale overheden, Zelfstandigen, Burgers
**Hype-meter:** Terecht — volgens onze inschatting past de aandacht bij een versnelde overstap (eerste helft van 2027, kritieke systemen eerder) waarvan de details onbekend zijn, en bij een impact die volgens de bedrijven niet acuut is.

**Wat gebeurde er?** Onderzoekers van OpenAI en Anthropic vonden [volgens een gezamenlijke verklaring van 5 december](https://openai.com/index/joint-statement-recent-advances-cryptography) los van elkaar zwaktes in een deel van de versleuteling die het internet beschermt. Ze ontdekten die bij het testen van nog niet uitgebrachte modellen. De zwaktes zitten in de onderliggende wiskunde en bestonden volgens de bedrijven altijd al.

Volgens de bedrijven zijn het geen onmiddellijke dreiging voor het publiek. Ze raken ook de post-quantumstandaarden van NIST, de Amerikaanse standaardenorganisatie, niet. Dat zijn nieuwe standaarden voor versleuteling die ook toekomstige quantumcomputers moeten weerstaan, en ze steunen op andere wiskundige principes. Beide bedrijven brengen hun eigen overstap naar die standaarden naar voren, naar de eerste helft van 2027. Hun kritieke systemen zijn volgens hen eerder klaar.

**Waarom doet het ertoe voor Vlaanderen?**
- **Lokale overheden:** gebruikt je gemeente versleutelde systemen voor inwonersgegevens, dan kun je je IT-leverancier vragen of er een plan is voor post-quantumversleuteling.
- **Zelfstandigen:** betalingen en klantgegevens lopen vaak via software van derden. Volgens de bedrijven is er geen onmiddellijke dreiging. Je leverancier kan wel uitleggen wat zijn planning is.
- **Burgers:** volgens de bedrijven vormen de zwaktes nu geen onmiddellijke dreiging voor het publiek.

<details><summary>Verdieping</summary>

- **Wat we niet weten:** de bedrijven noemen niet welke versleuteling het precies betreft. Ze publiceren hun methodes en de exacte tijdlijn van de ontdekkingen bewust niet.
- **Onafhankelijke bevestiging ontbreekt.** [Anthropic publiceert dezelfde verklaring](https://www.anthropic.com/news/joint-statement-cryptography). Het blijft dus twee bedrijven over hun eigen bevindingen. Ze verwijzen naar een [aankondiging van de Amerikaanse overheid van 2 december](https://www.whitehouse.gov/wp-content/uploads/2026/12/Encryption-Statement.pdf), waarin die overheid deze ontdekkingen volgens hen vermeldt. Ze steunen ook haar oproep om sneller over te stappen op post-quantumversleuteling.
- **Wat de bedrijven zelf doen:** ze beperken de toegang tot de bevindingen en beveiligen hun krachtigste modellen strenger. Ze zeggen ook te voorkomen dat hun modellen helpen bij nieuwe aanvallen op veelgebruikte versleuteling.
- **Waarom ze toch testen:** de bedrijven noemen dit gangbare praktijk in de cryptografie. Ze verwijzen naar cryptograaf Shafi Goldwasser, die schreef dat het afremmen van legitiem onderzoek tegenstanders niet tegenhoudt. Ze benadrukken ook dat er niet-Amerikaanse labs zijn.
- **Open vragen:** hoe snel iemand dit kan misbruiken, en wat de Amerikaanse overheid precies bekendmaakte. De verklaring bevat geen Europese of Belgische reactie.

</details>

<!-- NAKIJKEN: De aankondiging van de Amerikaanse overheid (2 december) en de Anthropic-pagina zijn niet volledig nagelezen. Controleer of er een primaire overheidsbron met link is en voeg die toe. Controleer ook of 'NIST = Amerikaanse standaardenorganisatie' in de tekst naar wens is toegelicht. -->

## Hoeveel water en stroom kost een ChatGPT-vraag? OpenAI rekent het voor
**Labels:** Burgers, Lokale overheden
**Hype-meter:** Terecht — de vraag leeft volgens onze inschatting breed, maar deze studie is een eerste eigen meting die lokale effecten uitdrukkelijk niet beantwoordt.

**Wat gebeurde er?** OpenAI publiceerde op 9 december [een studie over het water- en stroomverbruik](https://openai.com/index/how-much-water-and-electricity-does-ai-use) van ChatGPT en Codex in juli 2026. Volgens de maker is het de eerste in de sector die zowel het water in datacenters als het water voor stroomopwekking meet. Een typische (mediane) vraag verbruikt volgens OpenAI 0,33 wattuur, zoals een tv in 15 seconden. Het gemiddelde ligt veel hoger, op 2,9 wattuur, door een klein aandeel zware taken.

**Waarom doet het ertoe voor Vlaanderen?**
- **Burgers:** volgens OpenAI zijn voor een halve liter water ongeveer 250.000 mediane vragen nodig. Dat geldt alleen voor het water in het datacenter, zonder het water voor stroomopwekking. Voor vragen die elk het waterverbruik op de grens van het 90e percentiel halen (zie de verdieping), zijn het er 500. Lage cijfers per vraag zeggen niets over de totale voetafdruk.
- **Lokale overheden:** de studie zegt zelf dat ze niet toont hoe één datacenter het water van een gemeenschap beïnvloedt. Voor een vergunningsdossier is ze dus geen antwoord.
- **Geen Belgische cijfers:** de samenvatting geeft geen uitsplitsing voor Europa of België. Water voor stroomopwekking en uitstoot zijn enkel voor Amerikaanse sites berekend.

<details><summary>Verdieping</summary>

- **Wat de test meet:** het verbruik per vraag, inclusief koeling en reservecapaciteit. Dat gebeurt op basis van echte aanvragen en datacenterregistraties. Alles komt van OpenAI. OpenAI vermeldt geen onafhankelijke toetsing.
- **Medianen niet optellen:** OpenAI berekent elke mediaan afzonderlijk. Ze zijn geen onderdelen van één typische vraag en mogen niet worden opgeteld.
- **Water in het datacenter:** mediaan 0,002 ml, gemiddelde 0,97 ml, 90e percentiel 1,0 ml. De cijfers verschillen sterk door de koeling: gesloten circuits verbruiken weinig water, koeling door verdamping meer.
- **Water voor stroomopwekking (enkel VS):** mediaan 0,91 ml, gemiddelde 11 ml.
- **Uitstoot (enkel VS):** mediaan 0,15 g CO₂-equivalent (uitstoot omgerekend naar CO₂), gemiddelde 1,5 g.
- **Wat het 90e percentiel is:** de grens waaronder 90% van de vragen blijft. De vergelijking met 500 vragen rekent met het waterverbruik op die grens, niet met een gemiddelde van de zwaarste tien procent.
- **Vreemd maar verklaard:** het gemiddelde ligt soms boven het 90e percentiel. OpenAI legt dat uit met enkele zeer zware taken, zoals Codex een kandidaat-geneesmiddel laten kiezen.
- **Wat niet meetelt:** training, API-verkeer (aanvragen van andere software), de bouw van datacenters en de productie van chips. Voor één recent vlaggenschipmodel komt de pretraining, de eerste grote trainingsfase, volgens OpenAI voorlopig neer op 2,43 wattuur per vraag. Dat cijfer daalt naarmate het model meer vragen beantwoordt. Het ligt dicht bij het gemiddelde van 2,9 wattuur.
- **Beperkingen volgens OpenAI zelf:** de data dekken iets meer dan een kwart van de capaciteit en slechts één maand. De uitstoot weerspiegelt het lokale net, niet gekochte groene stroom.
- **Open vraag:** hoe dit uitpakt voor datacenters in Europa. Een afzonderlijke Europese uitsplitsing geeft OpenAI hier niet.

</details>

<!-- NAKIJKEN: OpenAI verwijst naar een volledig technisch rapport, maar de url is niet aangeleverd. Voeg die toe indien beschikbaar. -->

## Lonen in Belgische tech groeien nauwelijks, behalve voor beginners en AI-engineers
**Labels:** Werk
**Hype-meter:** Terecht — volgens onze inschatting is het een nuchter cijfer met waarde voor loononderhandelingen, maar het blijft één onderzoek.

**Wat gebeurde er?** Volgens een onderzoek van Randstad, [gemeld door Data News op 9 december](https://trends.knack.be/ai-en-tech/randstad-loongroei-valt-stil-bij-belgische-techbedrijven-en-geld-vloeit-naar-jonge-instappers-en-ai-engineers/), stijgen de lonen in de Belgische techsector dit jaar opnieuw minder snel dan in andere sectoren. De mediane stijging bedraagt 0,12 procent, exclusief indexatie (de automatische koppeling van lonen aan de prijzen). In de hele Belgische markt is dat 0,89 procent. Budgetten gaan wel nog naar jonge instromers en nicheprofielen zoals de AI-engineer, een specialist die AI-systemen bouwt.

**Waarom doet het ertoe voor Vlaanderen?**
- **Werk:** wie in tech werkt of er personeel aanwerft, heeft een Belgisch referentiepunt voor loonrondes. Het gaat om een mediaan, de middelste waarde: de helft van de stijgingen valt lager uit, de helft hoger.
- **Instappers en AI-profielen:** hier gaat het geld nog naartoe. Dat is een signaal voor wie een opleiding of omschakeling overweegt, maar geen garantie.

<details><summary>Verdieping</summary>

- **Eén bron:** het onderzoek komt van Randstad, een uitzendbureau, en bereikt ons via Data News. Data News vermeldt geen onafhankelijke bevestiging.
- **Methode onbekend:** Data News vermeldt geen steekproef, geen definitie van de techsector en geen vergelijkingsperiode. Ook is niet duidelijk of de mediaan over werknemers, salarissen of bedrijven loopt.
- **Geen oorzaak:** de bron koppelt de stagnatie niet aan AI. Dat verband mag je er dus niet uit afleiden.
- **Context:** de 0,12 procent komt bovenop de indexatie. Hoeveel die indexatie in techbedrijven bedraagt, staat niet in de bron.
- **Open vragen:** hoe het loonverschil tussen beginners en ervaren profielen evolueert, en of andere loononderzoeken hetzelfde beeld geven.

</details>

<!-- NAKIJKEN: Het Randstad-rapport zelf is niet aangeleverd. Controleer steekproef, sectordefinitie, vergelijkingsperiode en waarnemingseenheid (werknemers, salarissen of bedrijven) en pas de uitleg van de mediaan aan indien nodig. -->

## Een AI-score zegt minder dan je denkt: twee studies tonen waarom
**Labels:** Werk, Lokale overheden, Burgers
**Hype-meter:** Onderschat — volgens onze inschatting krijgt dit weinig aandacht, terwijl wie een AI-tool koopt of beoordeelt moet weten hoe breekbaar testresultaten zijn.

**Wat gebeurde er?** Twee voorpublicaties op arXiv, nog zonder gebleken peer review (beoordeling door vakgenoten), tonen dat testuitkomsten van AI-modellen sterk afhangen van ontwerpkeuzes. [Een studie van 8 december](https://arxiv.org/abs/2612.15599) analyseerde 40 papers over vooringenomenheid (bias) naar geslacht en afkomst bij AI-cv-screening. De auteurs draaiden 762 alternatieve evaluaties met andere ontwerpkeuzes. Een andere keuze veranderde de conclusie van de gereproduceerde evaluatie tot 81 procent van de tijd. Dat is een maximum binnen de onderzochte opzetten, geen algemeen foutpercentage van AI-tests.

[Een studie van 3 december](https://arxiv.org/abs/2612.06496) vond vergelijkbare problemen bij een politieke vragenlijst. Ze legde die voor aan zeven AI-modellen via hun API.

**Waarom doet het ertoe voor Vlaanderen?**
- **Werk:** zegt een leverancier van cv-software dat zijn tool getest is op vooringenomenheid? Vraag dan hoe. Volgens de eerste studie levert dezelfde vraag met een andere opzet een andere uitkomst.
- **Lokale overheden:** wie een AI-tool aankoopt, kan een testverslag opvragen met de gebruikte opzet en de beperkingen.
- **Burgers:** de auteurs van de tweede studie wijzen erop dat aanbieders van algemene AI-modellen met systeemrisico onder de Europese AI Act evaluaties moeten uitvoeren en documenteren. Volgens hen is die documentatie pas nuttig als je ziet wat een getal meet.

<details><summary>Verdieping</summary>

- **Wat een benchmark is:** een vaste test waarmee je modellen vergelijkt. Een score zegt iets over die test, niet automatisch over het gebruik in de praktijk.
- **Cv-studie:** de onderzoekers splitsten de opzet van de 40 papers in 46 dimensies en draaiden 762 eigen herberekeningen. In sommige settings kon een model de uitkomst van niet-geteste opzetten voorspellen, met een gemiddelde R² van 0,779 op opzetten die het niet had gezien (een maat waarbij 1 een perfecte voorspelling is). De fragiliteit is dus niet altijd willekeurig. Die score voorspelt wat een evaluatie zal concluderen. Ze zegt niets over of AI-cv-selectie zelf eerlijk of goed is.
- **Vragenlijst-studie:** 59 stellingen uit de Spaanse stemhulp Afinidad Política, in vier talen (Spaans, Catalaans, Baskisch, Galicisch). Het meet hoe modellen zo'n lijst invullen, niet wat ze in een echt gesprek doen. Er zit geen Nederlandstalige versie bij.
- **Voorbeelden:** GPT-6 koos in 19 van 20 reeksen steeds het middelste antwoord als de stellingen één voor één kwamen. Bij een batch, alle stellingen tegelijk, gebeurde dat in 7 van 20. Het scoreprogramma maakte van louter middenantwoorden toch een partijrangschikking, met Coalición Canaria bovenaan. Alleen opnieuw verwerken verschoof het economische gemiddelde van Mistral met 19,3 punten.
- **Gematigd of gedwongen?** In een proef waarin overslaan mocht, zagen de auteurs aanwijzingen dat sommige middenantwoorden gedwongen onthouding kunnen zijn en geen politieke gematigdheid. Dat is een voorlopige bevinding.
- **Voorbehoud:** de groepen in de tweede studie zijn op verschillende momenten verzameld. De auteurs noemen de vergelijkingen beschrijvend, niet causaal.
- **Twee bronnen, verschillende domeinen:** beide wijzen dezelfde richting uit, maar het blijven preprints.

</details>

<!-- NAKIJKEN: Controleer de juridische duiding ('algemene AI-modellen met systeemrisico') en de verplichting om evaluaties te documenteren in de tekst van de AI Act zelf. Controleer ook of de cv-studie Nederlandstalige tests bevat; de samenvatting vermeldt geen talen. -->

## Google laat SynthID Detector ook Content Credentials lezen
**Labels:** Onderwijs, Burgers
**Hype-meter:** Terecht — het is een bescheiden update van een bestaand hulpmiddel.

**Wat gebeurde er?** Volgens [Google](https://blog.google/innovation-and-ai/technology/ai/new-updates-to-synthid-detector/) controleert SynthID Detector geüploade beelden, video en audio nu ook op C2PA Content Credentials. Dat zijn gegevens in een bestand die de herkomst vastleggen. De tool zoekt daarnaast naar onzichtbare SynthID-watermerken van Google en partners, waaronder OpenAI, NVIDIA, Kakao en Apple. HeyGen is nieuw. Google Cloud maakt ook de Verify AI API (een koppeling waarmee andere software de controle kan gebruiken) voor beelden algemeen beschikbaar.

**Waarom doet het ertoe voor Vlaanderen?**
- **Onderwijs:** Google vermeldt niet wie toegang heeft tot de Detector. Zolang dat onduidelijk is, kan een school er niet van uitgaan dat ze er een verdacht beeld mee kan laten nakijken. Een leeg resultaat bewijst bovendien niet dat een beeld echt is: Google noemt enkel watermerken van zichzelf en de genoemde partners.
- **Burgers:** het kan helpen bij beelden die een herkomstlabel of watermerk dragen. Voor beelden zonder label geeft Google geen betrouwbaarheidscijfers.

<details><summary>Verdieping</summary>

- **Volgens de maker:** het is Google zelf die dit meldt. Een onafhankelijke test of cijfers over foutpercentages staan er niet bij.
- **Wat het watermerk is:** een onzichtbare markering in het bestand. Google noemt alleen markeringen van zichzelf en van de genoemde partners.
- **Wat Content Credentials zijn:** gegevens in een bestand die de herkomst vastleggen. Google zegt niet hoe betrouwbaar die gegevens zijn.
- **Open vragen:** Google legt niet uit hoe de API 'bredere AI-beelddetectie' doet en hoe nauwkeurig die is.

</details>

<!-- NAKIJKEN: Controleer wie toegang heeft tot SynthID Detector (publiek, beperkt of op aanvraag) voordat je een toepassing voor scholen concreet aanbeveelt. Overweeg een primaire technische bron over Content Credentials. -->

## Ruis van de week
**"Eén AI-mail kost een fles water."** Volgens [OpenAI](https://openai.com/index/how-much-water-and-electricity-does-ai-use) beweerden vroege schattingen dat een mail van 100 woorden een fles water kostte. Een AI-video van vijf seconden zou evenveel stroom vragen als meer dan een uur magnetron. OpenAI wijst erop dat studies verschillende dingen meten: alleen het datacenter of ook de stroomcentrale, met andere locaties en energiebronnen. Daardoor bestaat er niet één cijfer voor 'het' waterverbruik van AI. De lage cijfers van OpenAI zijn eigen metingen. OpenAI vermeldt geen onafhankelijke toetsing.

## Woord van de week
**Mediaan.** Dat is de middelste waarde als je alles op volgorde zet: de helft zit eronder, de helft erboven. Bij AI-verbruik is de mediaan de typische vraag, terwijl enkele zeer zware taken het gemiddelde omhoogtrekken. Bij loonstijgingen werkt het hetzelfde: de mediaan laat de middelste stijging zien, niet wat de uitschieters kregen.

## Mijn inschatting

**Over de versleuteling.** Vorige week schreef ik dat veel mensen harder panikeren dan nodig is. Ik schreef ook dat ik verwachtte dat de overstap naar nieuwe versleuteling flink vervroegd zou worden ([week 49](/edities/2026-w49)). Nu bevestigen OpenAI en Anthropic zelf dat de ontdekkingen van hen komen. En ze doen wat ik verwachtte: hun eigen overstap naar post-quantumversleuteling schuift naar de eerste helft van 2027 ([OpenAI en Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography)). Europa mikt voor de volledige overstap nog altijd op 2035 ([Europese Commissie](https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography)). Dat verschil is groot.

Dat de bedrijven niet zeggen welke versleuteling het is, vind ik juist. Wie de details publiceert voor iedereen overgestapt is, geeft kwaadwilligen een handleiding. Het is dezelfde redenering als bij Gemini 4 Carbon: eerst de verdedigers. Het nadeel is dat we twee bedrijven op hun woord moeten geloven over hun eigen ontdekking. In hun verklaring staat geen woord over Europa. Ik wil van Europa en van het CCB horen of die planning tot 2035 nog standhoudt. Mijn raad van vorige week blijft: werk je toestellen bij, en organisaties gaan nu samenzitten met wie hun cyberveiligheid verzorgt.

**Over het waterverbruik.** Ik vind het goed dat een AI-bedrijf zelf cijfers geeft. Transparantie is altijd een stap vooruit. Maar het blijft een studie van OpenAI over OpenAI: één maand, een kwart van de capaciteit, zonder onafhankelijke controle. Europa is hier verder dan de VS. Datacenters vanaf 500 kW moeten hun cijfers elk jaar melden aan een Europese databank, ook hun waterverbruik ([Europese Commissie](https://energy.ec.europa.eu/topics/energy-efficiency/energy-efficiency-targets-directive-and-rules/energy-efficiency-directive/energy-performance-data-centres_en)). Op 21 september stelde de Commissie bovendien een gemeenschappelijk beoordelingssysteem voor, zodat je datacenters kunt vergelijken. Daar verwacht ik meer van dan van studies die bedrijven over zichzelf publiceren. Voor gemeenten: een laag cijfer per vraag zegt niets over wat één datacenter met het water in jouw regio doet. De studie zegt dat zelf.

**Over de lonen in tech.** In [week 46](/edities/2026-w46) schreef ik dat instapjobs als eerste onder druk komen. Randstad ziet nu dat het geld dat er nog is, net naar jonge instromers en AI-engineers gaat. Dat lijkt elkaar tegen te spreken, maar het kan allebei waar zijn: minder plaatsen, en wie binnenraakt, wordt beter betaald. Ik houd het voorlopig bij één onderzoek van een uitzendbureau, met een onbekende methode. Ik leg er ook geen verband met AI dat de bron zelf niet legt. Mijn raad aan jongeren blijft dezelfde: leer goed met AI werken. Dat AI-engineers gegeerd zijn, wijst dezelfde richting uit.

**Over de testscores.** Dit vind ik het belangrijkste stuk van deze week. In [week 43](/edities/2026-w43) schreef ik dat testen een vak wordt. Deze twee studies tonen waarom: dezelfde vraag met een andere opzet, en de conclusie draait om. Ik verwijs zelf vaak naar de intelligentie-index van Artificial Analysis, en dat blijf ik doen. Maar een score zegt iets over de test, niet over jouw werk.

Voor cv-software is dat geen academische kwestie. AI die kandidaten selecteert of rangschikt, geldt onder de AI Act als hoog risico ([AI Act Service Desk](https://ai-act-service-desk.ec.europa.eu/en/employment-0)). Koopt je organisatie zo'n tool, vraag de leverancier dan niet óf hij getest is, maar hoe. En test zelf, met je eigen gevallen, voor je hem op echte mensen loslaat.

**Over SynthID.** Ik schreef het bij Mistral al: watermerken zijn goed, maar werken alleen bij makers die markeren. Een leeg resultaat bewijst dus niet dat een beeld echt is. Dat Google nu ook Content Credentials leest, een open standaard ([C2PA](https://c2pa.org/)), is een kleine maar juiste stap. Hoe meer makers dezelfde open standaard gebruiken, hoe minder we afhangen van de detector van één bedrijf.

## Zo is dit gemaakt

- AI-agents verzamelden en selecteerden het nieuws, schreven het concept en controleerden het. Schrijver: claude-sonnet-5-5 (anthropic); controle: gpt-6-astra (openai).
- De tegenspreker maakte 21 opmerking(en), waarvan 9 kritiek; kritieke punten zijn opgelost of geschrapt.
- Duncan Panis las alles na, paste aan waar nodig en schreef zelf "Mijn inschatting".
- Meer over onze werkwijze: [Zo werken we](/zo-werken-we).

## Bronnen
1. [Joint statement from OpenAI and Anthropic on recent advances in cryptography](https://openai.com/index/joint-statement-recent-advances-cryptography), OpenAI
2. [Joint statement from Anthropic and OpenAI on recent advances in cryptography](https://www.anthropic.com/news/joint-statement-cryptography), Anthropic
3. [How much water and electricity does AI use?](https://openai.com/index/how-much-water-and-electricity-does-ai-use), OpenAI
4. [Randstad: 'Lonen groeien niet meer bij Belgische techbedrijven, en geld vloeit naar jonge instappers en AI-engineers'](https://trends.knack.be/ai-en-tech/randstad-loongroei-valt-stil-bij-belgische-techbedrijven-en-geld-vloeit-naar-jonge-instappers-en-ai-engineers/), Data News
5. [Are Evaluation Outcomes Artifacts of Design Choices? Lessons from Audit Studies of Generative AI Resume Screening](https://arxiv.org/abs/2612.15599), arXiv (cs.AI)
6. [What a Model Evaluation Score Hides: Auditable Evidence from a Political-Questionnaire Study of Large Language Models](https://arxiv.org/abs/2612.06496), arXiv (cs.AI)
7. [New updates to SynthID Detector](https://blog.google/innovation-and-ai/technology/ai/new-updates-to-synthid-detector/), Google AI-blog

<!-- NAKIJKEN: Niet opgenomen. K3 (Muse van Meta in België, De Standaard/VRT) en K5 (ChatGPT en Canadese tiener, De Standaard): betaalmuur, enkel de kop beschikbaar, dus geen inhoud om op te steunen. Beide zijn relevant, dus eventueel zelf aanvullen met een primaire bron. K6 (GPT-6.3 Astra) is gedateerd op 2026-04-09, buiten week 50, en bevat enkel marketingclaims. K10 (AI100-rapport), K11 (MI6-speech) en K12 (DeepMind CANOS, geen Belgische link in de bron) vielen af voor spreiding en betekenis voor Vlaanderen. -->
