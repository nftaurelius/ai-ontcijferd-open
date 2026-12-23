// Deelafbeeldingen (1200 x 630) per editie, dossier, dagbrief, pakket en vaste pagina.
// Gemaakt bij het bouwen met satori (tekst wordt vorm, dus geen lettertypen nodig op de server) en sharp.
import { huidigeStand, METER2_LABEL } from "./barometer";
import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import sharp from "sharp";
import { alleEdities, datumLeesbaar, weekNummer } from "./edities";
import { alleDagbrieven, alleDossiers } from "./plus";
import { beschikbarePakketten } from "./materiaal";
import { INGANGEN } from "./site";
import { alleVragen, DWARSVRAGEN } from "./vragen";

export type Deelbeeld = { pad: string; soort: string; titel: string; onder: string };

const datumBarometer = () => { const [j, m, d] = huidigeStand().datum.split("-"); return `${Number(d)}/${Number(m)}/${j}`; };
const VAST: Deelbeeld[] = [
  { pad: "/plakcheck", soort: "Gratis tool", titel: "Mag dit in een chatbot? En loont het dan nog?", onder: "Plakcheck en Urenrekening · draait in je browser" },
  { pad: "/hap", soort: "Spel", titel: "Hap: eet een dorp op en hoor je beest praten", onder: "Twee minuten · gsm of laptop · vanaf 10 jaar" },
  { pad: "/organisatiescan", soort: "Gratis tool", titel: "Waar staat je organisatie met AI?", onder: "Mensen · afspraken · data · tools · proeven" },
  { pad: "/afhankelijkheidsscan", soort: "Gratis tool", titel: "Wat als een dienst morgen wegvalt?", onder: "Mail · documenten · aanmelden · ledenlijst · AI" },
  { pad: "/mijn-job", soort: "Gratis tool", titel: "Wat doet AI met mijn job?", onder: "Je taken in vijf zones · zonder percentage" },
  { pad: "/afsprakenkaart", soort: "Gratis tool", titel: "Welke afspraken over AI maken we?", onder: "Klas · werk · gemeente · vereniging · thuis" },
  { pad: "/bijsluiters", soort: "Bijsluiters", titel: "Wat doen AI-tools met wat je intypt, en wat kosten ze?", onder: "ChatGPT · Claude · Gemini · Copilot · Mistral" },
  { pad: "/bijsluiters/open-alternatieven", soort: "Bijsluiters", titel: "Open alternatieven: wat krijg je, en wat vraagt het?", onder: "LibreOffice · Nextcloud · openDesk · AI op je computer" },
  { pad: "/gewone-taal", soort: "Gewone taal", titel: "AI in gewone taal", onder: "Korte zinnen · grote letters · om af te drukken" },
  { pad: "/niveaucheck", soort: "Niveaucheck", titel: "Op welk niveau sta je met AI?", onder: "Vijf vragen · N0 tot N4 · anoniem" },
  { pad: "/vragen", soort: "Vragen over AI", titel: "Echte vragen, nagekeken antwoorden", onder: "Privacy · nepbeelden · afspraken · de wet · je job" },
  { pad: "/barometer", soort: "AI-barometer", titel: "Hoe ver staat AI op de werkvloer, en hoe staat de wereld ertegenover?", onder: `Stand van ${datumBarometer()} · wereld: ${METER2_LABEL[huidigeStand().meter2].toLowerCase()}` },
  { pad: "/profielen", soort: "Stand per thema", titel: "Nieuwe profielen: welke rollen heb je nodig?", onder: "Elf rollen · waarom nu · doorgroeien vóór vervangen" },
  { pad: "/gemeenten-en-ai", soort: "Stand per thema", titel: "Wat doen Vlaamse gemeenten met AI?", onder: "Voorbeelden per thema · elk met bron · ook wat bewust nog niet" },
  { pad: "/digitale-transformatie", soort: "Stand per thema", titel: "Digitale transformatie begint bij taken", onder: "Vier stappen · tien bevindingen · hoe zeker we het weten" },
  { pad: "/digitale-soevereiniteit", soort: "Stand per thema", titel: "Digitale soevereiniteit: kun je nog weg?", onder: "Zes vragen · tien bevindingen · een eerste stap" },
  { pad: "/leren-met-ai", soort: "Stand per thema", titel: "Wat weten we echt over leren met AI?", onder: "Tien bevindingen · vier vuistregels · hoe sterk het bewijs is" },
  { pad: "/ai-en-werk", soort: "Stand per thema", titel: "Wat weten we echt over AI en werk?", onder: "Negen bevindingen · ook waar studies elkaar tegenspreken" },
  { pad: "/claimcheck", soort: "Claimcheck", titel: "Klopt het wat ze over AI zeggen?", onder: "Beweringen met een oordeel en de bron" },
  { pad: "/ai-in-vlaanderen", soort: "Cijfers", titel: "AI in Vlaanderen in cijfers", onder: "Per domein, met bron en grens, en wat niemand meet" },
  { pad: "/ai-week", soort: "Draaiboek", titel: "Organiseer zelf een AI-week", onder: "Zes dagen · twaalf sessies · planning van tien weken" },
  { pad: "/redactie-in-een-doos", soort: "Werkwijze", titel: "Redactie in een doos", onder: "Zelf een nieuwsbrief maken met AI-agents en een mens die beslist" },
  { pad: "/lab", soort: "Het lab", titel: "Wat konden modellen, en wanneer?", onder: "De opdracht · de uitkomst zoals ze was · wat niet werkte" },
  { pad: "/modeltest", soort: "Onderzoek", titel: "Hoe goed zijn gratis AI-tools bij gewone Vlaamse taken?", onder: "Vijf tools · vijftien taken · geen winnaar" },
  { pad: "/voorspellingen", soort: "Voorspellingen", titel: "Wat verwachten we van AI in 2027, en hadden we gelijk?", onder: "Met kansen, vooraf vastgelegde criteria en een eerlijke afrekening" },
  { pad: "/wegwijzer", soort: "Wegwijzer", titel: "Waar kun je elders terecht met vragen over AI?", onder: "Richtlijnen, lesmateriaal, opleidingen en hulp in Vlaanderen" },
  { pad: "/begin-hier", soort: "Begin hier", titel: "AI in tien minuten", onder: "Wat het is, waar je op let, waar je verder kunt" },
  { pad: "/ai-act", soort: "AI Act-kompas", titel: "Wat geldt wanneer, en wat betekent het voor jou?", onder: "Voor scholen, gemeenten, kmo's en burgers" },
  { pad: "/materiaal", soort: "Open lesmateriaal", titel: "Lespakketten om zelf over AI les te geven", onder: "Gratis, onder Creative Commons" },
  { pad: "/overnemen", soort: "Neem het over", titel: "Alles mag je overnemen en aanpassen", onder: "CC BY 4.0 · kant-en-klare teksten" },
  { pad: "/cursus", soort: "AI-cursus", titel: "Leren werken met AI door het te doen", onder: "Vier delen, zeven modules, gratis en vrij aan te passen" },
  { pad: "/merk", soort: "Het merk", titel: "Woordmerk, kleuren en letters van AI Ontcijferd", onder: "Om te downloaden, met de huisstijlgids" },
  { pad: "/meedoen", soort: "Meedoen", titel: "Open inhoud, open code, samen beter maken", onder: "Fouten melden, bronnen voorstellen, code verbeteren" },
  ...Object.entries(INGANGEN).map(([k, i]) => ({ pad: `/${k}`, soort: i.titel, titel: i.vraag, onder: i.lead })),
];

