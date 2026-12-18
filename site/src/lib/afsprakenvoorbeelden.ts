// Ingevulde voorbeelden van de Afsprakenkaart, als gewone tekst (bouwplan B57).
// De tekst komt rechtstreeks uit de logica van de tool (public/afsprakenkaart/app/index.html): REGELS,
// standaardStaat en maakKaart. Verandert een afspraak in de tool, dan verandert het voorbeeld mee.
// De pdf's in public/afsprakenkaart/voorbeelden/ maak je opnieuw met site/scripts/voorbeeldkaarten.py;
// de pagina toont ze alleen als ze bij de huidige versie van de tool horen (stand.json).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

export type Kaart = { titel: string; sub: string; wie: string; blokken: { kop: string; regels: string[] }[]; extra: string; voet: string };
export type Voorbeeld = { context: string; naam: string; uitleg: string; deellink: string; kaart: Kaart; pdf: string | null };

// Verzonnen invulling per context. Geen merknamen: de tool beoordeelt eigenschappen, geen merken.
export const INVULLING: Record<string, { n: string; a: string; t: string; x?: string }> = {
  klas: { n: "Klas 3B, secundair (voorbeeld)", a: "de klastitularis of de leraar van het vak", t: "de chatbot die de school aanbiedt, met het schoolaccount" },
  werk: { n: "Schrijnwerkerij De Voorbeeldhoek (verzonnen)", a: "de zaakvoerder", t: "de chatbot in ons zakelijk account" },
  gemeente: { n: "Dienst communicatie, gemeente Voorbeeld", a: "de informatieveiligheidsconsulent", t: "de AI-assistent waarvoor het bestuur een overeenkomst heeft" },
  vereniging: { n: "Jeugdwerking van een voetbalclub (voorbeeld)", a: "de secretaris", t: "een gratis chatbot, nooit met gegevens van leden" },
  gezin: { n: "", a: "mama of papa", t: "de chatbot op de gezinscomputer" },
};
const VOLGORDE = ["klas", "werk", "gemeente", "vereniging", "gezin"];
const DATUM = "2027-01-11";

let cache: Voorbeeld[] | null = null;

export function afsprakenVoorbeelden(): Voorbeeld[] {
  if (cache) return cache;
  const app = path.resolve(process.cwd(), "public/afsprakenkaart/app/index.html");
  const html = fs.readFileSync(app, "utf-8");
  const begin = html.indexOf("var DEEPFAKE_WERK");
  const eind = html.indexOf("/* =====================================================================\n   INTERFACE");
  if (begin < 0 || eind < 0) throw new Error("afsprakenvoorbeelden: de logica van de Afsprakenkaart is niet gevonden");
  const ctx: Record<string, any> = { TextEncoder, TextDecoder, btoa: (s: string) => Buffer.from(s, "binary").toString("base64"), atob: (s: string) => Buffer.from(s, "base64").toString("binary") };
  vm.createContext(ctx);
  vm.runInContext(`var AO = {}; ${html.slice(begin, eind)}; this.AO = AO; this.REGELS = REGELS;`, ctx);
  const AO = ctx.AO;
  const REGELS = ctx.REGELS;

  const stand = path.resolve(process.cwd(), "public/afsprakenkaart/voorbeelden/stand.json");
  const pdfVersie = fs.existsSync(stand) ? String(JSON.parse(fs.readFileSync(stand, "utf-8")).versie ?? "") : "";
  const m = /<script type="application\/json" id="ao-config">([\s\S]*?)<\/script>/.exec(html);
  const toolVersie = m ? String(JSON.parse(m[1])?.meta?.versie ?? "") : "";

  cache = VOLGORDE.filter((c) => REGELS[c]).map((c) => {
    const inv = INVULLING[c];
    const staat = { ...AO.standaardStaat(c), n: inv.n, a: inv.a, t: inv.t, x: inv.x ?? "", d: DATUM };
    const pdfPad = path.resolve(process.cwd(), `public/afsprakenkaart/voorbeelden/${c}.pdf`);
    return {
      context: c,
      naam: String(REGELS[c].naam),
      uitleg: String(REGELS[c].uitleg),
      deellink: `/afsprakenkaart#p=${AO.codeerStaat(staat)}`,
      kaart: JSON.parse(JSON.stringify(AO.maakKaart(staat))) as Kaart,
      pdf: pdfVersie && pdfVersie === toolVersie && fs.existsSync(pdfPad) ? `/afsprakenkaart/voorbeelden/${c}.pdf` : null,
    };
  });
  return cache;
}
