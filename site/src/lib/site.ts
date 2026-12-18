// Algemene instellingen van de site.
export const CONTACT_EMAIL = "redactie@aiontcijferd.be"; // stel doorsturing in bij Combell
export const LINKEDIN = ""; // url van de LinkedIn-pagina van AI Ontcijferd, als die er is

// Hoofdmenu: de vier ingangen uit de visie (Volgen, Leren, Doen, Lesgeven), sinds 16/12/2026 Onderzoek als vijfde
// (beslist door Duncan), en de doelgroepen dwars erdoor.
// `ook` = paden die onder dezelfde ingang vallen (voor de markering in het menu).
// `kort` = ondertitel onder het label in het menu (bouwplan B51, gebruikerstest 17/12/2026: de werkwoorden alleen
// zeiden bezoekers niet wat erachter zit). Sinds 17/12 ook "Vragen" (de vragenbank) als eigen ingang in het menu.
export const MENU = [
  { href: "/vragen", tekst: "Vragen", kort: "met een antwoord", uitleg: "Mag ik dit in een chatbot plakken? Is die video echt? Echte vragen met een kort, nagekeken antwoord en wat je doet.", ook: [] as string[] },
  { href: "/volgen", tekst: "Volgen", kort: "nieuws en dagbrief", uitleg: "Wat gebeurt er? De Stand van AI, de dagbrief, dossiers en praktijkvoorbeelden.", ook: ["/edities", "/plus", "/wat-kan-ai", "/barometer", "/profielen", "/terugblik"] },
  { href: "/leren", tekst: "Leren", kort: "uitleg, AI Act, cursus", uitleg: "Hoe werkt het? Begin hier, het AI Act-kompas, de cursus en de jargonfilter.", ook: ["/begin-hier", "/niveaucheck", "/ai-act", "/jargon", "/naslag", "/wegwijzer", "/cursus"] },
  { href: "/doen", tekst: "Doen", kort: "tools en fiches", uitleg: "Wat kan ik ermee? De Plakcheck, de afsprakenkaart, bijsluiters van AI-tools, AI per job, prompts en fiches.", ook: ["/plakcheck", "/afsprakenkaart", "/bijsluiters", "/werkwijzen", "/jobs", "/fiches", "/gratis"] },
  { href: "/lesgeven", tekst: "Lesgeven", kort: "zelf een sessie geven", uitleg: "Hoe geef ik het door? Open lespakketten om zelf een sessie te geven, en alles om over te nemen.", ook: ["/materiaal", "/overnemen"] },
  { href: "/onderzoek", tekst: "Onderzoek", kort: "cijfers en metingen", uitleg: "Wat meten we zelf? Het voorspellingsregister, de bevragingen en de AI-barometer, met methode, open data en citeerregel.", ook: ["/voorspellingen", "/bevraging"] },
  { href: "/voor", tekst: "Voor wie?", kort: "per doelgroep", uitleg: "Kies wie je bent: onderwijs, werk, gemeente en OCMW, zelfstandige, bibliotheek of burger.", ook: [] as string[] },
];

