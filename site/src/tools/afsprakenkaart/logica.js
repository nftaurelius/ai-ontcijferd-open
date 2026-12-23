/* =====================================================================
   REGELS PER CONTEXT. Redactionele keuzes, na te kijken door de eindredacteur.
   Elke context heeft acht vragen in dezelfde volgorde:
   tools, erin (nooit erin), wel, nooit (nooit voor), nakijken, vermelden, fout, herbekijken.
   type "een" = één keuze, type "meer" = meerdere keuzes. "aan" = standaard gekozen.
   In de kaarttekst wordt {tools} vervangen door wat je intikte bij de tools,
   {wie} door het aanspreekpunt en {termijn} door de termijn van vraag 8.
   ===================================================================== */
var DEEPFAKE_WERK = 'Beelden, geluid of video die echt lijken maar door AI gemaakt of veranderd zijn, krijgen altijd een vermelding. Dat vraagt de AI Act.';
var BIJLEREN_WERK = 'Wie AI gebruikt voor zijn werk, krijgt een korte uitleg op maat van hoe hij het gebruikt. Zo ondersteunen we de AI-geletterdheid die artikel 4 van de AI Act vraagt.';
var NAKIJKEN_WERK = [
  { id: 'alles', label: 'Alles wat AI maakt, kijken we na', aan: true, tekst: 'We kijken alles na wat AI maakt voor we het gebruiken: feiten, cijfers, namen, datums en bronnen.' },
  { id: 'buiten', label: 'Wat naar buiten gaat, kijken we altijd na', tekst: 'Wat naar buiten gaat, kijken we altijd na: feiten, cijfers, namen, datums en bronnen.' }
];
var FOUT_WERK = [
  { id: 'melden', label: 'Melden aan het aanspreekpunt, zonder schuldvraag', aan: true, tekst: 'Twijfel je of liep er iets mis? Meld het aan {wie}. Een fout melden is geen schuld bekennen: zo leren we allemaal.' },
  { id: 'meteen', label: 'Dezelfde dag melden als er gegevens in een tool terechtkwamen', tekst: 'Kwamen er gegevens in een AI-tool terecht die er niet in hoorden? Meld het dezelfde dag aan {wie}. Een fout melden is geen schuld bekennen.' }
];
function termijnen(lijst, standaard) {
  return lijst.map(function (m) {
    return { id: String(m), label: m === 12 ? 'Na een jaar' : 'Na ' + m + (m === 1 ? ' maand' : ' maanden'), aan: m === standaard, maanden: m };
  });
}

