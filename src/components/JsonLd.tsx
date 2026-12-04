import { SITE_NAME, abs } from "@/lib/site";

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

export function siteLd() {
  return [
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: abs("/"), inLanguage: "nl-NL" },
    { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: abs("/"), logo: abs("/icon.svg") },
  ];
}
