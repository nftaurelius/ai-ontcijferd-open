// Ingevulde voorbeelden van de Afsprakenkaart, als gewone tekst (bouwplan B57).
// De tekst komt rechtstreeks uit de logica van de tool (src/tools/afsprakenkaart/logica.js): REGELS,
// standaardStaat en maakKaart. Verandert een afspraak in de tool, dan verandert het voorbeeld mee.
// De pdf's in public/afsprakenkaart/voorbeelden/ maak je opnieuw met site/scripts/voorbeeldkaarten.py;
// de pagina toont ze alleen als ze bij de huidige versie van de tool horen (stand.json).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { eenmaal } from "./inhoud";
import { toolDeel } from "./toolbouw";
import { tool } from "./tools";

export type Kaart = { titel: string; sub: string; wie: string; blokken: { kop: string; regels: string[] }[]; extra: string; voet: string };
export type Voorbeeld = { context: string; naam: string; uitleg: string; deellink: string; kaart: Kaart; pdf: string | null };

// Verzonnen invulling per context. Geen merknamen: de tool beoordeelt eigenschappen, geen merken.
const INVULLING: Record<string, { n: string; a: string; t: string; x?: string }> = {
  klas: { n: "Klas 3B, secundair (voorbeeld)", a: "de klastitularis of de leraar van het vak", t: "de chatbot die de school aanbiedt, met het schoolaccount" },
  werk: { n: "Schrijnwerkerij De Voorbeeldhoek (verzonnen)", a: "de zaakvoerder", t: "de chatbot in ons zakelijk account" },
  gemeente: { n: "Dienst communicatie, gemeente Voorbeeld", a: "de informatieveiligheidsconsulent", t: "de AI-assistent waarvoor het bestuur een overeenkomst heeft" },
  vereniging: { n: "Jeugdwerking van een voetbalclub (voorbeeld)", a: "de secretaris", t: "een gratis chatbot, nooit met gegevens van leden" },
  gezin: { n: "", a: "mama of papa", t: "de chatbot op de gezinscomputer" },
};
const VOLGORDE = ["klas", "werk", "gemeente", "vereniging", "gezin"];
const DATUM = "2027-01-11";

export const afsprakenVoorbeelden = eenmaal((): Voorbeeld[] => {
  const ctx: Record<string, any> = { TextEncoder, TextDecoder, btoa, atob };
  vm.createContext(ctx);
  vm.runInContext(`var AO = {}; ${toolDeel("deel", "logica.js")} ${toolDeel("afsprakenkaart", "logica.js")}`, ctx);
  const { AO, REGELS } = ctx;

  const map = path.resolve(process.cwd(), "public/afsprakenkaart/voorbeelden");
  const stand = path.join(map, "stand.json");
  const actueel = fs.existsSync(stand) && JSON.parse(fs.readFileSync(stand, "utf-8")).versie === tool("afsprakenkaart").versie;

  return VOLGORDE.map((c) => {
    const inv = INVULLING[c];
    const staat = { ...AO.standaardStaat(c), n: inv.n, a: inv.a, t: inv.t, x: inv.x ?? "", d: DATUM };
    return {
      context: c,
      naam: REGELS[c].naam,
      uitleg: REGELS[c].uitleg,
      deellink: `/afsprakenkaart#p=${AO.codeerStaat(staat)}`,
      kaart: AO.maakKaart(staat) as Kaart,
      pdf: actueel && fs.existsSync(path.join(map, `${c}.pdf`)) ? `/afsprakenkaart/voorbeelden/${c}.pdf` : null,
    };
  });
});
