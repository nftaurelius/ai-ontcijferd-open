// Algemene instellingen van de site.
export const CONTACT_EMAIL = "redactie@aiontcijferd.be"; // stel doorsturing in bij Combell
export const LINKEDIN = ""; // url van de LinkedIn-pagina van AI Ontcijferd, als die er is

export type IngangItem = { href: string; tekst: string; uitleg: string; ritme?: string };
export type IngangGroep = { kop?: string; onder?: string; items: IngangItem[] };
export type Ingang = { titel: string; vraag: string; lead: string; groepen: IngangGroep[] };

// Wat onder elke ingang staat (/volgen, /leren, /doen, /lesgeven, /onderzoek). Verdeling van 23/12/2026: Volgen is
// alleen wat nieuw is, Onderzoek is wat we weten (standen per thema) en wat we zelf meten.
// Een nieuwe vaste pagina hoort in één groep; het menu markeert dan vanzelf de juiste ingang.
export const INGANGEN: Record<"volgen" | "leren" | "doen" | "lesgeven" | "onderzoek", Ingang> = {
  volgen: {
    titel: "Volgen",
    vraag: "Wat gebeurt er?",
    lead: "Het nieuws over AI, zonder hype, met wat het betekent voor Vlaanderen.",
    groepen: [
      {
        items: [
          { href: "/edities", tekst: "Stand van AI", uitleg: "De belangrijkste ontwikkelingen van de week, met een hype-meter per onderwerp.", ritme: "Elke vrijdag" },
          { href: "/plus", tekst: "Dagbrief en dossiers", uitleg: "Elke dag een dagbrief met een status per onderwerp, en dossiers die één ontwikkeling grondig uitleggen.", ritme: "Elke dag" },
          { href: "/wat-kan-ai", tekst: "Wat kan AI al?", uitleg: "Demo's en praktijkvoorbeelden, met bron en wat ze niet tonen." },
          { href: "/claimcheck", tekst: "Claimcheck", uitleg: "Klopt het wat ze over AI zeggen? Beweringen die rondgaan, met een oordeel en de bron." },
          { href: "/nieuwsbrief", tekst: "Nieuwsbrief", uitleg: "De Stand van AI elke vrijdag in je mailbox. Gratis." },
        ],
      },
    ],
  },
  leren: {
    titel: "Leren",
    vraag: "Hoe werkt het?",
    lead: "Wat AI is, wat het kan en niet kan, en welke regels gelden. In gewoon Nederlands.",
    groepen: [
      {
        items: [
          { href: "/begin-hier", tekst: "Begin hier", uitleg: "Nieuw in AI? In tien minuten wat je moet weten, en waar je verder kunt." },
          { href: "/gewone-taal", tekst: "AI in gewone taal", uitleg: "Korte zinnen en grote letters. Voor wie moeilijk leest of Nederlands leert, en voor wie helpt." },
          { href: "/vragen", tekst: "Vragen en antwoorden", uitleg: "Mag ik dit in een chatbot plakken? Is die video echt? Echte vragen met een nagekeken antwoord." },
          { href: "/niveaucheck", tekst: "Niveaucheck", uitleg: "Vijf vragen met ja of nee: op welk niveau sta je met AI, en wat leer je hierna?" },
          { href: "/leerpad", tekst: "AI voor je werk in vier weken", uitleg: "Een leerpad voor werknemers: een half uur in de eerste week, daarna in je eigen tempo." },
          { href: "/ai-act", tekst: "AI Act-kompas", uitleg: "Wat de Europese AI-wet betekent voor jou, en wat wanneer geldt." },
          { href: "/jargon", tekst: "Jargonfilter", uitleg: "AI-termen in gewoon Nederlands." },
          { href: "/hap", tekst: "Hap, het spel", uitleg: "Eet in twee minuten een dorp op en hoor wat je beest ervan leerde. Een taalmodel is wat het eet." },
          { href: "/cursus", tekst: "AI-cursus", uitleg: "Leren werken met AI door het te doen: vier delen, zeven modules, online, als PDF of als Word." },
          { href: "/wegwijzer", tekst: "Wegwijzer", uitleg: "Waar je elders in Vlaanderen terechtkunt: richtlijnen, lesmateriaal, opleidingen en hulp, nagekeken." },
        ],
      },
    ],
  },
  doen: {
    titel: "Doen",
    vraag: "Wat kan ik ermee?",
    lead: "Gratis gereedschap om morgen verstandig met AI aan de slag te gaan.",
    groepen: [
      {
        kop: "Mag dit en loont het?",
        onder: "Voor je begint",
        items: [
          { href: "/plakcheck", tekst: "Mag dit in een chatbot? (Plakcheck)", uitleg: "Vier vragen zeggen of je gegevens in een AI-tool mogen. Alles draait in je browser." },
          { href: "/plakcheck#urenrekening", tekst: "Bespaar ik er echt tijd mee? (Urenrekening)", uitleg: "Winst per taak min nalezen en voorbereiden, maal je taken per jaar, min abonnement en opleiding. Met een rekenvoorbeeld van tien klantmails per week." },
          { href: "/bijsluiters", tekst: "Bijsluiters van AI-tools", uitleg: "Wat ChatGPT, Claude, Gemini, Copilot en Mistral met je invoer doen, en wat ze kosten." },
          { href: "/bijsluiters/open-alternatieven", tekst: "Bijsluiters van open alternatieven", uitleg: "LibreOffice, Nextcloud, openDesk en AI op je eigen computer: wat ze kosten, wat ze vragen en voor wie ze niet passen." },
        ],
      },
      {
        kop: "Afspraken in je organisatie",
        onder: "Team, bestuur of vereniging",
        items: [
          { href: "/afsprakenkaart", tekst: "Afspraken op één A4 (Afsprakenkaart)", uitleg: "Eén pagina met jullie afspraken over AI, voor de klas, het werk, de gemeente, de vereniging of thuis." },
          { href: "/organisatiescan", tekst: "Waar staan wij met AI? (Organisatiescan)", uitleg: "Waar staat je organisatie met AI? Vijftien vragen, per onderdeel een fase en een volgende stap." },
          { href: "/afhankelijkheidsscan", tekst: "Wat als een dienst wegvalt? (Afhankelijkheidsscan)", uitleg: "Mail, documenten, aanmelden, ledenlijst en AI: heb je een uitweg, en waar begin je?" },
        ],
      },
      {
        kop: "AI in je job",
        onder: "Aan de slag",
        items: [
          { href: "/mijn-job", tekst: "Wat doet AI met mijn job?", uitleg: "Zoek je job en zie je taken in vijf zones, van \"Nu al\" tot \"Blijft van ons\". Zonder percentage." },
          { href: "/jobs", tekst: "AI per job", uitleg: "Taakkaarten voor je job: wat AI wel en niet kan bij een concrete taak, met een prompt en wat je er nooit in zet." },
          { href: "/werkwijzen", tekst: "Werkwijzen", uitleg: "Prompts, skills en agents om AI verstandig te gebruiken, met wat je zelf nakijkt." },
          { href: "/fiches", tekst: "Fiches", uitleg: "Praktische checklists om af te drukken." },
        ],
      },
    ],
  },
  lesgeven: {
    titel: "Lesgeven",
    vraag: "Hoe geef ik het door?",
    lead: "Alles om zelf een sessie over AI te geven, ook als je geen expert bent. Gratis en aan te passen.",
    groepen: [
      {
        items: [
          { href: "/materiaal", tekst: "Open lespakketten", uitleg: "Draaiboek, presentatie en werkbladen per sessie, onder Creative Commons." },
          { href: "/materiaal/ai-geletterdheid-in-een-doos", tekst: "AI-geletterdheid in een doos", uitleg: "In één uur afspraken maken over AI met je collega's of vrijwilligers. Voor artikel 4 van de AI Act." },
          { href: "/materiaal/gebruiken", tekst: "Zo pas je een pakket aan", uitleg: "Met AI op maat van je eigen organisatie en publiek, in zes stappen." },
          { href: "/ai-week", tekst: "Draaiboek voor een AI-week", uitleg: "Zes dagen, twaalf bestaande sessies en een planning van tien weken, voor wie een hele week wil organiseren." },
          { href: "/overnemen", tekst: "Neem het over", uitleg: "Teksten, fiches en tools overnemen in je eigen nieuwsbrief, blad of intranet." },
          { href: "/redactie-in-een-doos", tekst: "Redactie in een doos", uitleg: "Zelf een nuchtere nieuwsbrief maken met AI-agents en een mens die beslist. Onze werkwijze en code, om over te nemen." },
          { href: "/wegwijzer", tekst: "Liever iemand die het komt geven?", uitleg: "AI Ontcijferd geeft zelf geen les. De wegwijzer toont wie in Vlaanderen opleidingen en vorming aanbiedt, met prijs en doelgroep." },
        ],
      },
    ],
  },
  onderzoek: {
    titel: "Onderzoek",
    vraag: "Wat weten we echt?",
    lead: "Wat onderzoek zegt over AI, met hoe zeker het is, en wat we zelf meten.",
    groepen: [
      {
        kop: "Wat weten we?",
        onder: "Onderzoek en cijfers van anderen, nagekeken en per thema",
        items: [
          { href: "/ai-en-werk", tekst: "AI en werk", uitleg: "Verdwijnen er jobs, en hebben starters het moeilijker? Wat gemeten is, ook waar studies elkaar tegenspreken.", ritme: "Elk kwartaal" },
          { href: "/leren-met-ai", tekst: "Leren met AI", uitleg: "Leren leerlingen meer of minder met AI? Wat onderzoek zegt, hoe sterk het bewijs is en vier vuistregels voor de klas.", ritme: "Elk kwartaal" },
          { href: "/gemeenten-en-ai", tekst: "Gemeenten en AI", uitleg: "Wat doen Vlaamse steden en gemeenten met AI, en wat bewust nog niet? Voorbeelden per thema, elk met bron.", ritme: "Elk kwartaal" },
          { href: "/digitale-transformatie", tekst: "Digitale transformatie", uitleg: "Waarom je bij taken begint en niet bij een tool, en wat onderzoek zegt over mensen meenemen. Met hoe zeker we het weten.", ritme: "Elk kwartaal" },
          { href: "/digitale-soevereiniteit", tekst: "Digitale soevereiniteit", uitleg: "Hoe afhankelijk zijn we van enkele grote leveranciers, wat kan er misgaan en kun je nog weg? Met zes vragen voor je eigen organisatie.", ritme: "Elk kwartaal" },
          { href: "/profielen", tekst: "Nieuwe profielen", uitleg: "Welke rollen doet AI in organisaties ontstaan? Elf profielen, met waarom nu en of je iemand intern kunt laten doorgroeien.", ritme: "Elk kwartaal" },
          { href: "/ai-in-vlaanderen", tekst: "AI in Vlaanderen in cijfers", uitleg: "Hoeveel mensen, bedrijven en scholen gebruiken AI? De recentste cijfers met bron en grens, en wat niemand meet.", ritme: "Elk jaar in april" },
        ],
      },
      {
        kop: "Wat meten we zelf?",
        onder: "Eigen metingen en experimenten",
        items: [
          { href: "/barometer", tekst: "AI-barometer", uitleg: "Hoe ver staat AI op de werkvloer, en hoe staat de wereld ertegenover? Twee meters met vaste drempels en bronnen.", ritme: "Elke maand" },
          { href: "/voorspellingen", tekst: "Voorspellingen", uitleg: "Wat verwachten we van AI in 2027? Elke voorspelling met een kans en een vooraf vastgelegd criterium, en eind 2027 de afrekening.", ritme: "Afrekening eind 2027" },
          { href: "/bevraging", tekst: "Bevragingen", uitleg: "Wat vragen verenigingen, bibliotheekmedewerkers, raadsleden en eenmanszaken over AI? Vier korte, anonieme vragenlijsten.", ritme: "Open van 4 januari tot 28 februari" },
          { href: "/modeltest", tekst: "Vlaamse modeltest", uitleg: "Hoe goed zijn vijf gratis AI-tools bij gewone Vlaamse taken? Vier oordelen, geen winnaar.", ritme: "Ronde 1 in voorbereiding" },
          { href: "/lab", tekst: "Het lab", uitleg: "Wat konden modellen, en wanneer? Echte opdrachten met de uitkomst zoals ze was, ook wat niet werkte." },
          { href: "/terugblik", tekst: "Terugblik", uitleg: "Klopte onze hype-meter achteraf? Elk kwartaal kijken we terug." },
        ],
      },
    ],
  },
};

