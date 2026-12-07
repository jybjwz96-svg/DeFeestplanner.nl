/**
 * Productlinks toevoegen vanaf /beheer: controle van wat de beheerder invult.
 * We verzinnen niets: alleen een echte link die de beheerder zelf plakt (bijv. een bol- of Amazon-productpagina).
 * Partnercodes worden er bij het tonen automatisch aan toegevoegd (affiliateUrl).
 */
export interface NewProductLink {
  articleSlug: string;
  provider: string;
  label: string;
  url: string;
  imageUrl: string | null;
}

/** Aanbieder afleiden uit het webadres. */
export function providerForUrl(url: string): string {
  const u = new URL(url);
  let host = u.hostname.replace(/^www\./, "");
  // Een geplakte Awin-partnerlink: de echte winkel staat in "ued".
  if (host === "awin1.com") {
    try {
      host = new URL(u.searchParams.get("ued") ?? "").hostname.replace(/^www\./, "");
    } catch {
      return "overig";
    }
  }
  if (host === "bol.com" || host.endsWith(".bol.com")) return "bol";
  if (/^amazon\.(nl|de|com|com\.be)$/.test(host) || host === "amzn.to" || host === "amzn.eu") return "amazon";
  return host.split(".").slice(-2, -1)[0] || "overig";
}

const httpsUrl = (raw: string): string | null => {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
};

export function parseProductLinkForm(form: { get(name: string): unknown }, knownArticles: Set<string>): { ok: true; value: NewProductLink } | { ok: false; error: string } {
  const articleSlug = String(form.get("artikel") ?? "").trim();
  if (!knownArticles.has(articleSlug)) return { ok: false, error: "artikel" };
  const url = httpsUrl(String(form.get("url") ?? ""));
  if (!url || url.length > 1000) return { ok: false, error: "url" };
  const rawImg = String(form.get("afbeelding") ?? "").trim();
  const imageUrl = rawImg ? httpsUrl(rawImg) : null;
  if (rawImg && (!imageUrl || imageUrl.length > 1000)) return { ok: false, error: "afbeelding" };
  const label = String(form.get("label") ?? "").trim().slice(0, 120);
  return { ok: true, value: { articleSlug, provider: providerForUrl(url), label, url, imageUrl } };
}