var REGELS = {
  werk: {
    naam: 'Op het werk',
    uitleg: 'Een bedrijf, organisatie, school als werkgever of zelfstandige met personeel',
    titel: 'Onze afspraken over AI',
    naamLabel: 'Naam van de organisatie of het team',
    nieuw: 'Elke nieuwe collega krijgt deze kaart.',
    vragen: [
      { id: 'tools', type: 'een', vraag: 'Welke AI-tools gebruiken we?', kop: 'Deze AI-tools gebruiken we', opties: [
        { id: 'lijst', label: 'Alleen de tools die we samen kozen', aan: true, tekst: 'We gebruiken alleen deze tools: {tools}. Een andere tool? Eerst vragen aan {wie}.' },
        { id: 'zakelijk', label: 'Alleen tools met een zakelijk account van de organisatie', tekst: 'We gebruiken alleen AI-tools met een zakelijk account van de organisatie, niet onze persoonlijke accounts. Nu zijn dat: {tools}.' },
        { id: 'vrij', label: 'Gratis tools mogen, maar alleen zonder gegevens van anderen', tekst: 'Gratis of persoonlijke AI-tools mogen, maar alleen voor taken zonder gegevens van klanten, collega\'s of de organisatie.' }
      ] },
      { id: 'erin', type: 'meer', vraag: 'Wat zetten we nooit in een AI-tool?', kop: 'Dit zetten we nooit in een AI-tool', opties: [
        { id: 'personen', label: 'Persoonsgegevens van klanten of collega\'s', aan: true, tekst: 'Persoonsgegevens van klanten of collega\'s: namen, adressen, telefoonnummers, rijksregisternummers.' },
        { id: 'gevoelig', label: 'Gegevens over gezondheid, geld of afkomst', aan: true, tekst: 'Gegevens over gezondheid, geld of afkomst van wie dan ook.' },
        { id: 'vertrouwelijk', label: 'Vertrouwelijke documenten', aan: true, tekst: 'Vertrouwelijke documenten: contracten, offertes, personeelsdossiers.' },
        { id: 'intern', label: 'Cijfers en plannen die nog niet openbaar zijn', aan: true, tekst: 'Interne cijfers en plannen die nog niet openbaar zijn.' },
        { id: 'wachtwoord', label: 'Wachtwoorden en toegangscodes', aan: true, tekst: 'Wachtwoorden, toegangscodes en sleutels.' }
      ] },
      { id: 'wel', type: 'meer', vraag: 'Waarvoor gebruiken we AI wel?', kop: 'Hiervoor gebruiken we AI wel', opties: [
        { id: 'schrijven', label: 'Een eerste versie van een tekst of mail', aan: true, tekst: 'Een eerste versie van een tekst of mail.' },
        { id: 'samenvatten', label: 'Openbare of eigen teksten samenvatten', aan: true, tekst: 'Openbare of eigen teksten samenvatten.' },
        { id: 'eenvoudig', label: 'Een tekst eenvoudiger of korter maken', aan: true, tekst: 'Een tekst eenvoudiger of korter maken.' },
        { id: 'ideeen', label: 'Ideeën verzamelen en brainstormen', aan: true, tekst: 'Ideeën verzamelen en brainstormen.' },
        { id: 'vertalen', label: 'Teksten zonder persoonsgegevens vertalen', aan: true, tekst: 'Teksten zonder persoonsgegevens vertalen.' },
        { id: 'formules', label: 'Formules, scripts of macro\'s laten voorstellen', tekst: 'Formules, scripts of macro\'s laten voorstellen, die we zelf testen.' }
      ] },
      { id: 'nooit', type: 'meer', vraag: 'Waarvoor gebruiken we AI nooit?', kop: 'Hiervoor gebruiken we geen AI', opties: [
        { id: 'beslissen', label: 'Beslissingen over mensen zonder dat een mens beslist', aan: true, tekst: 'Beslissingen over mensen (aanwerving, beoordeling, ontslag) zonder dat een mens beslist.' },
        { id: 'advies', label: 'Juridisch, medisch of financieel advies zonder nazicht', aan: true, tekst: 'Juridisch, medisch of financieel advies dat niemand met kennis van zaken naleest.' },
        { id: 'moeilijk', label: 'Gesprekken met mensen in een moeilijke situatie', aan: true, tekst: 'Gesprekken met mensen in een moeilijke situatie.' },
        { id: 'doenalsof', label: 'Doen alsof een mens antwoordt terwijl het AI is', aan: true, tekst: 'Doen alsof een mens antwoordt terwijl het AI is.' }
      ] },
      { id: 'nakijken', type: 'een', vraag: 'Hoe kijken we na wat AI maakt?', kop: 'Dit doen we altijd', slot: 'Wie iets verstuurt of publiceert, is er verantwoordelijk voor, niet de tool.', opties: NAKIJKEN_WERK },
      { id: 'vermelden', type: 'een', vraag: 'Wanneer zeggen we dat AI meedeed?', kop: 'Hier zeggen we dat AI meedeed', vast: DEEPFAKE_WERK, opties: [
        { id: 'altijd', label: 'Bij teksten voor klanten of publiek: altijd', tekst: 'Bij teksten voor klanten of publiek vermelden we het altijd.' },
        { id: 'groot', label: 'Bij teksten: als AI een groot deel schreef', aan: true, tekst: 'Bij teksten voor klanten of publiek vermelden we het als AI een groot deel schreef.' },
        { id: 'nagelezen', label: 'Bij teksten: niet apart, een mens leest alles na', tekst: 'Bij teksten vermelden we het niet apart: een mens leest alles na en neemt er de verantwoordelijkheid voor.' }
      ] },
      { id: 'fout', type: 'een', vraag: 'Wat doen we bij twijfel of een fout?', kop: 'Twijfel of een fout?', opties: FOUT_WERK },
      { id: 'herbekijken', type: 'een', vraag: 'Wanneer bekijken we de afspraken opnieuw?', kop: 'Bijleren en opnieuw bekijken', slot: BIJLEREN_WERK, opties: termijnen([3, 6, 12], 6) }
    ]
  },

  gemeente: {
    naam: 'In de gemeente',
    uitleg: 'Medewerkers van een gemeente, OCMW of ander lokaal bestuur',
    titel: 'Onze afspraken over AI',
    naamLabel: 'Naam van het bestuur of de dienst',
    nieuw: 'Elke nieuwe collega krijgt deze kaart.',
    vragen: [
      { id: 'tools', type: 'een', vraag: 'Welke AI-tools gebruiken we?', kop: 'Deze AI-tools gebruiken we', opties: [
        { id: 'lijst', label: 'Alleen de tools die het bestuur koos', aan: true, tekst: 'We gebruiken alleen deze tools: {tools}. Een andere tool? Eerst vragen aan {wie}.' },
        { id: 'overeenkomst', label: 'Alleen tools waarvoor het bestuur een overeenkomst heeft', tekst: 'We gebruiken alleen AI-tools waarvoor het bestuur een overeenkomst heeft, met ons werkaccount. Nu zijn dat: {tools}.' },
        { id: 'openbaar', label: 'Gratis publieke tools alleen met openbare informatie', tekst: 'Gratis publieke AI-tools gebruiken we alleen met informatie die al openbaar is: de website, publicaties, openbare besluiten.' }
      ] },
      { id: 'erin', type: 'meer', vraag: 'Wat zetten we nooit in een AI-tool?', kop: 'Dit zetten we nooit in een AI-tool', opties: [
        { id: 'inwoners', label: 'Gegevens van inwoners', aan: true, tekst: 'Gegevens van inwoners: namen, adressen, rijksregisternummers, dossiernummers.' },
        { id: 'dossiers', label: 'Sociale dossiers en gegevens van burgerzaken', aan: true, tekst: 'Alles uit sociale dossiers en van de dienst burgerzaken.' },
        { id: 'nietopenbaar', label: 'Niet-openbare stukken van college of raad', aan: true, tekst: 'Niet-openbare stukken van college of raad, en stukken in voorbereiding.' },
        { id: 'personeel', label: 'Gegevens van collega\'s en personeelsdossiers', aan: true, tekst: 'Gegevens van collega\'s en personeelsdossiers.' },
        { id: 'wachtwoord', label: 'Wachtwoorden en toegangscodes', aan: true, tekst: 'Wachtwoorden en toegangscodes.' }
      ] },
      { id: 'wel', type: 'meer', vraag: 'Waarvoor gebruiken we AI wel?', kop: 'Hiervoor gebruiken we AI wel', opties: [
        { id: 'klaretaal', label: 'Een tekst in klare taal herschrijven', aan: true, tekst: 'Een tekst in klare taal herschrijven.' },
        { id: 'eersteversie', label: 'Een eerste versie van een bericht of brief zonder persoonsgegevens', aan: true, tekst: 'Een eerste versie van een nieuwsbericht of brief, zonder persoonsgegevens.' },
        { id: 'samenvatten', label: 'Openbare documenten samenvatten', aan: true, tekst: 'Openbare documenten samenvatten.' },
        { id: 'vertalen', label: 'Algemene informatie vertalen voor anderstalige inwoners', aan: true, tekst: 'Algemene informatie vertalen voor anderstalige inwoners, nagelezen voor we ze publiceren.' },
        { id: 'ideeen', label: 'Ideeën voor een campagne of activiteit', aan: true, tekst: 'Ideeën verzamelen voor een campagne of activiteit.' }
      ] },
      { id: 'nooit', type: 'meer', vraag: 'Waarvoor gebruiken we AI nooit?', kop: 'Hiervoor gebruiken we geen AI', opties: [
        { id: 'beslissen', label: 'Beslissen over aanvragen, steun, vergunningen of boetes', aan: true, tekst: 'Beslissen over aanvragen, steun, vergunningen of boetes.' },
        { id: 'chatbot', label: 'Een chatbot laten antwoorden zonder te zeggen dat het een chatbot is', aan: true, tekst: 'Een inwoner laten antwoorden door een chatbot zonder te zeggen dat het een chatbot is.' },
        { id: 'juridisch', label: 'Juridische adviezen zonder nazicht door de juridische dienst', aan: true, tekst: 'Juridische adviezen die de juridische dienst niet naleest.' },
        { id: 'kwetsbaar', label: 'Gesprekken met inwoners in een kwetsbare situatie', aan: true, tekst: 'Gesprekken met inwoners in een kwetsbare situatie.' }
      ] },
      { id: 'nakijken', type: 'een', vraag: 'Hoe kijken we na wat AI maakt?', kop: 'Dit doen we altijd', slot: 'Wie iets verstuurt of publiceert, is er verantwoordelijk voor, niet de tool.', opties: [
        { id: 'alles', label: 'Alles wat AI maakt, kijken we na', aan: true, tekst: 'We kijken alles na wat AI maakt voor we het gebruiken: feiten, cijfers, namen, datums, regels en bronnen.' },
        { id: 'buiten', label: 'Wat naar inwoners of de raad gaat, kijken we altijd na', tekst: 'Wat naar inwoners, partners of de raad gaat, kijken we altijd na: feiten, cijfers, namen, datums, regels en bronnen.' }
      ] },
      { id: 'vermelden', type: 'een', vraag: 'Wanneer zeggen we dat AI meedeed?', kop: 'Hier zeggen we dat AI meedeed', vast: DEEPFAKE_WERK, opties: [
        { id: 'altijd', label: 'Bij teksten voor inwoners: altijd', tekst: 'Bij teksten voor inwoners vermelden we het altijd.' },
        { id: 'groot', label: 'Bij teksten: als AI een groot deel schreef', aan: true, tekst: 'Bij teksten voor inwoners vermelden we het als AI een groot deel schreef.' },
        { id: 'nagelezen', label: 'Bij teksten: niet apart, een mens leest alles na', tekst: 'Bij teksten vermelden we het niet apart: een mens leest alles na en neemt er de verantwoordelijkheid voor.' }
      ] },
      { id: 'fout', type: 'een', vraag: 'Wat doen we bij twijfel of een fout?', kop: 'Twijfel of een fout?', opties: [
        { id: 'melden', label: 'Melden aan het aanspreekpunt, zonder schuldvraag', aan: true, tekst: 'Twijfel je of liep er iets mis? Meld het aan {wie}. Een fout melden is geen schuld bekennen: zo leren we allemaal.' },
        { id: 'dpo', label: 'Bij gegevens van inwoners: meteen ook de DPO verwittigen', tekst: 'Twijfel je of liep er iets mis? Meld het aan {wie}. Kwamen er gegevens van inwoners in een AI-tool terecht? Verwittig dan dezelfde dag ook de functionaris voor gegevensbescherming (DPO). Een fout melden is geen schuld bekennen.' }
      ] },
      { id: 'herbekijken', type: 'een', vraag: 'Wanneer bekijken we de afspraken opnieuw?', kop: 'Bijleren en opnieuw bekijken', slot: BIJLEREN_WERK, opties: termijnen([3, 6, 12], 6) }
    ]
  },

  vereniging: {
    naam: 'In de vereniging',
    uitleg: 'Bestuur en vrijwilligers van een club, jeugdbeweging of vzw',
    titel: 'Onze afspraken over AI',
    naamLabel: 'Naam van de vereniging',
    nieuw: 'Elke nieuwe bestuurder of vrijwilliger krijgt deze kaart.',
    vragen: [
      { id: 'tools', type: 'een', vraag: 'Welke AI-tools gebruiken we?', kop: 'Deze AI-tools gebruiken we', opties: [
        { id: 'lijst', label: 'Alleen de tools die we samen kozen', aan: true, tekst: 'Voor de vereniging gebruiken we alleen deze tools: {tools}. Een andere tool? Eerst vragen aan {wie}.' },
        { id: 'vrij', label: 'Ieder zijn eigen tools, maar zonder gegevens van leden', tekst: 'Iedereen mag zijn eigen AI-tools gebruiken voor de vereniging, maar nooit met gegevens van leden.' },
        { id: 'pertaak', label: 'We spreken per taak af welke tool', tekst: 'We spreken per taak af welke AI-tool we gebruiken. {wie} beslist bij twijfel.' }
      ] },
      { id: 'erin', type: 'meer', vraag: 'Wat zetten we nooit in een AI-tool?', kop: 'Dit zetten we nooit in een AI-tool', opties: [
        { id: 'leden', label: 'Ledenlijsten en gegevens van leden', aan: true, tekst: 'Ledenlijsten en gegevens van leden: namen, adressen, telefoonnummers, geboortedatums.' },
        { id: 'fotos', label: 'Foto\'s van leden, zeker van kinderen', aan: true, tekst: 'Foto\'s van leden, zeker van kinderen.' },
        { id: 'gevoelig', label: 'Gegevens over gezondheid of geld van leden', aan: true, tekst: 'Gegevens over gezondheid of geld van leden.' },
        { id: 'wachtwoord', label: 'Wachtwoorden van website, sociale media of bank', aan: true, tekst: 'Wachtwoorden van de website, sociale media of de bank.' },
        { id: 'intern', label: 'Verslagen en financiën die nog niet gedeeld mogen worden', aan: true, tekst: 'Verslagen en financiën die nog niet gedeeld mogen worden.' }
      ] },
      { id: 'wel', type: 'meer', vraag: 'Waarvoor gebruiken we AI wel?', kop: 'Hiervoor gebruiken we AI wel', opties: [
        { id: 'uitnodiging', label: 'Een uitnodiging, affiche of bericht voor sociale media', aan: true, tekst: 'Een uitnodiging, affiche of bericht voor sociale media.' },
        { id: 'verslag', label: 'Een verslag uitschrijven uit eigen notities', aan: true, tekst: 'Een verslag uitschrijven uit eigen notities, zonder gegevens van leden.' },
        { id: 'ideeen', label: 'Ideeën voor activiteiten', aan: true, tekst: 'Ideeën verzamelen voor activiteiten.' },
        { id: 'subsidie', label: 'Een eerste versie van een subsidieaanvraag', aan: true, tekst: 'Een eerste versie van een subsidieaanvraag, die het bestuur naleest.' },
        { id: 'vertalen', label: 'Teksten vertalen', tekst: 'Teksten vertalen.' }
      ] },
      { id: 'nooit', type: 'meer', vraag: 'Waarvoor gebruiken we AI nooit?', kop: 'Hiervoor gebruiken we geen AI', opties: [
        { id: 'beslissen', label: 'Beslissen wie lid wordt of steun krijgt', aan: true, tekst: 'Beslissen wie lid wordt, meedoet of steun krijgt.' },
        { id: 'beelden', label: 'Beelden van echte mensen maken of aanpassen zonder toestemming', aan: true, tekst: 'Beelden of stemmen van echte mensen maken of aanpassen zonder hun toestemming.' },
        { id: 'naam', label: 'Berichten sturen in naam van iemand die het niet weet', aan: true, tekst: 'Berichten sturen in naam van iemand die het niet weet.' },
        { id: 'persoonlijk', label: 'Gesprekken over persoonlijke problemen van leden', aan: true, tekst: 'Gesprekken over persoonlijke problemen van leden.' }
      ] },
      { id: 'nakijken', type: 'een', vraag: 'Hoe kijken we na wat AI maakt?', kop: 'Dit doen we altijd', slot: 'Wie iets verstuurt of publiceert, is er verantwoordelijk voor, niet de tool.', opties: [
        { id: 'alles', label: 'Alles wat AI maakt, kijken we na', aan: true, tekst: 'We kijken alles na wat AI maakt voor we het gebruiken: data, uren, plaatsen, namen en bedragen.' },
        { id: 'buiten', label: 'Wat naar leden of publiek gaat, kijken we altijd na', tekst: 'Wat naar leden, ouders of publiek gaat, kijken we altijd na: data, uren, plaatsen, namen en bedragen.' }
      ] },
      { id: 'vermelden', type: 'een', vraag: 'Wanneer zeggen we dat AI meedeed?', kop: 'Hier zeggen we dat AI meedeed', vast: DEEPFAKE_WERK, opties: [
        { id: 'altijd', label: 'Bij teksten en affiches: altijd', tekst: 'Bij teksten en affiches vermelden we het altijd.' },
        { id: 'groot', label: 'Bij teksten: als AI een groot deel maakte', aan: true, tekst: 'Bij teksten en affiches vermelden we het als AI een groot deel maakte.' },
        { id: 'nagelezen', label: 'Bij teksten: niet apart, een mens leest alles na', tekst: 'Bij teksten vermelden we het niet apart: iemand van het bestuur leest alles na.' }
      ] },
      { id: 'fout', type: 'een', vraag: 'Wat doen we bij twijfel of een fout?', kop: 'Twijfel of een fout?', opties: [
        { id: 'melden', label: 'Melden aan het aanspreekpunt, zonder schuldvraag', aan: true, tekst: 'Twijfel je of liep er iets mis? Meld het aan {wie}. Een fout melden is geen schuld bekennen: zo leren we allemaal.' },
        { id: 'meteen', label: 'Meteen melden als er gegevens van leden in een tool terechtkwamen', tekst: 'Kwamen er gegevens van leden in een AI-tool terecht? Meld het meteen aan {wie}. Een fout melden is geen schuld bekennen.' }
      ] },
      { id: 'herbekijken', type: 'een', vraag: 'Wanneer bekijken we de afspraken opnieuw?', kop: 'Bijleren en opnieuw bekijken', slot: 'Wie voor de vereniging AI gebruikt, krijgt een korte uitleg op maat van hoe hij het gebruikt.', opties: termijnen([3, 6, 12], 12) }
    ]
  },

  klas: {
    naam: 'In de klas',
    uitleg: 'Een leraar met een klas, lager of secundair onderwijs',
    titel: 'Onze klasafspraken over AI',
    naamLabel: 'Klas, vak of school',
    wieLabel: 'Bij wie kunnen leerlingen terecht?',
    wieHulp: 'Bijvoorbeeld: meester Tom, juf Sara of de leerlingbegeleiding.',
    nieuw: 'Een nieuwe leerling krijgt deze kaart.',
    vragen: [
      { id: 'tools', type: 'een', vraag: 'Welke AI-tools gebruiken we in de klas?', kop: 'Deze AI-tools gebruiken we', opties: [
        { id: 'school', label: 'Alleen de tools die de school aanbiedt', aan: true, tekst: 'We gebruiken alleen de AI-tools die de school aanbiedt: {tools}.' },
        { id: 'opdracht', label: 'Alleen de tools die de leraar bij een opdracht noemt', tekst: 'We gebruiken alleen de AI-tools die de leraar bij een opdracht noemt.' },
        { id: 'geen', label: 'Geen AI-tools, tenzij de leraar het anders zegt', tekst: 'In deze klas gebruiken we geen AI-tools, tenzij de leraar het bij een opdracht anders zegt.' }
      ] },
      { id: 'erin', type: 'meer', vraag: 'Wat zet je nooit in een AI-tool?', kop: 'Dit zet je nooit in een AI-tool', opties: [
        { id: 'jezelf', label: 'Je naam, adres, telefoonnummer of school', aan: true, tekst: 'Je volledige naam, adres, telefoonnummer of school.' },
        { id: 'fotos', label: 'Foto\'s van jezelf, klasgenoten of leraren', aan: true, tekst: 'Foto\'s van jezelf, klasgenoten of leraren.' },
        { id: 'vertrouwen', label: 'Wat iemand je in vertrouwen vertelde', aan: true, tekst: 'Wat een klasgenoot of vriend je in vertrouwen vertelde.' },
        { id: 'punten', label: 'Punten, rapporten of toetsen van anderen', aan: true, tekst: 'Punten, rapporten of toetsen van anderen.' },
        { id: 'wachtwoord', label: 'Wachtwoorden', aan: true, tekst: 'Wachtwoorden en codes.' }
      ] },
      { id: 'wel', type: 'meer', vraag: 'Waarvoor mag AI?', kop: 'Hiervoor mag AI, als de opdracht het toelaat', vast: 'De leraar zegt bij elke opdracht hoeveel AI mag: geen AI, AI voor ideeën, AI als hulp met vermelding, of AI vrij.', opties: [
        { id: 'uitleg', label: 'Uitleg vragen over iets wat je niet begrijpt', aan: true, tekst: 'Uitleg vragen over iets wat je niet begrijpt.' },
        { id: 'oefenen', label: 'Oefenvragen maken om te leren', aan: true, tekst: 'Oefenvragen laten maken om mee te leren.' },
        { id: 'ideeen', label: 'Ideeën zoeken om mee te starten', aan: true, tekst: 'Ideeën zoeken om mee te starten.' },
        { id: 'taal', label: 'Je eigen tekst laten nakijken op taalfouten', aan: true, tekst: 'Je eigen tekst laten nakijken op taalfouten.' },
        { id: 'bron', label: 'Een bron zoeken, die je zelf nakijkt', tekst: 'Een bron zoeken, die je daarna zelf nakijkt.' }
      ] },
      { id: 'nooit', type: 'meer', vraag: 'Waarvoor gebruik je AI nooit?', kop: 'Hiervoor gebruik je geen AI', opties: [
        { id: 'indienen', label: 'Een taak of toets laten maken en indienen als eigen werk', aan: true, tekst: 'Een taak of toets laten maken en indienen als je eigen werk.' },
        { id: 'beelden', label: 'Beelden of filmpjes maken van echte mensen', aan: true, tekst: 'Beelden, stemmen of filmpjes maken van echte mensen, ook niet voor de grap.' },
        { id: 'pesten', label: 'Pesten, beledigen of iemand nadoen', aan: true, tekst: 'Iemand pesten, beledigen of nadoen.' },
        { id: 'zorgen', label: 'Als enige gesprekspartner bij zorgen of verdriet', aan: true, tekst: 'Als enige gesprekspartner bij zorgen of verdriet: daarvoor ga je naar een mens, op school of thuis.' }
      ] },
      { id: 'nakijken', type: 'een', vraag: 'Hoe kijk je na wat AI zegt?', kop: 'Dit doe je altijd', opties: [
        { id: 'tweede', label: 'Feiten nakijken in een tweede bron', aan: true, tekst: 'AI kan heel zeker klinken en toch fout zijn. Feiten kijk je na in een tweede bron, en je kunt uitleggen wat je indient.' },
        { id: 'mondeling', label: 'Feiten nakijken, en je werk mondeling kunnen uitleggen', tekst: 'AI kan heel zeker klinken en toch fout zijn. Feiten kijk je na in een tweede bron. De leraar kan je vragen je werk mondeling uit te leggen.' }
      ] },
      { id: 'vermelden', type: 'een', vraag: 'Hoe zeg je dat je AI gebruikte?', kop: 'Zo zeg je dat je AI gebruikte', vast: 'De leraar gebruikt een AI-detector nooit als enig bewijs.', opties: [
        { id: 'zin', label: 'Een zin onderaan de taak', aan: true, tekst: 'Onderaan je taak schrijf je: "Ik gebruikte [tool] om [waarvoor]."' },
        { id: 'gesprek', label: 'Je bewaart het gesprek met de chatbot', tekst: 'Je bewaart je gesprek met de chatbot en toont het als de leraar erom vraagt.' },
        { id: 'allebei', label: 'Allebei', tekst: 'Onderaan je taak schrijf je: "Ik gebruikte [tool] om [waarvoor]." En je bewaart je gesprek met de chatbot, om te tonen als de leraar erom vraagt.' }
      ] },
      { id: 'fout', type: 'een', vraag: 'Wat doe je bij twijfel of als het misliep?', kop: 'Twijfel, of liep het mis?', opties: [
        { id: 'tweedekans', label: 'Eerlijk zeggen geeft een nieuwe kans', aan: true, tekst: 'Twijfel je of iets mag? Vraag het aan {wie}. Wie eerlijk zegt dat het misliep, krijgt een nieuwe kans.' },
        { id: 'voorindienen', label: 'Vragen voor je indient', tekst: 'Twijfel je of iets mag? Vraag het aan {wie} voor je de opdracht indient.' }
      ] },
      { id: 'herbekijken', type: 'een', vraag: 'Wanneer bekijken we de afspraken opnieuw?', kop: 'Opnieuw bekijken', slot: 'De leraar legt uit waarom deze afspraken er zijn; je mag altijd vragen waarom.', opties: termijnen([1, 3, 6], 3) }
    ]
  },

  gezin: {
    naam: 'Thuis',
    uitleg: 'Ouders en kinderen, of iedereen die samenwoont',
    titel: 'Onze afspraken thuis over AI',
    naamLabel: 'Naam van het gezin (mag leeg blijven)',
    wieLabel: 'Bij wie kun je terecht?',
    wieHulp: 'Bijvoorbeeld: mama, papa of oma.',
    nieuw: '',
    vragen: [
      { id: 'tools', type: 'een', vraag: 'Welke AI-apps gebruiken we?', kop: 'Deze AI-apps gebruiken we', opties: [
        { id: 'samen', label: 'Alleen apps die we samen kozen', aan: true, tekst: 'We gebruiken alleen deze AI-apps: {tools}. Een nieuwe app vragen we eerst.' },
        { id: 'vragen', label: 'Een nieuwe AI-app vragen we eerst', tekst: 'Voor je een nieuwe AI-app gebruikt, vraag je het eerst aan {wie}.' },
        { id: 'begeleid', label: 'AI gebruiken we samen met een volwassene', tekst: 'AI gebruiken we samen met een volwassene erbij.' }
      ] },
      { id: 'erin', type: 'meer', vraag: 'Wat zet je nooit in een AI-app?', kop: 'Dit zet je nooit in een AI-app', opties: [
        { id: 'jezelf', label: 'Je volledige naam, adres, school of telefoonnummer', aan: true, tekst: 'Je volledige naam, adres, school of telefoonnummer.' },
        { id: 'fotos', label: 'Foto\'s of filmpjes van jezelf of anderen', aan: true, tekst: 'Foto\'s of filmpjes van jezelf of anderen.' },
        { id: 'geheimen', label: 'Geheimen van vrienden of familie', aan: true, tekst: 'Geheimen van vrienden of familie.' },
        { id: 'wachtwoord', label: 'Wachtwoorden en codes', aan: true, tekst: 'Wachtwoorden en codes.' },
        { id: 'bank', label: 'Gegevens van een bankkaart', aan: true, tekst: 'Gegevens van een bankkaart.' }
      ] },
      { id: 'wel', type: 'meer', vraag: 'Waarvoor gebruiken we AI wel?', kop: 'Hiervoor gebruiken we AI wel', opties: [
        { id: 'huiswerk', label: 'Uitleg vragen bij huiswerk', aan: true, tekst: 'Uitleg vragen bij huiswerk. Het huiswerk zelf maak je zelf.' },
        { id: 'ontdekken', label: 'Samen iets leren of ontdekken', aan: true, tekst: 'Samen iets leren of ontdekken.' },
        { id: 'fun', label: 'Een verhaal of tekening maken voor de fun', aan: true, tekst: 'Een verhaal of tekening maken voor de fun.' },
        { id: 'taal', label: 'Oefenen in een andere taal', tekst: 'Oefenen in een andere taal.' },
        { id: 'plannen', label: 'Ideeën voor een uitstap, recept of cadeau', tekst: 'Ideeën zoeken voor een uitstap, recept of cadeau.' }
      ] },
      { id: 'nooit', type: 'meer', vraag: 'Waarvoor gebruiken we AI nooit?', kop: 'Hiervoor gebruiken we geen AI', opties: [
        { id: 'huiswerk', label: 'Huiswerk laten maken en indienen als eigen werk', aan: true, tekst: 'Huiswerk laten maken en indienen als je eigen werk.' },
        { id: 'beelden', label: 'Beelden van echte mensen maken of veranderen', aan: true, tekst: 'Beelden of stemmen van echte mensen maken of veranderen, ook niet voor de grap.' },
        { id: 'zorgen', label: 'Met zorgen of verdriet alleen naar een chatbot gaan', aan: true, tekst: 'Met zorgen of verdriet alleen naar een chatbot gaan. Daarvoor praat je met {wie} of een andere volwassene die je vertrouwt.' },
        { id: 'kopen', label: 'Iets kopen of je ergens inschrijven zonder te vragen', aan: true, tekst: 'Iets kopen of je ergens voor inschrijven zonder het te vragen.' }
      ] },
      { id: 'nakijken', type: 'een', vraag: 'Hoe kijken we na wat AI zegt?', kop: 'Dit doen we altijd', opties: [
        { id: 'tweede', label: 'Wat belangrijk is, vragen we na', aan: true, tekst: 'AI kan heel zeker klinken en toch fout zijn. Wat belangrijk is, kijken we na in een tweede bron of vragen we aan een volwassene.' },
        { id: 'samen', label: 'Bij twijfel zoeken we het samen op', tekst: 'AI kan heel zeker klinken en toch fout zijn. Twijfel je of iets klopt, dan zoeken we het samen op.' }
      ] },
      { id: 'vermelden', type: 'een', vraag: 'Wanneer zeggen we dat AI meedeed?', kop: 'Hier zeggen we dat AI meedeed', vast: 'Lijkt een beeld, stem of filmpje echt maar maakte AI het? Dan zeggen we dat altijd als we het delen.', opties: [
        { id: 'altijd', label: 'Op school zeg je altijd dat je AI gebruikte', aan: true, tekst: 'Op school zeg je altijd wanneer je AI gebruikte, ook als het mocht.' },
        { id: 'leraar', label: 'Op school volg je de afspraken van de leraar', tekst: 'Op school volg je de afspraken van de leraar, en je zegt eerlijk wanneer je AI gebruikte.' }
      ] },
      { id: 'fout', type: 'een', vraag: 'Iets raars gezien of misgelopen?', kop: 'Iets raars gezien of misgelopen?', opties: [
        { id: 'vertellen', label: 'Vertellen, zonder straf', aan: true, tekst: 'Vertel het aan {wie}. Je krijgt daar geen straf voor.' },
        { id: 'meteen', label: 'Meteen vertellen, ook \'s avonds', tekst: 'Vertel het meteen aan {wie}, ook als het \'s avonds is. Samen zoeken we een oplossing, en je krijgt geen straf.' }
      ] },
      { id: 'herbekijken', type: 'een', vraag: 'Wanneer bekijken we de afspraken opnieuw?', kop: 'Opnieuw bekijken', slot: 'Ook de volwassenen vertellen eerlijk waarvoor zij AI gebruiken.', opties: termijnen([1, 3, 6], 3) }
    ]
  }
};
AO.REGELS = REGELS;
AO.VOLGORDE = ['klas', 'werk', 'gemeente', 'vereniging', 'gezin'];
AO.VRAAG_IDS = ['tools', 'erin', 'wel', 'nooit', 'nakijken', 'vermelden', 'fout', 'herbekijken'];
AO.MAX = { n: 80, a: 120, t: 200, x: 300 };