// Hoofdmenu: de vier ingangen uit de visie (Volgen, Leren, Doen, Lesgeven), sinds 16/12/2026 Onderzoek als vijfde
// (beslist door Duncan), en de doelgroepen dwars erdoor.
// `kort` = ondertitel onder het label in het menu (bouwplan B51, gebruikerstest 17/12/2026: de werkwoorden alleen
// zeiden bezoekers niet wat erachter zit). Sinds 17/12 ook "Vragen" (de vragenbank) als eigen ingang in het menu.
const HOOFD = [
  { href: "/vragen", tekst: "Vragen", kort: "met een antwoord", uitleg: "Mag ik dit in een chatbot plakken? Is die video echt? Echte vragen met een kort, nagekeken antwoord en wat je doet." },
  { href: "/volgen", tekst: "Volgen", kort: "nieuws en dagbrief", uitleg: "Wat gebeurt er? De Stand van AI, de dagbrief, dossiers, praktijkvoorbeelden en de claimcheck." },
  { href: "/leren", tekst: "Leren", kort: "uitleg, AI Act, cursus", uitleg: "Hoe werkt het? Begin hier, het AI Act-kompas, de cursus en de jargonfilter." },
  { href: "/doen", tekst: "Doen", kort: "tools en fiches", uitleg: "Wat kan ik ermee? De Plakcheck, de afsprakenkaart, bijsluiters van AI-tools, je job in taken, prompts en fiches." },
  { href: "/lesgeven", tekst: "Lesgeven", kort: "zelf een sessie geven", uitleg: "Hoe geef ik het door? Open lespakketten om zelf een sessie te geven, en alles om over te nemen." },
  { href: "/onderzoek", tekst: "Onderzoek", kort: "cijfers en metingen", uitleg: "Wat weten we echt? Onderzoek per thema (werk, leren, gemeenten, soevereiniteit), en wat we zelf meten, zoals de AI-barometer." },
  { href: "/voor", tekst: "Voor wie?", kort: "per doelgroep", uitleg: "Kies wie je bent: onderwijs, werk, gemeente of OCMW, zelfstandige, bibliotheek, ouder, jongere, vereniging, maker of burger." },
];

