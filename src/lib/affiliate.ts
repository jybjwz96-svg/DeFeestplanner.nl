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

/** Bol partnerprogramma: site-code van DeFeestplanner. NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE mag dit overschrijven. */
export const BOL_SITE_ID = "1567929";
const BOL_DEFAULT_TEMPLATE = `https://partner.bol.com/click/click?p=2&t=url&s=${BOL_SITE_ID}&f=TXL&url={url}&name=DeFeestplanner`;
/** Amazon Partner-ID van DeFeestplanner. NEXT_PUBLIC_AMAZON_PARTNER_TAG mag dit overschrijven. */
export const AMAZON_PARTNER_TAG = "defeestplanne-21";
const amazonTag = () => process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || AMAZON_PARTNER_TAG;
const bolTemplate = () => process.env.NEXT_PUBLIC_BOL_AFFILIATE_TEMPLATE || BOL_DEFAULT_TEMPLATE;

/**
 * Awin (partnernetwerk voor o.a. DeubaXXL, HEMA en andere winkels). Publisher-ID van De Feestplanners.
 * Een winkel gaat pas via Awin als hij hieronder een advertiser-ID (mid) heeft. Vul die ALLEEN in
 * zodra de winkel je in Awin heeft goedgekeurd; tot die tijd blijven het gewone links.
 *
 * Sleutel = aanbieder-id zoals /beheer die uit het webadres haalt (deubaxxl.nl -> "deubaxxl", hema.nl -> "hema").
 */
export const AWIN_PUBLISHER_ID = "3180085";
export const AWIN_ADVERTISERS: Record<string, { name: string; mid: number | null }> = {
  partypro: { name: "PartyPro", mid: 102231 }, // goedgekeurd 8 dec 2026 (ballonnen, versiering, tafeldecoratie)
  deubaxxl: { name: "DeubaXXL", mid: null }, // aangevraagd 7 dec 2026, afgewezen (website ontbrak), opnieuw aanvragen
  hema: { name: "HEMA", mid: null },
  action: { name: "Action", mid: null },
};

/** Awin-advertiser-ID als deze aanbieder is goedgekeurd, anders null. */
export function awinMid(providerId: string): number | null {
  return AWIN_ADVERTISERS[providerId]?.mid ?? null;
}

/** Gewone winkellink omzetten naar een Awin-deeplink (alleen bij goedgekeurde winkels). */
export function awinUrl(url: string, mid: number): string {
  return `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(url)}`;
}

const isAwinLink = (url: string) => /^https:\/\/(www\.)?awin1\.com\//.test(url);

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

/** Huiskleur per winkel (voor het kleine stipje op de knoppen). */
export const PROVIDER_COLORS: Record<string, string> = { bol: "#0000a4", amazon: "#ff9900", partypro: "#b8913a" };

export const isRentalProvider = (id: string) => RENTAL_PROVIDERS.some((p) => p.id === id);

export const providerById = (id: string) => [...PROVIDERS, ...RENTAL_PROVIDERS].find((p) => p.id === id) ?? null;

export function providerName(id: string): string {
  return providerById(id)?.name ?? AWIN_ADVERTISERS[id]?.name ?? (id ? id.charAt(0).toUpperCase() + id.slice(1) : "Webshop");
}

/** Voeg affiliate-tracking toe aan een (product- of zoek)link als dat is ingesteld. Nooit dubbel. */
export function affiliateUrl(url: string, providerId: string): string {
  try {
    if (isAwinLink(url)) return url; // al een partnerlink
    const mid = awinMid(providerId);
    if (mid) return awinUrl(url, mid);
    if (providerId === "amazon") {
      const u = new URL(url);
      u.searchParams.set("tag", amazonTag());
      return u.toString();
    }
    const template = bolTemplate();
    if (providerId === "bol" && template.includes("{url}") && !url.startsWith("https://partner.bol.com/")) {
      return template.replace("{url}", encodeURIComponent(url));
    }
  } catch {
    // ongeldige URL: ongewijzigd teruggeven
  }
  return url;
}

/**
 * Link die een bezoeker zelf plakt (bijv. op een wenslijst): als het een gewone bol- of
 * Amazon-link is, zetten we er onze partnercode op. De bezoeker gaat naar precies hetzelfde product.
 * Links die al een partnercode hebben (partner.bol.com, Amazon-link met tag=) laten we ongemoeid,
 * zodat we nooit de code van een ander vervangen. Andere winkels: ongewijzigd.
 */
export function partnerOwnLink(raw: string): { url: string; partner: boolean } {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { url: raw, partner: false };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { url: raw, partner: false };
  const host = u.hostname.toLowerCase();
  if (host === "bol.com" || host === "www.bol.com") {
    const url = affiliateUrl(u.toString(), "bol");
    return { url, partner: url !== u.toString() };
  }
  if (/^(www\.)?amazon\.(nl|de|com|com\.be|fr)$/.test(host)) {
    if (u.searchParams.has("tag")) return { url: raw, partner: false };
    // Alleen amazon.nl valt onder ons Nederlandse partneraccount.
    if (!/^(www\.)?amazon\.nl$/.test(host)) return { url: raw, partner: false };
    const url = affiliateUrl(u.toString(), "amazon");
    return { url, partner: url !== u.toString() };
  }
  return { url: raw, partner: false };
}

/** Is er affiliate-tracking actief voor deze aanbieder? (bepaalt of we de disclaimer tonen) */
export function hasAffiliate(providerId: string): boolean {
  if (providerId === "amazon") return !!amazonTag();
  if (providerId === "bol") return bolTemplate().includes("{url}");
  return !!awinMid(providerId);
}

export const AFFILIATE_DISCLAIMER =
  "Deze website bevat affiliate-links. Als je via deze links iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.";
