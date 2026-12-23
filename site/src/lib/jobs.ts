// AI per job (bouwplan B12): per job een jobpagina en taakkaarten.
// Bron: content/jobs/<job>/job.md en content/jobs/<job>/NN-<taak>.md. Uitleg: content/jobs/README.md.
// Alleen taakkaarten met status "gecontroleerd" komen op de site.
import fs from "node:fs";
import { DOELGROEPEN } from "./doelgroepen";
import { eenmaal, iso, leesMap, leesMd, md, pad, tekst, type Bron, type Link } from "./inhoud";

export type Taak = {
  slug: string; bestand: string; taak: string; kort: string; niveau: string; duur: string; kan: string[]; kanNiet: string[]; nietPlakken: string[];
  regels: string[]; bronnen: Bron[]; getest: string; nagekeken: string; versie: string; html: string;
};
export type Job = {
  slug: string; titel: string; wie: string; doelgroep: (typeof DOELGROEPEN)[number]; kort: string; volgorde: number;
  nagekeken: string; versie: string; verder: Link[]; bronnen: Bron[]; html: string; taken: Taak[];
};

const taken = (job: string): Taak[] =>
  leesMap("jobs", job)
    .filter(({ bestand, data }) => /^\d\d-/.test(bestand) && data.status === "gecontroleerd")
    .map(({ slug, bestand, data, content }) => ({
      bestand,
      slug: slug.replace(/^\d\d-/, ""),
      taak: tekst(data.taak),
      kort: tekst(data.kort).trim(),
      niveau: tekst(data.niveau),
      duur: tekst(data.duur),
      kan: data.kan ?? [],
      kanNiet: data.kan_niet ?? [],
      nietPlakken: data.niet_plakken ?? [],
      regels: data.regels ?? [],
      bronnen: data.bronnen ?? [],
      getest: tekst(data.getest),
      nagekeken: iso(data.nagekeken),
      versie: tekst(data.versie, "1.0"),
      html: md(content),
    }));

export const alleJobs = eenmaal((): Job[] =>
  fs.readdirSync(pad("jobs"))
    .filter((slug) => fs.existsSync(pad("jobs", slug, "job.md")))
    .map((slug) => {
      const { data, content } = leesMd("jobs", slug, "job.md");
      const doelgroep = DOELGROEPEN.find((g) => g.slug === data.doelgroep);
      if (!doelgroep) throw new Error(`jobs/${slug}: onbekende doelgroep "${data.doelgroep}"`);
      return {
        slug,
        titel: tekst(data.titel),
        wie: tekst(data.wie),
        doelgroep,
        kort: tekst(data.kort).trim(),
        volgorde: Number(data.volgorde ?? 50),
        nagekeken: iso(data.nagekeken),
        versie: tekst(data.versie, "1.0"),
        verder: data.verder ?? [],
        bronnen: data.bronnen ?? [],
        html: md(content),
        taken: taken(slug),
      };
    })
    .filter((j) => j.taken.length > 0)
    .sort((a, b) => a.volgorde - b.volgorde),
);

export const jobsVoor = (doelgroepSlug: string) => alleJobs().filter((j) => j.doelgroep.slug === doelgroepSlug);
export const aantalTaken = () => alleJobs().reduce((n, j) => n + j.taken.length, 0);
