import { SITE_NAME, SOCIAL, abs } from "@/lib/site";

/** Gestructureerde gegevens voor Google (schema.org), als JSON-LD in de pagina. */
export function JsonLd({ data }: { data: object | object[] }) {
  // "<" escapen zodat tekst nooit uit de script-tag kan breken.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** Kruimelpad: Home > ... ; items als [naam, pad]. */
export function breadcrumbLd(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

/** Links naar de sociale-media-accounts, zodat Google ze aan de site koppelt. */
function socialLinks() {
  return [SOCIAL.instagram && `https://www.instagram.com/${SOCIAL.instagram}/`, SOCIAL.tiktok && `https://www.tiktok.com/@${SOCIAL.tiktok}`].filter(Boolean) as string[];
}

export function siteLd() {
  const org = { "@type": "Organization", "@id": abs("/#organisatie"), name: SITE_NAME, alternateName: ["DeFeestplanners.nl", "defeestplanners.nl"], url: abs("/"), logo: abs("/app-icoon/512.png"), sameAs: socialLinks() };
  return [
    { "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/#website"), name: SITE_NAME, alternateName: ["DeFeestplanners.nl", "defeestplanners.nl"], url: abs("/"), inLanguage: "nl-NL", publisher: { "@id": org["@id"] } },
    { "@context": "https://schema.org", ...org },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Feestplanner van De Feestplanners",
      url: abs("/"),
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Alle (werkt in je browser)",
      inLanguage: "nl-NL",
      description: "Gratis online feestplanner: kies je feest en krijg direct een checklist, takenlijst, tijdsplanning, uitnodiging en wenslijst. Zonder account.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@id": org["@id"] },
    },
  ];
}

/** Artikel (gids) voor Google: titel, datum en uitgever. */
export function articleLd(a: { title: string; description: string; path: string; published: string; modified?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    inLanguage: "nl-NL",
    mainEntityOfPage: abs(a.path),
    url: abs(a.path),
    datePublished: a.published,
    dateModified: a.modified ?? a.published,
    author: { "@type": "Organization", name: SITE_NAME, url: abs("/") },
    publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: abs("/app-icoon/512.png") } },
  };
}

/** Veelgestelde vragen als FAQPage. */
export function faqLd(faq: { q: string; a: string }[]) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}
