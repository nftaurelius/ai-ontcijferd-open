// Maandoverzicht per doelgroep (bouwplan B15): wat er in een maand verscheen dat deze doelgroep raakt.
// Geen model: alles komt uit gepubliceerde edities, dossiers en vragen. Alleen maanden met minstens één editie-onderwerp of dossier.
import { onderwerpenVoor, type Doelgroep } from "./doelgroepen";
import { alleDossiers, type Dossier } from "./plus";
import { vragenVoor } from "./vragen";
import { SITE_URL } from "./seo";
import { NAAMSVERMELDING, type Overneemblok } from "./overnemen";

const MAANDEN = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
export const maandNaam = (m: string) => `${MAANDEN[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;

export type Maand = { maand: string; onderwerpen: ReturnType<typeof onderwerpenVoor>; dossiers: Dossier[]; vragen: ReturnType<typeof vragenVoor>; overneem: Overneemblok };

export function maandenVoor(d: Doelgroep): Maand[] {
  const zelfde = (l: string) => l.toLowerCase() === d.label.toLowerCase();
  const o = onderwerpenVoor(d.label);
  const s = alleDossiers().filter((x) => x.labels.some(zelfde));
  const v = vragenVoor(d.slug);
  const maanden = [...new Set([...o.map((x) => String(x.editie.datum).slice(0, 7)), ...s.map((x) => x.datum.slice(0, 7))])].sort().reverse();
  return maanden.map((maand) => {
    const onderwerpen = o.filter((x) => String(x.editie.datum).startsWith(maand));
    const dossiers = s.filter((x) => x.datum.startsWith(maand));
    const vragen = v.filter((x) => String(x.nagekeken).startsWith(maand)).slice(0, 5);
    const url = `${SITE_URL}/voor/${d.slug}/${maand}`;
    const regels = [
      ...dossiers.map((x) => `- ${x.titel}`),
      ...onderwerpen.map(({ onderwerp }) => `- ${onderwerp.titel}${onderwerp.hype ? ` (hype-meter: ${onderwerp.hype.stand.toLowerCase()})` : ""}`),
    ];
    const n = regels.length;
    return {
      maand, onderwerpen, dossiers, vragen,
      overneem: {
        url,
        kort: `AI in ${maandNaam(maand)} voor ${d.wie}: ${n} ${n === 1 ? "stuk" : "stukken"} zonder hype. ${url}`,
        lang: [`AI in ${maandNaam(maand)}, voor ${d.wie}`, "", ...regels.slice(0, 8), ...(n > 8 ? [`- en nog ${n - 8} ${n === 9 ? "stuk" : "stukken"}`] : []), "", `Lees alles, met bronnen: ${url}`, "", NAAMSVERMELDING].join("\n"),
      },
    };
  });
}
