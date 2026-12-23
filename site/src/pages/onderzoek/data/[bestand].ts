// Open data van de metingen (bouwplan B45, regel 2 van de onderzoekslat: alles open, CC BY 4.0).
// YAML en JSON zijn letterlijke kopieën van de bronbestanden; CSV wordt eruit afgeleid.
import type { APIRoute } from "astro";
import fs from "node:fs";
import path from "node:path";
import { barometer } from "../../../lib/barometer";
import { register, uitspraken, STATUS_LABEL, UITSPRAAK_LABEL } from "../../../lib/voorspellingen";
import { vlaanderen } from "../../../lib/vlaanderen";
import { csv } from "../../../lib/onderzoek";

const lees = (p: string) => fs.readFileSync(path.resolve(process.cwd(), "..", p), "utf8");
const bronnen = (b: { naam: string; url: string }[]) => b.map((x) => `${x.naam} <${x.url}>`).join(" | ");

const BESTANDEN: Record<string, { type: string; maak: () => string }> = {
  "barometer.yaml": { type: "text/yaml", maak: () => lees("content/barometer/barometer.yaml") },
  "barometer-meter1.csv": {
    type: "text/csv",
    maak: () => csv(
      ["stand_datum", "indicator", "indicator_naam", "stand", "hoogste_stand", "waarde", "datum_meting", "bronnen"],
      barometer().standen.flatMap((s) => s.meter1.map((m) => [s.datum, m.id, m.indicator.naam, m.stand, m.indicator.hoogst, m.waarde, m.datum, bronnen(m.bronnen)])),
    ),
  },
  "barometer-meter2.csv": {
    type: "text/csv",
    maak: () => csv(
      ["stand_datum", "meter2_stand", "signaal", "vraag", "speelt", "bronnen"],
      barometer().standen.flatMap((s) => s.signalen.map((x) => [s.datum, s.meter2, x.id, x.vraag, x.speelt ? "ja" : "nee", bronnen(x.bronnen)])),
    ),
  },
  "voorspellingen-2027.yaml": { type: "text/yaml", maak: () => lees("content/voorspellingen/2027.yaml") },
  "voorspellingen-2027.slot.json": { type: "application/json", maak: () => lees("content/voorspellingen/2027.slot.json") },
  "voorspellingen-2027.csv": {
    type: "text/csv",
    maak: () => {
      const r = register(2027);
      const ds = r.deelnemers.map((d) => d.id);
      return csv(
        ["id", "thema", "uitspraak", "criterium", "beslissende_bron", "beslisdatum", "vastgelegd", ...ds.map((d) => `kans_${d}`), "status", "oordeel_datum", "oordeel", "vingerafdruk"],
        r.alle.filter((v) => v.vastgelegd).map((v) => [v.id, r.themas[v.thema], v.uitspraak, v.criterium, v.bron, v.beslisdatum, v.vastgelegd, ...ds.map((d) => v.kansen[d]), STATUS_LABEL[v.status], v.oordeel?.datum, v.oordeel?.toelichting, v.vingerafdruk]),
      );
    },
  },
  "ai-in-vlaanderen.yaml": { type: "text/yaml", maak: () => lees("content/vlaanderen/cijfers.yaml") },
  "ai-in-vlaanderen.csv": {
    type: "text/csv",
    maak: () => csv(
      ["domein", "cijfer", "wat", "jaar", "gebied", "bron", "url", "grens", "hoe_gelezen"],
      vlaanderen().domeinen.flatMap((d) => d.cijfers.map((c) => [d.naam, c.cijfer, c.wat, c.jaar, c.gebied, c.bron, c.url, c.grens, c.gelezen])),
    ),
  },
  "modeltest-slot-1.json": { type: "application/json", maak: () => lees("content/modeltest/slot-1.json") },
  "uitspraken.csv": {
    type: "text/csv",
    maak: () => csv(
      ["id", "wie", "rol", "datum", "gezegd", "nakijken", "beslisdatum", "bron", "status", "oordeel_datum", "oordeel"],
      uitspraken().map((u) => [u.id, u.wie, u.rol, u.datum, u.gezegd, u.nakijken, u.beslisdatum, `${u.bron.naam} <${u.bron.url}>`, UITSPRAAK_LABEL[u.status], u.oordeel?.datum, u.oordeel?.toelichting]),
    ),
  },
};

// Het slot bestaat pas na de eerste vastlegging.
const beschikbaar = () => Object.keys(BESTANDEN).filter((b) => b !== "voorspellingen-2027.slot.json" || fs.existsSync(path.resolve(process.cwd(), "../content/voorspellingen/2027.slot.json")));

export function getStaticPaths() {
  return beschikbaar().map((bestand) => ({ params: { bestand } }));
}

export const GET: APIRoute = ({ params }) => {
  const b = BESTANDEN[params.bestand as string];
  return new Response(b.maak(), { headers: { "Content-Type": `${b.type}; charset=utf-8` } });
};