// Wat onder elke ingang staat (de pagina's /volgen, /leren, /doen, /lesgeven en de startpagina).
export type IngangItem = { href: string; tekst: string; uitleg: string; ritme?: string };
export const INGANGEN: Record<string, { titel: string; vraag: string; lead: string; items: IngangItem[] }> = {
  volgen: {
    titel: "Volgen",
    vraag: "Wat gebeurt er?",
    lead: "Het nieuws over AI, zonder hype, met wat het betekent voor Vlaanderen.",
    items: [
      { href: "/edities", tekst: "Stand van AI", uitleg: "De week in AI in vijf minuten, met een hype-meter per onderwerp.", ritme: "Elke vrijdag" },
      { href: "/plus", tekst: "Dagbrief en dossiers", uitleg: "Elke dag een korte dagbrief met een status per onderwerp, en dossiers die één ontwikkeling grondig uitleggen.", ritme: "Elke dag" },
      { href: "/wat-kan-ai", tekst: "Wat kan AI al?", uitleg: "Demo's en praktijkvoorbeelden, met bron en wat ze niet tonen." },
      { href: "/barometer", tekst: "AI-barometer", uitleg: "Hoe ver staat AI op de werkvloer, en hoe staat de wereld ertegenover? Twee meters met vaste drempels en bronnen.", ritme: "Elke maand" },
      { href: "/profielen", tekst: "Nieuwe profielen", uitleg: "Welke rollen doet AI in organisaties ontstaan? Elf profielen, met waarom nu en of je iemand intern kunt laten doorgroeien.", ritme: "Elk kwartaal" },
      { href: "/terugblik", tekst: "Terugblik", uitleg: "Klopte onze hype-meter achteraf? Elk kwartaal kijken we terug." },
      { href: "/voorspellingen", tekst: "Voorspellingen", uitleg: "Wat verwachten we van AI in 2027? Elke voorspelling met een kans en een vooraf vastgelegd criterium, en eind 2027 de afrekening.", ritme: "Afrekening eind 2027" },
      { href: "/nieuwsbrief", tekst: "Nieuwsbrief", uitleg: "De Stand van AI elke vrijdag in je mailbox. Gratis." },
    ],
  },
  leren: {
    titel: "Leren",
    vraag: "Hoe werkt het?",
    lead: "Wat AI is, wat het kan en niet kan, en welke regels gelden. In gewoon Nederlands.",
    items: [
      { href: "/begin-hier", tekst: "Begin hier", uitleg: "Nieuw in AI? In tien minuten wat je moet weten, en waar je verder kunt." },
      { href: "/vragen", tekst: "Vragen en antwoorden", uitleg: "Mag ik dit in een chatbot plakken? Is die video echt? Echte vragen met een nagekeken antwoord." },
      { href: "/niveaucheck", tekst: "Niveaucheck", uitleg: "Vijf vragen met ja of nee: op welk niveau sta je met AI, en wat leer je hierna?" },
      { href: "/ai-act", tekst: "AI Act-kompas", uitleg: "Wat de Europese AI-wet betekent voor jou, en wat wanneer geldt." },
      { href: "/jargon", tekst: "Jargonfilter", uitleg: "AI-termen in gewoon Nederlands." },
      { href: "/cursus", tekst: "AI-cursus", uitleg: "Leren werken met AI door het te doen: vier delen, zeven modules, online, als PDF of als Word." },
      { href: "/wegwijzer", tekst: "Wegwijzer", uitleg: "Waar je elders in Vlaanderen terechtkunt: richtlijnen, lesmateriaal, opleidingen en hulp, nagekeken." },
    ],
  },
  doen: {
    titel: "Doen",
    vraag: "Wat kan ik ermee?",
    lead: "Gratis gereedschap om morgen verstandig met AI aan de slag te gaan.",
    items: [
      { href: "/plakcheck", tekst: "Mag dit in een chatbot? (Plakcheck)", uitleg: "Vier vragen zeggen of je gegevens in een AI-tool mogen. Alles draait in je browser." },
      { href: "/plakcheck", tekst: "Bespaar ik er echt tijd mee? (Urenrekening)", uitleg: "Reken na wat AI na een jaar oplevert, met nalezen en kosten erbij. Zit in dezelfde tool als de Plakcheck." },
      { href: "/afsprakenkaart", tekst: "Afspraken op één A4 (Afsprakenkaart)", uitleg: "Eén pagina met jullie afspraken over AI, voor de klas, het werk, de gemeente, de vereniging of thuis." },
      { href: "/bijsluiters", tekst: "Bijsluiters van AI-tools", uitleg: "Wat ChatGPT, Claude, Gemini, Copilot en Mistral met je invoer doen, en wat ze kosten." },
      { href: "/jobs", tekst: "AI per job", uitleg: "Taakkaarten voor je job: wat AI wel en niet kan bij een concrete taak, met een prompt en wat je er nooit in zet." },
      { href: "/werkwijzen", tekst: "Werkwijzen", uitleg: "Prompts, skills en agents om AI verstandig te gebruiken, met wat je zelf nakijkt." },
      { href: "/fiches", tekst: "Fiches", uitleg: "Praktische checklists om af te drukken." },
    ],
  },
  lesgeven: {
    titel: "Lesgeven",
    vraag: "Hoe geef ik het door?",
    lead: "Alles om zelf een sessie over AI te geven, ook als je geen expert bent. Gratis en aan te passen.",
    items: [
      { href: "/materiaal", tekst: "Open lespakketten", uitleg: "Draaiboek, presentatie en werkbladen per sessie, onder Creative Commons." },
      { href: "/materiaal/ai-geletterdheid-in-een-doos", tekst: "AI-geletterdheid in een doos", uitleg: "In één uur afspraken maken over AI met je collega's of vrijwilligers. Voor artikel 4 van de AI Act." },
      { href: "/materiaal/gebruiken", tekst: "Zo pas je een pakket aan", uitleg: "Met AI op maat van je eigen organisatie en publiek, in zes stappen." },
      { href: "/overnemen", tekst: "Neem het over", uitleg: "Teksten, fiches en tools overnemen in je eigen nieuwsbrief, blad of intranet." },
      { href: "/wegwijzer", tekst: "Liever iemand die het komt geven?", uitleg: "AI Ontcijferd geeft zelf geen les. De wegwijzer toont wie in Vlaanderen opleidingen en vorming aanbiedt, met prijs en doelgroep." },
    ],
  },
};