// `ook` = paden die onder dezelfde ingang vallen, voor de markering in het menu. Afgeleid uit INGANGEN; staat een
// pagina onder twee ingangen, dan telt de eerste.
const gezien = new Set(HOOFD.map((m) => m.href));
export const MENU = HOOFD.map((m) => {
  const groepen = INGANGEN[m.href.slice(1) as keyof typeof INGANGEN]?.groepen ?? [];
  const ook = groepen.flatMap((g) => g.items.map((i) => i.href.split("#")[0])).filter((h) => !gezien.has(h) && gezien.add(h));
  return { ...m, ook };
});

// Vraag-ingangen bovenaan de startpagina (bouwplan B52, gebruikerstest 17/12/2026): in de woorden van de bezoeker,
// boven het nieuws. Elke knop leidt in één klik naar een pagina met een antwoord.
export const VRAAGKNOPPEN = [
  { href: "/vragen/werkgegevens-in-chatgpt", vraag: "Mag dit in ChatGPT?", uitleg: "Wat je wel en niet in een chatbot plakt, en de Plakcheck." },
  { href: "/fiches/is-dit-echt", vraag: "Is dit echt?", uitleg: "Een vreemd bericht, telefoontje of filmpje: wat je doet bij twijfel." },
  { href: "/mijn-job", vraag: "Wat doet AI met mijn job?", uitleg: "Zoek je job en zie wat AI met je taken doet." },
  { href: "/ai-act", vraag: "Wat moet ik volgens de AI Act?", uitleg: "Wat geldt wanneer, voor werkgevers, scholen en gemeenten." },
  { href: "/materiaal", vraag: "Zelf een sessie geven?", uitleg: "Gratis lespakketten met draaiboek, ook als je geen expert bent." },
  { href: "/begin-hier", vraag: "Nieuw in AI?", uitleg: "Begin hier: in tien minuten wat je moet weten." },
];