let cache: Deelbeeld[] | null = null;

export function alleDeelbeelden(): Deelbeeld[] {
  if (cache) return cache;
  cache = [
    ...alleEdities().map((e) => ({ pad: `/edities/${e.week}`, soort: `Weekeditie · ${datumLeesbaar(e.datum)}`, titel: e.titel, onder: e.onderwerpen.slice(0, 3).map((o) => o.titel).join(" · ") })),
    ...alleDossiers().map((d) => ({ pad: `/plus/dossiers/${d.slug}`, soort: `Dossier · ${datumLeesbaar(d.datum)}`, titel: d.titel, onder: d.samenvatting })),
    ...alleDagbrieven().map((d) => ({ pad: `/plus/dag/${d.datum}`, soort: `Dagbrief · ${datumLeesbaar(d.datum)}`, titel: d.items.length ? d.items.slice(0, 3).map((i) => i.titel).join(" · ") : d.titel, onder: "AI Ontcijferd Plus" })),
    ...beschikbarePakketten().map((p) => ({ pad: `/materiaal/${p.slug}`, soort: `Open lespakket · versie ${p.versie}`, titel: p.titel, onder: `${p.duur ?? ""}${p.duur ? " · " : ""}${p.licentie} · gratis te downloaden` })),
    ...alleVragen().map((v) => ({ pad: `/vragen/${v.slug}`, soort: `Vraag over AI · ${DWARSVRAGEN[v.dwarsvraag].kort}`, titel: v.vraag, onder: v.doelgroepen.join(" · ") })),
    ...VAST,
  ];
  return cache;
}