// Wat onder "Naslag" valt (pagina /naslag en de startpagina).
export const NASLAG = [
  { href: "/ai-act", tekst: "AI Act-kompas", uitleg: "Wat de Europese AI-wet betekent voor jou, en wat wanneer geldt." },
  { href: "/jargon", tekst: "Jargonfilter", uitleg: "AI-termen in gewoon Nederlands." },
  { href: "/fiches", tekst: "Fiches", uitleg: "Praktische checklists om morgen mee aan de slag te gaan." },
  { href: "/terugblik", tekst: "Terugblik", uitleg: "Klopte onze hype-meter achteraf? Elk kwartaal kijken we terug." },
];

// Vraag-ingangen bovenaan de startpagina (bouwplan B52, gebruikerstest 17/12/2026): in de woorden van de bezoeker,
// boven het nieuws. Elke knop leidt in één klik naar een pagina met een antwoord.
export const VRAAGKNOPPEN = [
  { href: "/vragen/werkgegevens-in-chatgpt", vraag: "Mag dit in ChatGPT?", uitleg: "Wat je wel en niet in een chatbot plakt, en de Plakcheck." },
  { href: "/fiches/is-dit-echt", vraag: "Is dit echt?", uitleg: "Een vreemd bericht, telefoontje of filmpje: wat je doet bij twijfel." },
  { href: "/plus/dossiers/2026-12-07-wat-doet-ai-met-je-job", vraag: "Wat doet AI met mijn job?", uitleg: "Kijk naar je taken, niet naar je functietitel." },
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
  { href: "/voor/burgers", tekst: "ouder, senior of burger" },
];

