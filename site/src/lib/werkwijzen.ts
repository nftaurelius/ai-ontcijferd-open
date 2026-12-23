// Werkwijzen: prompts, skills en agents (content/werkwijzen/). Zie content/werkwijzen/README.md.
import fs from "node:fs";
import { html } from "./edities";
import { alleBestanden, eenmaal, iso, leesMap, pad, tekst } from "./inhoud";
import { personalisatiePrompt } from "./materiaal";

export type Soort = "prompt" | "skill" | "agent";
export const SOORT_NAAM: Record<Soort, string> = { prompt: "Prompt", skill: "Skill", agent: "Assistent of agent" };

export type Werkwijze = {
  slug: string; titel: string; soort: Soort; samenvatting: string; voor: string[]; niveau: string; versie: string;
  bijgewerkt: string; getest: string; licentie: string; status: "beschikbaar" | "in-voorbereiding"; html: string;
  bestanden: { naam: string; inhoud: Buffer }[]; // voor skills en agents: de map naast het .md-bestand
};

export const alleWerkwijzen = eenmaal((): Werkwijze[] =>
  leesMap("werkwijzen")
    .map(({ slug, data, content }) => {
      const soort: Soort = data.soort in SOORT_NAAM ? data.soort : "prompt";
      return {
        slug,
        titel: tekst(data.titel, slug),
        soort,
        samenvatting: tekst(data.samenvatting),
        voor: data.voor ?? [],
        niveau: tekst(data.niveau),
        versie: tekst(data.versie, "1.0"),
        bijgewerkt: iso(data.bijgewerkt),
        getest: tekst(data.getest, "Nog niet getest."),
        licentie: tekst(data.licentie, "CC BY 4.0"),
        status: data.status === "in-voorbereiding" ? "in-voorbereiding" as const : "beschikbaar" as const,
        html: html(content.replace("PERSONALISATIEPROMPT", personalisatiePrompt())),
        bestanden: soort === "prompt" ? [] : alleBestanden(pad("werkwijzen", slug)).map((naam) => ({ naam, inhoud: fs.readFileSync(pad("werkwijzen", slug, naam)) })),
      };
    })
    .sort((a, b) => a.titel.localeCompare(b.titel, "nl")),
);

export const beschikbareWerkwijzen = () => alleWerkwijzen().filter((w) => w.status === "beschikbaar");