/* =====================================================================
   LOGICA (zonder pagina, testbaar)
   ===================================================================== */
AO.standaardKeuzes = function (ctx) {
  var k = {};
  REGELS[ctx].vragen.forEach(function (v) {
    var aan = v.opties.filter(function (o) { return o.aan; }).map(function (o) { return o.id; });
    k[v.id] = v.type === 'een' ? (aan[0] || v.opties[0].id) : aan;
  });
  return k;
};
AO.standaardStaat = function (ctx) {
  ctx = REGELS[ctx] ? ctx : 'werk';
  return { c: ctx, n: '', d: AO.vandaagIso(), a: '', t: '', x: '', k: AO.standaardKeuzes(ctx) };
};
AO.kort = function (s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, max);
};
// Houdt alleen geldige keuzes over; ontbrekende vragen krijgen hun standaard.
AO.zuiver = function (ruw) {
  if (!ruw || typeof ruw !== 'object' || !REGELS[ruw.c]) return null;
  var uit = AO.standaardStaat(ruw.c);
  uit.n = AO.kort(ruw.n, AO.MAX.n);
  uit.a = AO.kort(ruw.a, AO.MAX.a);
  uit.t = AO.kort(ruw.t, AO.MAX.t);
  uit.x = AO.kort(ruw.x, AO.MAX.x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(ruw.d || '')) uit.d = ruw.d;
  var k = ruw.k && typeof ruw.k === 'object' ? ruw.k : {};
  REGELS[ruw.c].vragen.forEach(function (v) {
    var ids = v.opties.map(function (o) { return o.id; });
    if (v.type === 'een') {
      if (ids.indexOf(k[v.id]) >= 0) uit.k[v.id] = k[v.id];
    } else if (Array.isArray(k[v.id])) {
      uit.k[v.id] = ids.filter(function (id) { return k[v.id].indexOf(id) >= 0; });
    }
  });
  return uit;
};
AO.codeerStaat = function (staat) {
  return naarB64(JSON.stringify({ v: 1, c: staat.c, n: staat.n, d: staat.d, a: staat.a, t: staat.t, x: staat.x, k: staat.k }));
};
AO.decodeerStaat = function (code) {
  try {
    var ruw = JSON.parse(vanB64(code));
    if (!ruw || ruw.v !== 1) return null;
    return AO.zuiver(ruw);
  } catch (fout) { return null; }
};
AO.plusMaanden = function (iso, maanden) {
  var p = iso.split('-').map(Number), j = p[0], m = p[1] - 1 + maanden, d = p[2];
  j += Math.floor(m / 12); m = m % 12;
  var laatste = new Date(Date.UTC(j, m + 1, 0)).getUTCDate();
  return j + '-' + String(m + 1).padStart(2, '0') + '-' + String(Math.min(d, laatste)).padStart(2, '0');
};
function invullen(tekst, staat, ctx) {
  var wie = staat.a.trim() || (ctx === 'klas' ? 'de leraar' : ctx === 'gezin' ? 'een ouder' : 'het aanspreekpunt');
  var tools = staat.t.trim() || '[nog in te vullen]';
  return tekst.replace(/\{wie\}/g, wie).replace(/\{tools\}/g, tools);
}
// De kaart als gegevens: titel, ondertitel, aanspreekpunt en acht blokken met regels.
AO.maakKaart = function (staat) {
  var r = REGELS[staat.c];
  var herOptie = null;
  var blokken = r.vragen.map(function (v) {
    var gekozen = v.type === 'een' ? [staat.k[v.id]] : staat.k[v.id];
    var regels = [];
    if (v.vast) regels.push(v.vast);
    v.opties.forEach(function (o) {
      if (gekozen.indexOf(o.id) >= 0) {
        if (v.id === 'herbekijken') herOptie = o;
        else regels.push(invullen(o.tekst, staat, staat.c));
      }
    });
    if (v.id === 'herbekijken') {
      var m = herOptie ? herOptie.maanden : 6;
      if (r.nieuw) regels.push(r.nieuw);
      regels.push('We bekijken deze afspraken opnieuw op ' + AO.datumLeesbaar(AO.plusMaanden(staat.d, m)) + ', of eerder als er een nieuwe tool bijkomt.');
    }
    if (v.slot) regels.push(invullen(v.slot, staat, staat.c));
    if (v.type === 'meer' && gekozen.length === 0) regels.push(v.id === 'wel' ? 'Nog niets afgesproken.' : 'Geen afspraak gekozen.');
    return { kop: v.kop, regels: regels };
  });
  var sub = [staat.n.trim(), staat.d ? 'besproken op ' + AO.datumLeesbaar(staat.d) : ''].filter(Boolean).join(' · ');
  var wieLabel = staat.c === 'klas' || staat.c === 'gezin' ? 'Vragen of twijfels? Je kunt terecht bij: ' : 'Aanspreekpunt voor vragen, twijfels en fouten: ';
  return {
    titel: r.titel,
    sub: sub,
    wie: staat.a.trim() ? wieLabel + staat.a.trim() : '',
    blokken: blokken,
    extra: staat.x.trim(),
    voet: 'Gemaakt met de Afsprakenkaart van AI Ontcijferd (aiontcijferd.be/afsprakenkaart) · CC BY 4.0 · geen juridisch advies'
  };
};
AO.kaartAlsTekst = function (kaart) {
  var regels = [kaart.titel.toUpperCase()];
  if (kaart.sub) regels.push(kaart.sub);
  if (kaart.wie) regels.push(kaart.wie);
  kaart.blokken.forEach(function (b, i) {
    regels.push('', (i + 1) + '. ' + b.kop);
    b.regels.forEach(function (t) { regels.push('- ' + t); });
  });
  if (kaart.extra) regels.push('', 'Ook afgesproken', '- ' + kaart.extra);
  regels.push('', kaart.voet);
  return regels.join('\n');
};
