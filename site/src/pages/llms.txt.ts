// llms.txt: een overzicht van de site voor AI-assistenten (zie llmstxt.org).
import { alleEdities } from "../lib/edities";
import { alleDossiers } from "../lib/plus";
import { alleTermen } from "../lib/jargon";
import { alleToepassingen } from "../lib/toepassingen";
import { alleTools } from "../lib/tools";
import { beschikbarePakketten } from "../lib/materiaal";

export function GET() {
  const edities = alleEdities();
  const regels = [
    "# AI Ontcijferd",
    "",
    "> Wekelijkse analyse van wat er in AI gebeurt en wat het betekent voor Vlaanderen (België): onderwijs, werk, lokale overheden, zelfstandigen, bibliotheken en burgers. AI zonder hype. Door Duncan Panis. Nederlandstalig.",
    "",
    "Elke editie geeft per onderwerp wat er gebeurde, waarom het ertoe doet voor Vlaanderen en een hype-meter (sterk overroepen, overroepen, terecht, onderschat, sterk onderschat). Claims van bedrijven over hun eigen producten krijgen het label 'volgens de maker'. De site wordt grotendeels gemaakt door AI-agents en nagelezen door een menselijke eindredacteur. Alle inhoud valt onder CC BY 4.0: hergebruik mag met vermelding van AI Ontcijferd en een link.",
    "",
    "## Kernpagina's",
    "",
    "- [Edities](https://aiontcijferd.be/edities): alle weekedities van de Stand van AI",
    "- [Plus](https://aiontcijferd.be/plus): dagelijkse dagbrief met het AI-nieuws per doelgroep, en uitgebreide dossiers",
    "- [AI Act-kompas](https://aiontcijferd.be/ai-act): wat de Europese AI-verordening betekent voor scholen, gemeenten, kmo's en burgers in Vlaanderen",
    "- [Wat kan AI al?](https://aiontcijferd.be/wat-kan-ai): demo's en praktijkvoorbeelden van AI, met bron en kanttekening, per doelgroep",
    "- [Jargonfilter](https://aiontcijferd.be/jargon): AI-termen in gewoon Nederlands",
    "- [Fiches](https://aiontcijferd.be/fiches): praktische checklists",
    "- [Voor wie?](https://aiontcijferd.be/voor): per doelgroep de vragen, tools en onderwerpen",
    "- [Terugblik](https://aiontcijferd.be/terugblik): alle hype-meter-oordelen, met terugblik op wie gelijk had",
    "- [Onderzoek](https://aiontcijferd.be/onderzoek): wat AI Ontcijferd zelf meet (AI-barometer, voorspellingsregister, bevragingen), met methode, grenzen, open data (CSV, YAML) en citeerregel per meting",
    "- [Het lab](https://aiontcijferd.be/lab): archief van echte experimenten met AI-modellen, met model, datum, opdracht, de uitvoer zoals ze was en wat niet werkte. Geen ranglijst.",
    "- [Voorspellingen](https://aiontcijferd.be/voorspellingen): voorspellingsregister over AI voor 2027, met kansen, vooraf vastgelegde criteria, Brier-score en kalibratie, plus een register van uitspraken van anderen",
    "- [Gratis](https://aiontcijferd.be/gratis): gratis tools en open lesmateriaal (Creative Commons) over AI",
    "- [Open lesmateriaal](https://aiontcijferd.be/materiaal): lespakketten, lezingen en een AI-cursus om te downloaden en met AI aan te passen; handleiding op /materiaal/gebruiken",
    "- [Zo werken we](https://aiontcijferd.be/zo-werken-we): werkwijze, bronregels en redactiestatuut",
    "- [De AI-cursus](https://aiontcijferd.be/cursus): een volledige, tool-onafhankelijke cursus om met AI te leren werken, online en als PDF",
    "- [Werkwijzen](https://aiontcijferd.be/werkwijzen): prompts, skills en agents om AI verstandig te gebruiken, met bijsluiter",
    "- [Begin hier](https://aiontcijferd.be/begin-hier): AI in tien minuten, voor wie nieuw is",
    "- [AI in gewone taal](https://aiontcijferd.be/gewone-taal): vijf bladen over AI in eenvoudige taal (korte zinnen, grote letters, één A4) voor wie moeilijk leest of Nederlands leert",
    "- [Niveaucheck](https://aiontcijferd.be/niveaucheck): vijf vragen, een niveau van N0 (Nieuwsgierig) tot N4 (Bouwer), met wat je hierna leert",
    "- [Vragen over AI](https://aiontcijferd.be/vragen): echte vragen over AI (privacy, nepbeelden, afspraken, de AI Act, werk) met een kort, nagekeken antwoord en bronnen, elk op een eigen pagina",
    "- [Wegwijzer](https://aiontcijferd.be/wegwijzer): wat anderen in Vlaanderen al goed aanbieden over AI (richtlijnen, lesmateriaal, opleidingen, hulp), per doelgroep, met prijs, licentie en datum van controle",
    "- [Wat doen Vlaamse gemeenten met AI?](https://aiontcijferd.be/gemeenten-en-ai): voorbeelden van Vlaamse steden en gemeenten per thema (chatbots voor inwoners, hulp voor medewerkers, besluiten, camera's, archief), met status en bron; elk kwartaal bijgewerkt",
    "- [Digitale transformatie begint bij taken](https://aiontcijferd.be/digitale-transformatie): begrippen, vier stappen en tien bevindingen over AI invoeren en mensen meenemen, elk met bron, beperking en hoe zeker het is; elk kwartaal bijgewerkt",
    "- [Digitale soevereiniteit: kun je nog weg?](https://aiontcijferd.be/digitale-soevereiniteit): hoe afhankelijk Vlaamse gemeenten zijn van enkele grote leveranciers, wat kan misgaan, wat overstappen elders kostte, en zes vragen voor je eigen organisatie; elk kwartaal bijgewerkt",
    "- [Wat weten we echt over leren met AI?](https://aiontcijferd.be/leren-met-ai): tien bevindingen uit onderzoek over leren met AI, met soort bewijs, beperking en bron, vier vuistregels voor de klas en Vlaamse cijfers; elk kwartaal bijgewerkt",
    "- [Wat weten we echt over AI en werk?](https://aiontcijferd.be/ai-en-werk): negen bevindingen over jobs, starters, productiviteit en loon, met soort bewijs, beperking en bron, en Belgische en Vlaamse cijfers; elk kwartaal bijgewerkt",
    "- [AI in Vlaanderen in cijfers](https://aiontcijferd.be/ai-in-vlaanderen): de recentste cijfers over AI-gebruik bij mensen, bedrijven, werknemers en scholen, met bron en grens, en wat niemand meet; ook als CSV",
    "- [Claimcheck](https://aiontcijferd.be/claimcheck): beweringen over AI die vaak rondgaan, met een oordeel en de bron",
    "- [Draaiboek voor een AI-week](https://aiontcijferd.be/ai-week): zes dagen met bestaande open lespakketten en een planning van tien weken",
    "- [Redactie in een doos](https://aiontcijferd.be/redactie-in-een-doos): de werkwijze en code om zelf een nieuwsbrief te maken met AI-agents en een menselijke eindredacteur",
    "- [Nieuwe profielen](https://aiontcijferd.be/profielen): elf rollen die AI in organisaties doet ontstaan of groeien, met waarom nu, voor wie, intern doorgroeien en Belgische vacatures als bewijs; elk kwartaal bijgewerkt",
    "- [Bijsluiters van AI-tools](https://aiontcijferd.be/bijsluiters): wat ChatGPT, Claude, Gemini, Copilot en Mistral Vibe met je invoer doen en wat ze kosten, met bron en datum",
    "- [Bijsluiters van open alternatieven](https://aiontcijferd.be/bijsluiters/open-alternatieven): LibreOffice, Nextcloud, openDesk en AI-modellen op je eigen computer: gegevens, kost, wat het van je vraagt en voor wie het niet past, met bron en datum",
    "- [Neem het over](https://aiontcijferd.be/overnemen): alles staat onder CC BY 4.0; zo vermeld je de bron, met kant-en-klare teksten",
    "- [Pers](https://aiontcijferd.be/pers): aanspreekpunt, korte bio, de rol van AI, hoe je citeert, en kerncijfers over AI in België en Vlaanderen met de primaire bron",
    "- [Zoeken](https://aiontcijferd.be/zoeken): zoek in alle vragen, fiches, edities, dagbrieven, dossiers, taakkaarten en lespakketten",
    "- [Meedoen](https://aiontcijferd.be/meedoen): fouten melden, bronnen voorstellen, de open code (MIT) verbeteren",
    "",
    "## Gratis tools",
    "",
    ...alleTools().map((t) => `- [${t.naam}](https://aiontcijferd.be/${t.slug}): ${t.vraag} ${t.uitleg}`),
    "",
    ...(beschikbarePakketten().length
      ? ["## Open lesmateriaal", "", ...beschikbarePakketten().map((p) => `- [${p.titel}](https://aiontcijferd.be/materiaal/${p.slug}) (${p.soort}, ${p.licentie}): ${p.samenvatting}`), ""]
      : []),
    "## Edities",
    "",
    ...edities.map((e) => `- [${e.titel}](https://aiontcijferd.be/edities/${e.week}): ${e.kernTekst.slice(0, 200)}`),
    "",
    "## Dossiers",
    "",
    ...alleDossiers().map((d) => `- [${d.titel}](https://aiontcijferd.be/plus/dossiers/${d.slug}): ${d.samenvatting.slice(0, 200)}`),
    "",
    "## Wat kan AI al?",
    "",
    ...alleToepassingen().map((t) => `- [${t.titel}](https://aiontcijferd.be/wat-kan-ai#${t.slug}) (${t.soort === "demo" ? "demo" : "praktijk"}, ${t.wie}, ${t.datum}): ${t.wat.slice(0, 200)}`),
    "",
    "## Jargon",
    "",
    ...alleTermen().map((t) => `- [${t.term}](https://aiontcijferd.be/jargon/${t.slug}): ${t.uitleg_leek}`),
    "",
  ];
  return new Response(regels.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
