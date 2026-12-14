// De vragenlijst met codeboek als Markdown, voor koepels die de vragen in hun eigen tool zetten (CC BY 4.0).
import type { APIRoute } from "astro";
import { alleBevragingen, alsMarkdown, type Bevraging } from "../../lib/bevragingen";

export function getStaticPaths() {
  return alleBevragingen().map((b) => ({ params: { slug: b.slug }, props: { b } }));
}

export const GET: APIRoute = ({ props }) => {
  const { b } = props as { b: Bevraging };
  return new Response(alsMarkdown(b, `https://aiontcijferd.be/bevraging/${b.slug}`), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