// "Begin hier" per doelgroep: drie of vier directe ingangen bovenaan /voor/<doelgroep> (bouwplan B53, gebruikerstest
// 17/12/2026). Wat profielen het vaakst zochten en pas onderaan of via een omweg vonden.
export const START_PER_DOELGROEP: Record<string, { href: string; tekst: string; uitleg: string }[]> = {
  onderwijs: [
    { href: "/materiaal/ai-in-het-zesde-leerjaar", tekst: "Een les voor het zesde leerjaar", uitleg: "Twee lessen van 50 minuten met draaiboek, gekoppeld aan de minimumdoelen. Ook zonder schermen." },
    { href: "/jobs/leraar-secundair/opdracht-waarin-het-denken-zichtbaar-wordt", tekst: "Taken die leerlingen met AI maken", uitleg: "Waarom AI-detectie niet werkt, en hoe je een opdracht herwerkt zodat het denken zichtbaar wordt." },
    { href: "/fiches/ai-afspraken-op-school", tekst: "Afspraken op school", uitleg: "Het kader op één pagina, met de Afsprakenkaart om klasafspraken op te stellen." },
    { href: "/fiches/artikel-4-na-de-omnibus", tekst: "Wat moet je school volgens de AI Act?", uitleg: "Artikel 4 na de Omnibus: wat nog moet, wat niet, en vijf stappen." },
  ],
  werk: [
    { href: "/plus/dossiers/2026-12-07-wat-doet-ai-met-je-job", tekst: "Wat doet AI met mijn job?", uitleg: "Kijk naar je taken, niet naar je functietitel. Met wat je nu kunt doen." },
    { href: "/jobs", tekst: "AI per job", uitleg: "Taakkaarten: wat AI wel en niet kan bij een concrete taak, met een prompt." },
    { href: "/fiches/artikel-4-na-de-omnibus", tekst: "Werkgever: wat moet je nog doen?", uitleg: "Artikel 4 van de AI Act na de Omnibus, met een checklist in vijf stappen." },
    { href: "/materiaal/ai-geletterdheid-in-een-doos", tekst: "Eén uur AI-geletterdheid voor je team", uitleg: "Draaiboek, slides, afsprakenkaart en aanwezigheidslijst, kant-en-klaar." },
  ],
  "lokale-overheden": [
    { href: "/ai-act", tekst: "AI Act: wat moet je gemeente wanneer doen?", uitleg: "Het kompas met een eigen stuk voor gemeenten en OCMW's." },
    { href: "/fiches/tien-vragen-bij-een-ai-voorstel-in-de-raad", tekst: "Tien vragen voor de raad", uitleg: "Voor raadsleden en schepenen, bij een voorstel of bij AI die al in gebruik is." },
    { href: "/materiaal/briefing-raadsleden", tekst: "Briefing voor raad en college", uitleg: "Een sessie van 45 minuten om zelf te geven, met draaiboek en werkblad." },
    { href: "/materiaal/van-afspraken-naar-ai-beleid", tekst: "Van afspraken naar AI-beleid", uitleg: "Een werksessie van een halve dag: je gaat naar huis met een beleidstekst." },
  ],
  zelfstandigen: [
    { href: "/plakcheck", tekst: "Mag dit in een chatbot? (Plakcheck)", uitleg: "Vier vragen over klantgegevens en de tool die je gebruikt." },
    { href: "/plakcheck", tekst: "Bespaar ik er tijd mee? (Urenrekening)", uitleg: "Reken na wat AI na een jaar oplevert, met nalezen en kosten erbij." },
    { href: "/vragen/ai-in-mijn-kleine-zaak", tekst: "Wat kan AI in mijn kleine zaak?", uitleg: "Concrete taken, en waar je beter niet aan begint." },
    { href: "/fiches/ai-oplichting-gericht-op-je-zaak", tekst: "Oplichting gericht op je zaak", uitleg: "Valse facturen, een nieuw rekeningnummer, een nagemaakte stem." },
  ],
  bibliotheken: [
    { href: "/materiaal/ai-proeverij", tekst: "Een eerste sessie voor bezoekers", uitleg: "De AI-proeverij: twee uur, voor wie nog nooit een chatbot gebruikte, zonder eigen toestel." },
    { href: "/fiches/is-dit-echt", tekst: "Aan de balie: is dit echt?", uitleg: "Wat je doet bij twijfel, op één A4 om mee te geven." },
    { href: "/vragen", tekst: "Vragen van bezoekers", uitleg: "Korte, nagekeken antwoorden op wat mensen aan de balie vragen." },
    { href: "/overnemen", tekst: "Mag ik het aanpassen en uitdelen?", uitleg: "Ja, onder CC BY 4.0. Zo zet je je eigen naam erop en vermeld je de bron." },
  ],
  burgers: [
    { href: "/fiches/is-dit-echt", tekst: "Is dit echt?", uitleg: "Een vreemd bericht, telefoontje of filmpje: wat je doet bij twijfel." },
    { href: "/vragen/stem-van-familielid-vraagt-geld", tekst: "Een bekende stem vraagt geld", uitleg: "Iemand belt met de stem van je kind of kleinkind. Wat doe je?" },
    { href: "/vragen/afspraken-thuis-met-kind", tekst: "Afspraken thuis met je kind", uitleg: "Welke afspraken je maakt over chatbots en AI, met een kaart om op te hangen." },
    { href: "/begin-hier", tekst: "Nieuw in AI?", uitleg: "In tien minuten wat je moet weten, in gewone woorden." },
  ],
};
