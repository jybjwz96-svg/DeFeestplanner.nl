/**
 * Webshops en (later) affiliate-tracking.
 *
 * - Productlinks uit de database (tabel product_links) worden via affiliateUrl()
 *   verrijkt met een partner-id zodra die is ingesteld.
 * - Zolang er voor een artikel geen productlink is, tonen we een gewone zoeklink
 *   naar de webshop (geen verzonnen producten).
 *
 * Instellen (Netlify of .env.local), allemaal optioneel:
 *   NEXT_PUBLIC_AMAZON_PARTNER_TAG   bijv. "defeestplanner-21" (wordt als ?tag= toegevoegd)
 *   NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE  partnerlink met {url}, bijv. de deeplink-URL uit het bol partnerprogramma
 */
export interface Provider {
  id: string;
  name: string;
  /** Zoek-URL voor een zoekterm. */
  search: (q: string) => string;
  /** Hostnamen die bij deze aanbieder horen. */
  hosts: string[];
}

export const PROVIDERS: Provider[] = [
  { id: "bol", name: "Bol.com", search: (q) => `https://www.bol.com/nl/nl/s/?searchtext=${encodeURIComponent(q)}`, hosts: ["bol.com", "www.bol.com"] },
  { id: "amazon", name: "Amazon", search: (q) => `https://www.amazon.nl/s?k=${encodeURIComponent(q)}`, hosts: ["amazon.nl", "www.amazon.nl"] },
];

/**
 * Waar je kunt huren. Er is (nog) geen vaste verhuurpartner: we zoeken naar verhuurders
 * in de buurt. Productlinks in de database met provider "verhuur" (of een id uit deze
 * lijst) gelden als huurlink.
 */
export const RENTAL_PROVIDERS: Provider[] = [
  { id: "verhuur", name: "verhuurders", search: (q) => `https://www.google.com/search?q=${encodeURIComponent(`${q} huren`)}`, hosts: [] },
];

export const isRentalProvider = (id: string) => RENTAL_PROVIDERS.some((p) => p.id === id);

export const providerById = (id: string) => [...PROVIDERS, ...RENTAL_PROVIDERS].find((p) => p.id === id) ?? null;

export function providerName(id: string): string {
  return providerById(id)?.name ?? (id ? id.charAt(0).toUpperCase() + id.slice(1) : "Webshop");
}

/** Voeg affiliate-tracking toe aan een (product- of zoek)link als dat is ingesteld. */
export function affiliateUrl(url: string, providerId: string): string {
  try {
    if (providerId === "amazon" && process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG) {
      const u = new URL(url);
      u.searchParams.set("tag", process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG);
      return u.toString();
    }
    const bolTemplate = process.env.NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE;
    if (providerId === "bol" && bolTemplate && bolTemplate.includes("{url}")) {
      return bolTemplate.replace("{url}", encodeURIComponent(url));
    }
  } catch {
    // ongeldige URL: ongewijzigd teruggeven
  }
  return url;
}

/** Is er affiliate-tracking actief voor deze aanbieder? (bepaalt of we de disclaimer tonen) */
export function hasAffiliate(providerId: string): boolean {
  if (providerId === "amazon") return !!process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG;
  if (providerId === "bol") return !!process.env.NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE;
  return false;
}

export const AFFILIATE_DISCLAIMER =
  "Deze website bevat affiliate-links. Als je via deze links iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.";
