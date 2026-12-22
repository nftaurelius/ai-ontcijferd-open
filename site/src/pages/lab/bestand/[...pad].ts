// De originele uitvoer van een experiment, byte voor byte zoals ze bewaard is (bouwplan B50).
import type { APIRoute } from "astro";
import fs from "node:fs";
import path from "node:path";
import { experimenten, bestandsnaam } from "../../../lib/experimenten";

const TYPE: Record<string, string> = { ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

export function getStaticPaths() {
  return experimenten().flatMap((e) => e.uitvoer.map((u) => ({ params: { pad: `${e.slug}/${bestandsnaam(u)}` }, props: { bron: path.join(e.map, u.bestand) } })));
}
export const GET: APIRoute = ({ params, props }) =>
  new Response(new Uint8Array(fs.readFileSync(props.bron as string)), { headers: { "Content-Type": TYPE[path.extname(params.pad as string)] ?? "application/octet-stream" } });