// "Ik ben ...": de doelgroepen als tweede rij op de startpagina (B52).
export const IK_BEN = [
  { href: "/voor/onderwijs", tekst: "leerkracht of school" },
  { href: "/voor/werk", tekst: "werknemer, werkgever of HR" },
  { href: "/voor/lokale-overheden", tekst: "gemeente of OCMW" },
  { href: "/voor/zelfstandigen", tekst: "zelfstandige of kmo" },
  { href: "/voor/bibliotheken", tekst: "bibliotheek" },
  { href: "/voor/ouders", tekst: "ouder of grootouder" },
  { href: "/voor/jongeren", tekst: "jongere of student" },
  { href: "/voor/verenigingen", tekst: "vereniging of vrijwilliger" },
  { href: "/voor/makers", tekst: "auteur of maker" },
  { href: "/voor/burgers", tekst: "senior of burger" },
];

// "Begin hier" per doelgroep: drie of vier directe ingangen bovenaan /voor/<doelgroep> (bouwplan B53, gebruikerstest
// 17/12/2026). Wat profielen het vaakst zochten en pas onderaan of via een omweg vonden.
export type Tegel = { href: string; tekst: string; uitleg: string };
export type Tegelblok = { kop?: string; tegels: Tegel[] };
export const START_PER_DOELGROEP: Record<string, Tegelblok[]> = {
  onderwijs: [
    {
      tegels: [
        { href: "/materiaal/ai-in-het-zesde-leerjaar", tekst: "Een les voor het zesde leerjaar", uitleg: "Twee lessen van 50 minuten met draaiboek, gekoppeld aan de minimumdoelen. Ook zonder schermen." },
        { href: "/jobs/leraar-secundair/opdracht-waarin-het-denken-zichtbaar-wordt", tekst: "Taken die leerlingen met AI maken", uitleg: "Waarom AI-detectie niet werkt, en hoe je een opdracht herwerkt zodat het denken zichtbaar wordt." },
        { href: "/leren-met-ai", tekst: "Leren leerlingen iets met AI?", uitleg: "Wat onderzoek echt zegt, met hoe sterk het bewijs is en vier vuistregels voor de klas." },
        { href: "/fiches/ai-afspraken-op-school", tekst: "Afspraken op school", uitleg: "Het kader op één pagina, met de Afsprakenkaart om klasafspraken op te stellen." },
        { href: "/fiches/artikel-4-na-de-omnibus", tekst: "Wat moet je school volgens de AI Act?", uitleg: "Artikel 4 na de Omnibus: wat nog moet, wat niet, en vijf stappen." },
      ],
    },
  ],
  werk: [
    {
      kop: "Als werknemer",
      tegels: [
        { href: "/mijn-job", tekst: "Wat doet AI met mijn job?", uitleg: "Zoek je job en zie je taken in vijf zones. Met wat je nu kunt doen." },
        { href: "/ai-en-werk", tekst: "Verdwijnen er jobs door AI?", uitleg: "Wat gemeten is, hoe sterk het bewijs is, en waar studies elkaar tegenspreken." },
        { href: "/jobs", tekst: "AI per job", uitleg: "Taakkaarten: wat AI wel en niet kan bij een concrete taak, met een prompt." },
        { href: "/vragen/wat-leer-ik-best-bij", tekst: "Wat leer ik best bij?", uitleg: "Welke vaardigheden blijven tellen, en waar je gratis begint." },
        { href: "/vragen/werkgegevens-in-chatgpt", tekst: "Mag ik werkgegevens in ChatGPT plakken?", uitleg: "Wat wel en niet mag, en wat je eerst aan je werkgever vraagt." },
      ],
    },
    {
      kop: "Als werkgever of HR",
      tegels: [
        { href: "/digitale-transformatie", tekst: "AI invoeren: waar begin je?", uitleg: "Bij de taken, niet bij de tool. Vier stappen, en wat werkt om collega's mee te krijgen." },
        { href: "/fiches/artikel-4-na-de-omnibus", tekst: "Wat moet je nog doen?", uitleg: "Artikel 4 van de AI Act na de Omnibus, met een checklist in vijf stappen." },
        { href: "/organisatiescan", tekst: "Waar staat onze organisatie met AI?", uitleg: "Vijftien vragen: per onderdeel een fase en een volgende stap. Tien minuten." },
        { href: "/materiaal/ai-geletterdheid-in-een-doos", tekst: "Eén uur AI-geletterdheid voor je team", uitleg: "Draaiboek, slides, afsprakenkaart en aanwezigheidslijst, kant-en-klaar." },
        { href: "/profielen", tekst: "Welke rollen heb je nodig?", uitleg: "Elf rollen die AI doet ontstaan of groeien, met Belgische vacatures." },
        { href: "/fiches/ai-in-werving-en-selectie", tekst: "AI in werving en selectie", uitleg: "Wat nu al geldt, wat vanaf december 2027, en tien vragen voor je leverancier." },
      ],
    },
  ],
  "lokale-overheden": [
    {
      kop: "Bestuur en raad",
      tegels: [
        { href: "/ai-act", tekst: "AI Act: wat moet je gemeente wanneer doen?", uitleg: "Het kompas met een eigen stuk voor gemeenten en OCMW's." },
        { href: "/fiches/tien-vragen-bij-een-ai-voorstel-in-de-raad", tekst: "Tien vragen voor de raad", uitleg: "Voor raadsleden en schepenen, bij een voorstel of bij AI die al in gebruik is." },
        { href: "/materiaal/briefing-raadsleden", tekst: "Briefing voor raad en college", uitleg: "Een sessie van 45 minuten om zelf te geven, of een leesversie van één pagina." },
        { href: "/materiaal/van-afspraken-naar-ai-beleid", tekst: "Van afspraken naar AI-beleid", uitleg: "Een werksessie van een halve dag: je gaat naar huis met een beleidstekst." },
        { href: "/organisatiescan", tekst: "Waar staat onze organisatie met AI?", uitleg: "Vijftien vragen: per onderdeel een fase en een volgende stap. Tien minuten." },
        { href: "/digitale-transformatie", tekst: "AI invoeren: waar begin je?", uitleg: "Bij de taken, niet bij de tool. Vier stappen, en wat werkt om collega's mee te krijgen." },
        { href: "/gemeenten-en-ai", tekst: "Wat doen andere gemeenten?", uitleg: "Chatbots, camera's, archief: Vlaamse voorbeelden met bron, ook wat bewust nog niet." },
        { href: "/digitale-soevereiniteit", tekst: "Kunnen we nog weg bij onze leverancier?", uitleg: "Digitale soevereiniteit in gewone taal: zes vragen, een eerste stap en wat een overstap elders kostte." },
      ],
    },
    {
      kop: "Medewerkers en loket",
      tegels: [
        { href: "/fiches/ai-aan-het-loket", tekst: "AI aan het loket", uitleg: "Wat je doet als een inwoner met een AI-antwoord of een AI-brief komt." },
        { href: "/jobs/medewerker-gemeente", tekst: "AI in je job bij de gemeente", uitleg: "Taakkaarten: een brief in klare taal, een boze mail, een reglement uitleggen." },
        { href: "/vragen/werkgegevens-in-chatgpt", tekst: "Mag dit dossier in een chatbot?", uitleg: "Wat wel en niet mag met gegevens van inwoners." },
        { href: "/vragen/ai-beelden-vermelden", tekst: "Een AI-beeld in het infoblad", uitleg: "Wanneer je moet vermelden dat een beeld met AI gemaakt is." },
      ],
    },
    {
      kop: "Welzijn en sociale dienst",
      tegels: [
        { href: "/vragen/ai-bij-aanvraag-sociale-steun", tekst: "AI bij een aanvraag voor steun?", uitleg: "Als hulpmiddel wel; wie AI mee laat beslissen, krijgt vanaf december 2027 strenge regels." },
        { href: "/vragen/beroepsgeheim-en-ai", tekst: "Beroepsgeheim en AI", uitleg: "Wat je wel en niet in een chatbot zet als maatschappelijk werker." },
        { href: "/vragen/moeilijke-brief-begrijpen", tekst: "Een cliënt met een moeilijke brief", uitleg: "Hoe AI helpt een brief uit te leggen, zonder persoonsgegevens." },
        { href: "/vragen/persoonsgegevens-in-chatbot-geplakt", tekst: "Gegevens in een chatbot geplakt", uitleg: "Wat je meteen doet, en wanneer het een datalek is." },
      ],
    },
  ],
  zelfstandigen: [
    {
      tegels: [
        { href: "/plakcheck", tekst: "Mag dit in een chatbot? (Plakcheck)", uitleg: "Vier vragen over klantgegevens en de tool die je gebruikt." },
        { href: "/plakcheck#urenrekening", tekst: "Bespaar ik er tijd mee? (Urenrekening)", uitleg: "Reken na wat AI na een jaar oplevert, met nalezen en kosten erbij." },
        { href: "/vragen/ai-in-mijn-kleine-zaak", tekst: "Wat kan AI in mijn kleine zaak?", uitleg: "Concrete taken, en waar je beter niet aan begint." },
        { href: "/fiches/ai-oplichting-gericht-op-je-zaak", tekst: "Oplichting gericht op je zaak", uitleg: "Valse facturen, een nieuw rekeningnummer, een nagemaakte stem." },
      ],
    },
    {
      kop: "Steun",
      tegels: [
        { href: "/wegwijzer?soort=steun", tekst: "Steun en subsidies", uitleg: "Wat je terugkrijgt voor een AI-traject of opleiding, en hoe je het aanvraagt." },
        { href: "/vragen/wie-betaalt-mijn-ai-opleiding", tekst: "Wie betaalt een opleiding?", uitleg: "De kmo-portefeuille stopt in 2027. Dit blijft er, en dit komt erbij." },
      ],
    },
  ],
  bibliotheken: [
    {
      kop: "Voor je bezoekers",
      tegels: [
        { href: "/materiaal/ai-proeverij", tekst: "Een eerste sessie voor bezoekers", uitleg: "De AI-proeverij: twee uur, voor wie nog nooit een chatbot gebruikte, zonder eigen toestel." },
        { href: "/fiches/is-dit-echt", tekst: "Aan de balie: is dit echt?", uitleg: "Wat je doet bij twijfel, op één A4 om mee te geven." },
        { href: "/gewone-taal", tekst: "Voor wie moeilijk leest", uitleg: "Vijf bladen over AI in korte zinnen en grote letters, met een woordje voor wie helpt." },
        { href: "/vragen?voor=bibliotheken", tekst: "Vragen van bezoekers", uitleg: "Korte, nagekeken antwoorden op wat mensen aan de balie vragen." },
        { href: "/fiches/is-deze-foto-of-video-echt", tekst: "Aan de balie: een viraal beeld", uitleg: "Vijf stappen om samen na te gaan of een foto of video klopt." },
      ],
    },
    {
      kop: "Voor je team",
      tegels: [
        { href: "/vragen/sessie-geven-zonder-expert", tekst: "Een sessie geven zonder expert te zijn", uitleg: "Het kan, als je weet wat je wel en niet hoeft te weten." },
        { href: "/materiaal", tekst: "Alle lespakketten", uitleg: "Draaiboeken, slides en werkbladen om zelf te geven, gratis." },
        { href: "/overnemen", tekst: "Mag ik het aanpassen en uitdelen?", uitleg: "Ja, onder CC BY 4.0. Zo zet je je eigen naam erop en vermeld je de bron." },
        { href: "/materiaal/ai-geletterdheid-in-een-doos", tekst: "AI-geletterdheid voor je eigen team", uitleg: "Eén uur met draaiboek en afsprakenkaart, ook voor collega's." },
      ],
    },
  ],
  ouders: [
    {
      tegels: [
        { href: "/vragen/afspraken-thuis-met-kind", tekst: "Afspraken thuis met je kind", uitleg: "Welke afspraken je maakt over chatbots en AI, met een kaart om op te hangen." },
        { href: "/materiaal/ai-thuis", tekst: "Een ouderavond over AI", uitleg: "Een uur met gesprekskaart en gezinsafsprakenkaart, om te geven op school of in de bib." },
        { href: "/vragen/nepnaaktbeeld-wat-nu", tekst: "Een nepnaaktbeeld van je kind", uitleg: "Wat je meteen doet, en waar je hulp vindt." },
        { href: "/vragen/leeftijd-chatbot-kind", tekst: "Vanaf welke leeftijd?", uitleg: "Wat ChatGPT, Gemini, Snapchat en co. vragen, en wat je als ouder kunt instellen." },
      ],
    },
  ],
  jongeren: [
    {
      tegels: [
        { href: "/vragen/leer-ik-nog-iets-met-ai", tekst: "Leer ik nog iets met AI?", uitleg: "Wanneer AI je helpt leren, en wanneer het denken voor je doet." },
        { href: "/vragen/neemt-ai-mijn-job-over", tekst: "Neemt AI mijn job over?", uitleg: "Wat de cijfers zeggen, en waarom je naar taken kijkt in plaats van naar beroepen." },
        { href: "/vragen/ai-voor-eindwerk", tekst: "Mag ik AI gebruiken voor mijn eindwerk?", uitleg: "Wat meestal wel en niet mag, en hoe je vermeldt dat je AI gebruikte." },
        { href: "/niveaucheck", tekst: "Hoe goed ken je AI al?", uitleg: "Vijf vragen met ja of nee, en een niveau van N0 tot N4 met wat je daarna kunt leren." },
      ],
    },
  ],
  verenigingen: [
    {
      tegels: [
        { href: "/vragen/ledenlijst-in-chatbot", tekst: "Mag de ledenlijst in een chatbot?", uitleg: "Waarom niet in een gratis account, en hoe het wel kan zonder namen." },
        { href: "/afsprakenkaart", tekst: "Afspraken over AI in je vereniging", uitleg: "Kies \"vereniging\", beantwoord acht vragen en druk één A4 af." },
        { href: "/vragen/ceo-fraude-baas-vraagt-betaling", tekst: "De voorzitter vraagt een dringende betaling", uitleg: "Een bericht of telefoontje dat van het bestuur lijkt te komen. Wat doe je?" },
        { href: "/fiches/cyberveilig-in-tien-stappen", tekst: "Cyberveilig in tien stappen", uitleg: "Voor een kleine organisatie zonder ICT-dienst, op één A4." },
      ],
    },
  ],
  makers: [
    {
      tegels: [
        { href: "/vragen/ai-training-op-mijn-werk", tekst: "Mag AI van mijn werk leren?", uitleg: "Wat de wet toelaat, en hoe je nee zegt tegen training op je boek, foto's of muziek." },
        { href: "/vragen/ai-gebruik-vermelden-als-auteur", tekst: "Moet ik AI-gebruik vermelden?", uitleg: "Wat de AI Act vraagt, wat platformen vragen, en een voorbeeldvermelding." },
        { href: "/vragen/ai-beelden-vermelden", tekst: "Een beeld gemaakt met AI", uitleg: "Wanneer een vermelding moet, en waarom we ze altijd aanraden." },
        { href: "/plus/dossiers/2026-12-18-ai-en-auteursrecht", tekst: "Dossier: AI en auteursrecht", uitleg: "De regels, de rechtszaken, wat Europa bekijkt en wat je vandaag doet." },
        { href: "/vragen/traint-chatbot-op-wat-ik-intik", tekst: "Leest de chatbot mee met mijn manuscript?", uitleg: "Wat aanbieders doen met wat je intikt, en hoe je training uitzet." },
      ],
    },
  ],
  burgers: [
    {
      tegels: [
        { href: "/gewone-taal", tekst: "AI in gewone taal", uitleg: "Korte zinnen, grote letters. Vijf bladen om te lezen of af te drukken." },
        { href: "/fiches/is-dit-echt", tekst: "Is dit echt?", uitleg: "Een vreemd bericht, telefoontje of filmpje: wat je doet bij twijfel." },
        { href: "/vragen/stem-van-familielid-vraagt-geld", tekst: "Een bekende stem vraagt geld", uitleg: "Iemand belt met de stem van je kind of kleinkind. Wat doe je?" },
        { href: "/vragen/moeilijke-brief-begrijpen", tekst: "Een moeilijke brief begrijpen", uitleg: "Hoe AI helpt bij een brief van de overheid, en wat je beter niet doet." },
        { href: "/begin-hier", tekst: "Nieuw in AI?", uitleg: "In tien minuten wat je moet weten, in gewone woorden." },
      ],
    },
    {
      kop: "Zelf bijleren",
      tegels: [
        { href: "/vragen/waar-les-volgen-over-ai", tekst: "Waar kan ik les volgen?", uitleg: "Cursussen met een lesgever in je buurt, ook voor wie nog nooit met AI werkte." },
        { href: "/vragen/wie-betaalt-mijn-ai-opleiding", tekst: "Wie betaalt een opleiding?", uitleg: "Werkgever, sectorfonds of opleidingscheque, en wat er in 2027 verandert." },
      ],
    },
  ],
};

