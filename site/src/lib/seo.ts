// Gestructureerde gegevens (schema.org) voor zoekmachines en AI-assistenten.

export const SITE_URL = "https://aiontcijferd.be";
export const LICENTIE_URL = "https://creativecommons.org/licenses/by/4.0/deed.nl";

export const uitgever = {
  "@type": "NewsMediaOrganization",
  "@id": `${SITE_URL}/#organisatie`,
  name: "AI Ontcijferd",
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
  description: "Wekelijkse analyse van wat er in AI gebeurt en wat het betekent voor Vlaanderen. AI zonder hype.",
  inLanguage: "nl-BE",
  areaServed: { "@type": "Place", name: "Vlaanderen" },
  publishingPrinciples: `${SITE_URL}/zo-werken-we`,
  correctionsPolicy: `${SITE_URL}/correcties`,
  founder: { "@id": `${SITE_URL}/#duncan` },
};

export const auteur = {
  "@type": "Person",
  "@id": `${SITE_URL}/#duncan`,
  name: "Duncan Panis",
  jobTitle: "AI frontier analyst",
  url: `${SITE_URL}/over`,
  sameAs: ["https://duncanpanis.be"],
};

/** De korte verwijzing naar uitgever en auteur, voor de gegevens van één pagina. */
export const UITGEVER = { "@id": uitgever["@id"], "@type": uitgever["@type"], name: uitgever.name };
export const AUTEUR = { "@id": auteur["@id"], "@type": auteur["@type"], name: auteur.name };

/** Gestructureerde gegevens van één pagina. `plek` is een pad ("/barometer") of een volledig adres. */
export function paginaSchema(type: string, plek: string, velden: Record<string, unknown> = {}) {
  const url = plek.startsWith("/") ? SITE_URL + plek : plek;
  return { "@context": "https://schema.org", "@type": type, "@id": url, url, inLanguage: "nl-BE", publisher: UITGEVER, ...velden };
}

/** Gestructureerde gegevens van een weekeditie, dagbrief of dossier, met de eigen deelafbeelding. */
export function artikelSchema(type: string, a: { pad: string; titel: string; beschrijving: string; datum: string; gewijzigd: string }, velden: Record<string, unknown> = {}) {
  const url = SITE_URL + a.pad;
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": url,
    mainEntityOfPage: url,
    headline: a.titel,
    description: a.beschrijving,
    datePublished: a.datum,
    dateModified: a.gewijzigd,
    inLanguage: "nl-BE",
    image: [`${SITE_URL}/deel${a.pad}.png`],
    author: { ...AUTEUR, url: auteur.url },
    publisher: { ...UITGEVER, logo: uitgever.logo },
    license: LICENTIE_URL,
    isAccessibleForFree: true,
    ...velden,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "AI Ontcijferd", inLanguage: "nl-BE", publisher: { "@id": uitgever["@id"] } },
      uitgever,
      auteur,
    ],
  };
}
