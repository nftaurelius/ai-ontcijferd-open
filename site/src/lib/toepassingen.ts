import { zelfdeLabel } from "./doelgroepen";
import { eenmaal, iso, leesYaml } from "./inhoud";

export type Toepassing = {
  titel: string;
  slug: string;
  soort: "demo" | "praktijk";
  datum: string;
  wie: string;
  waar: string;
  dichtbij: boolean;
  doelgroepen: string[];
  wat: string;
  waarom: string;
  kanttekening: string;
  video?: string;
  bron: { titel: string; url: string; uitgever: string };
};

export const alleToepassingen = eenmaal((): Toepassing[] =>
  (leesYaml("toepassingen.yaml").toepassingen as any[])
    .map((t) => ({ ...t, datum: iso(t.datum), dichtbij: Boolean(t.dichtbij) }))
    .sort((a, b) => b.datum.localeCompare(a.datum)),
);

export const toepassingenVoor = (label: string) => alleToepassingen().filter((t) => t.doelgroepen.some((d) => zelfdeLabel(d, label)));

/** YouTube-id uit een link, zodat we de video privacyvriendelijk kunnen inbedden. */
export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export function videoBron(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (host === "x.com" || host === "twitter.com") return "X";
  if (host.endsWith("linkedin.com")) return "LinkedIn";
  if (host.endsWith("vimeo.com")) return "Vimeo";
  return host;
}