// Lesgeven (bouwplan B58, gebruikerstest 17/12/2026): pakketten voor de klas en leerlijnen van een paar sessies.
// Duur en wat deelnemers nodig hebben komen uit pakket.md; hier staat alleen de volgorde.
export const VOOR_DE_KLAS = ["ai-in-het-zesde-leerjaar", "studeren-met-ai", "ai-afspraken-op-school", "ai-thuis"];
export const LEERLIJNEN: { titel: string; voor: string; uitleg: string; stappen: string[] }[] = [
  {
    titel: "Volwassen beginners, in drie sessies",
    voor: "Bibliotheek, Vormingplus, seniorenvereniging, buurthuis",
    uitleg: "Van nooit een chatbot gebruikt, over een eigen taak afwerken, tot nepberichten en gekloonde stemmen herkennen.",
    stappen: ["ai-proeverij", "instap-n1", "echt-of-nep"],
  },
  {
    titel: "Wie al af en toe een chatbot gebruikt",
    voor: "Volwassenenvorming, een team, een vereniging",
    uitleg: "AI inzetten voor eigen taken, zonder risico voor gegevens, en weten wanneer je het beter niet gebruikt.",
    stappen: ["instap-n2", "chatbot-zonder-risico", "wanneer-geen-ai"],
  },
  {
    titel: "Een team of organisatie",
    voor: "Bedrijf, bestuur, school als organisatie, vzw",
    uitleg: "Eerst afspraken, dan een beleid van twee pagina's, dan veilig werken en weten wat je doet als het misloopt.",
    stappen: ["ai-geletterdheid-in-een-doos", "van-afspraken-naar-ai-beleid", "veilig-digitaal-werken", "wat-als-het-misgaat"],
  },
];

