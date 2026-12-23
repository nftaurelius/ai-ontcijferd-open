// Gratis tools op de site. De bron staat in src/tools/<slug>/ (uitleg in de README daar) en wordt bij het bouwen
// één zelfstandig bestand op /<slug>/app/ (toolbouw.ts). Versie en "bijgewerkt op" staan alleen in config.json.
import fs from "node:fs";
import path from "node:path";
import { eenmaal } from "./inhoud";
import { mijnJobConfig } from "./mijnjob";
import { SITE_URL } from "./seo";

export type Tool = {
  slug: string;
  naam: string;
  korteNaam: string;
  knop: string;
  vraag: string;
  uitleg: string;
  voor: string[];
  /** Zelf gebouwd, buiten toolbouw.ts: het bestand staat al in public/<slug>/app/ (Hap, zie hap/bouw.mjs). */
  eigenBouw?: boolean;
  /** Hoogte van het kader tot de tool zelf zijn hoogte meldt. */
  hoogte: number;
  versie: string;
  bijgewerkt: string;
  teControleren: number;
  totaalGegevens: number;
  nagekekenOp: string | null;
  /** Wanneer de eindredacteur de redactionele keuzes in de code nakeek. */
  regelsNagekekenOp: string | null;
  gebouwdMet: string;
};

type Basis = Omit<Tool, "versie" | "bijgewerkt" | "teControleren" | "totaalGegevens" | "nagekekenOp" | "regelsNagekekenOp" | "gebouwdMet">;

const TOOLS: Basis[] = [
  {
    slug: "plakcheck",
    hoogte: 2400,
    naam: "Plakcheck en Urenrekening",
    korteNaam: "Plakcheck",
    knop: "Doe de Plakcheck",
    vraag: "Mag dit in een chatbot? En loont het dan nog?",
    uitleg:
      "Vier vragen zeggen of je gegevens in een AI-tool horen. Daarna reken je na of het je nog tijd en geld oplevert als je het veilig doet. Alles draait in je browser.",
    voor: ["Werk", "Lokale overheden", "Zelfstandigen", "Onderwijs", "Bibliotheken", "Verenigingen", "Burgers"],
  },
  {
    slug: "afsprakenkaart",
    hoogte: 2600,
    naam: "Afsprakenkaart",
    korteNaam: "Afsprakenkaart",
    knop: "Maak je afsprakenkaart",
    vraag: "Welke afspraken over AI maken we?",
    uitleg:
      "Kies klas, werk, gemeente, vereniging of thuis, loop acht vragen door en druk één pagina met jullie afspraken af. Alles draait in je browser.",
    voor: ["Onderwijs", "Werk", "Lokale overheden", "Zelfstandigen", "Bibliotheken", "Ouders", "Verenigingen", "Burgers"],
  },
  {
    slug: "organisatiescan",
    hoogte: 3400,
    naam: "Organisatiescan",
    korteNaam: "Organisatiescan",
    knop: "Doe de organisatiescan",
    vraag: "Waar staat onze organisatie met AI?",
    uitleg:
      "Vijftien vragen in vijf onderdelen: mensen, afspraken, data, tools en proeven. Per onderdeel een fase en een volgende stap, zonder totaalscore. Alles draait in je browser.",
    voor: ["Werk", "Lokale overheden", "Onderwijs", "Bibliotheken", "Zelfstandigen"],
  },
  {
    slug: "afhankelijkheidsscan",
    hoogte: 3400,
    naam: "Afhankelijkheidsscan",
    korteNaam: "Afhankelijkheidsscan",
    knop: "Doe de afhankelijkheidsscan",
    vraag: "Wat als een dienst morgen wegvalt?",
    uitleg:
      "E-mail, documenten, aanmelden, ledenlijst en AI: wat valt stil, heb je een uitweg en waar begin je? Met acht vragen voor raadsleden. Alles draait in je browser.",
    voor: ["Lokale overheden", "Onderwijs", "Werk", "Zelfstandigen", "Verenigingen", "Bibliotheken"],
  },
  {
    slug: "mijn-job",
    hoogte: 1500,
    naam: "Wat doet AI met mijn job?",
    korteNaam: "Mijn job",
    knop: "Zoek je job",
    vraag: "Welke van mijn taken veranderen door AI?",
    uitleg:
      "Zoek je job en zie je taken in vijf zones, van \"Nu al\" tot \"Blijft van ons\". Met wat je kunt leren en wat onzeker is, zonder percentage. Alles draait in je browser.",
    voor: ["Werk", "Burgers", "Onderwijs", "Zelfstandigen", "Lokale overheden"],
  },
  {
    slug: "hap",
    eigenBouw: true,
    hoogte: 720,
    naam: "Hap",
    korteNaam: "Hap",
    knop: "Speel Hap",
    vraag: "Wat zegt een AI-beest dat een dorp opat?",
    uitleg:
      "Een spel van twee minuten: eet een Vlaams dorp op en hoor je beest praten met een heel klein taalmodel dat alleen kent wat het at. Vanaf 10 jaar.",
    voor: ["Burgers", "Ouders", "Onderwijs", "Bibliotheken"],
  },
];

/** De tools die toolbouw.ts in elkaar zet. */
export const SLUGS = TOOLS.filter((t) => !t.eigenBouw).map((t) => t.slug);

/** Adres van het doorgeefluik voor samen spelen in Hap; leeg zolang er geen is. */
export const hapServer = (): string => leesConfig("hap").samenSpelen.adres;

export const leesConfig = (slug: string): Record<string, any> =>
  slug === "mijn-job" ? mijnJobConfig() : JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "src/tools", slug, "config.json"), "utf-8"));

export const alleTools = eenmaal((): Tool[] =>
  TOOLS.map((t) => {
    const cfg = leesConfig(t.slug);
    const items = [...(cfg.prijzen ?? []), ...(cfg.aanbieders ?? []), ...(cfg.feiten ?? []), ...(cfg.wisselkoers ? [cfg.wisselkoers] : [])];
    return {
      ...t,
      versie: cfg.meta.versie,
      bijgewerkt: cfg.meta.configBijgewerktOp,
      teControleren: items.filter((i) => i.status === "TE CONTROLEREN").length,
      totaalGegevens: items.length,
      nagekekenOp: cfg.redactie.nagekekenDoorEindredacteurOp ?? null,
      regelsNagekekenOp: cfg.regels?.nagekekenDoorEindredacteurOp ?? null,
      gebouwdMet: cfg.redactie.gebouwdMet,
    };
  }),
);

export function tool(slug: string): Tool {
  const t = alleTools().find((x) => x.slug === slug);
  if (!t) throw new Error(`Onbekende tool: ${slug}`);
  return t;
}

/** Code om een tool op een andere site te zetten, en het script dat het kader laat meegroeien. */
export const insluitCode = (t: Tool) =>
  `<iframe src="${SITE_URL}/${t.slug}/app/?embed=1" title="${t.naam} van AI Ontcijferd" style="width:100%;border:0" height="${t.hoogte}" loading="lazy"></iframe>`;
export const insluitScript = (t: Tool) => `<script>
window.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "ao-${t.slug}-hoogte") return;
  var kaders = document.querySelectorAll("iframe");
  for (var i = 0; i < kaders.length; i++) {
    if (kaders[i].contentWindow === e.source) kaders[i].height = e.data.hoogte;
  }
});
<\/script>`;