export function deelbeeldVoor(pad: string): string | null {
  const schoon = pad.replace(/\/$/, "") || "/";
  return alleDeelbeelden().some((d) => d.pad === schoon) ? `/deel${schoon}.png` : null;
}

const kort = (t: string, n: number) => (t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, "")}…`);

let fonts: { name: string; data: Buffer; weight: 400 | 600 | 700; style: "normal" }[] | null = null;
function lettertypen() {
  if (fonts) return fonts;
  const nm = path.resolve(process.cwd(), "node_modules/@fontsource");
  const atk = (w: number) => fs.readFileSync(path.join(nm, `atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-${w}-normal.woff`));
  fonts = [
    { name: "Atkinson", data: atk(400), weight: 400, style: "normal" },
    { name: "Atkinson", data: atk(700), weight: 700, style: "normal" },
    { name: "Literata", data: fs.readFileSync(path.join(nm, "literata/files/literata-latin-600-normal.woff")), weight: 600, style: "normal" },
  ];
  return fonts;
}

const el = (type: string, style: Record<string, unknown>, children: unknown) => ({ type, props: { style, children } });

export async function maakDeelbeeld(d: Deelbeeld): Promise<Buffer> {
  const titel = kort(d.titel, 110);
  const grootte = titel.length > 70 ? 54 : titel.length > 40 ? 64 : 76;
  const boom = el("div", { width: 1056, height: 502, display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f2f3ef", padding: "64px 72px", fontFamily: "Atkinson", color: "#20262b" }, [
    el("div", { display: "flex", alignItems: "center", fontSize: 34 }, [
      el("span", { background: "#ffd400", fontWeight: 700, padding: "0 7px", marginRight: 9 }, "AI"),
      el("span", { fontFamily: "Literata", fontWeight: 600 }, "Ontcijferd"),
    ]),
    el("div", { display: "flex", flexDirection: "column", width: 1056 }, [
      el("div", { fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "#5c6368", marginBottom: 20 }, d.soort),
      el("div", { display: "flex", width: 1056, fontFamily: "Literata", fontSize: grootte, fontWeight: 600, lineHeight: 1.18 }, titel),
    ]),
    el("div", { display: "flex", width: 1056, justifyContent: "space-between", alignItems: "flex-end", fontSize: 24, color: "#5c6368" }, [
      el("div", { display: "flex", width: 800 }, kort(d.onder, 110)),
      el("div", { fontWeight: 700, color: "#20262b" }, "aiontcijferd.be"),
    ]),
  ]);
  const svg = await satori(boom as any, { width: 1200, height: 630, fonts: lettertypen() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