// Leerpad voor werknemers (bouwplan B67): van niets weten tot AI inzetten voor je eigen taken. De duur komt uit
// de pagina's zelf (Begin hier, niveaucheck, cursus) of is geschat aan 220 woorden per minuut (het jobdossier).
export const LEERPAD_WERK: { week: string; stappen: { href: string; tekst: string; duur: string; wat: string }[] }[] = [
  {
    week: "Week 1 · ongeveer een half uur",
    stappen: [
      { href: "/begin-hier", tekst: "Begin hier", duur: "10 minuten", wat: "Wat AI is en wat niet, in gewone woorden." },
      { href: "/niveaucheck", tekst: "De niveaucheck", duur: "2 minuten", wat: "Weet waar je staat, van N0 tot N4." },
      { href: "/plus/dossiers/2026-12-07-wat-doet-ai-met-je-job", tekst: "Wat doet AI met je job?", duur: "15 minuten lezen", wat: "Kijk naar je taken, niet naar je functietitel." },
      { href: "/plakcheck#vuistregels", tekst: "De Plakcheck in vijf regels", duur: "5 minuten", wat: "Wat je wel en niet in een chatbot zet." },
    ],
  },
  {
    week: "Week 2 · een namiddag",
    stappen: [
      { href: "/cursus/deel1", tekst: "Cursus, deel 1: Vertellen", duur: "een namiddag", wat: "Je eerste goede gesprekken met een chatbot, met een gratis account." },
    ],
  },
  {
    week: "Week 3 · twintig minuten",
    stappen: [
      { href: "/jobs", tekst: "AI per job: één taakkaart", duur: "15 tot 20 minuten", wat: "Probeer het op een echte taak uit je werk, met een prompt om te kopiëren." },
    ],
  },
  {
    week: "Week 4 en verder · in eigen tempo",
    stappen: [
      { href: "/cursus/deel2", tekst: "Cursus, deel 2: Uitbesteden", duur: "een proef van dertig dagen", wat: "Zoek uit welke taken je echt aan AI geeft, en hou bij wat het oplevert." },
    ],
  },
];
