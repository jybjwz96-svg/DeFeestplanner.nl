/**
 * Centrale lijst met winkels en diensten waarnaar we doorverwijzen.
 *
 * Regels:
 * - Geen verzonnen producten, prijzen of voorraad.
 * - We verzinnen geen zoek-URL's. Voor winkels waarvan het zoekadres niet is gecontroleerd,
 *   zoeken we via Google binnen hun website ("site:winkel.nl zoekterm"). Dat werkt altijd en
 *   leidt naar echte pagina's van die winkel. Een gecontroleerd zoekadres kan later per winkel
 *   worden ingevuld in `search`.
 * - Affiliate-links: alleen als een partnerlink is ingesteld (omgevingsvariabele). Anders een gewone link.
 *
 * Bol.com en Amazon (met gecontroleerde zoekadressen en affiliate) staan in ./affiliate.ts.
 */

import { awinMid, awinUrl } from "./affiliate";

export type ShopType = "shop" | "rent" | "service" | "info";

/** Onderwerpen voor de hubpagina en voor de relevantie per artikelcategorie. */
export type ShopTopic = "uitnodigen" | "versieren" | "eten" | "drinken" | "huren" | "entertainment" | "cadeaus";

export interface Shop {
  id: string;
  name: string;
  /** Domein van de winkel (zonder https://). */
  domain: string;
  type: ShopType;
  topics: ShopTopic[];
  /** Artikelcategorieën (src/data/categories.ts) waarvoor deze winkel relevant is. */
  categories: string[];
  /** Korte uitleg voor de hubpagina. */
  blurb: string;
  /** Gecontroleerd zoekadres van de winkel zelf (optioneel). */
  search?: (q: string) => string;
  /** Omgevingsvariabele met een partnerlink-sjabloon ({url} wordt vervangen), optioneel. */
  affiliateEnv?: string;
  /**
   * Vaste Daisycon-partnerlink (uit Daisycon > Deeplink aanmaken, als URL), optioneel.
   * De bestemming gaat in "dl"; leeg = homepage van de winkel.
   */
  daisycon?: string;
  /** Alcohol: toon een 18+-melding. */
  adult?: boolean;
}

export const SHOPS: Shop[] = [
  { id: "partypro", name: "PartyPro", domain: "partypro.nl", type: "shop", topics: ["versieren"], categories: [], blurb: "Ballonnen, ballonnenbogen, versiering en tafeldecoratie.", search: (q) => `https://www.partypro.nl/search?q=${encodeURIComponent(q)}` },
  { id: "hema", name: "HEMA", domain: "hema.nl", type: "shop", topics: ["versieren", "uitnodigen"], categories: ["decoratie", "servies", "verlichting"], blurb: "Ballonnen, slingers, servetten en feestservies.", search: (q) => `https://www.hema.nl/search?q=${encodeURIComponent(q)}` },
  { id: "action", name: "Action", domain: "action.com", type: "shop", topics: ["versieren"], categories: ["decoratie", "verlichting", "servies", "praktisch"], blurb: "Voordelige decoratie, lichtjes en wegwerpservies." },
  { id: "xenos", name: "Xenos", domain: "xenos.nl", type: "shop", topics: ["versieren"], categories: ["decoratie", "verlichting", "servies"], blurb: "Tafelaankleding, kaarsen en seizoensdecoratie." },
  { id: "intertoys", name: "Intertoys", domain: "intertoys.nl", type: "shop", topics: ["cadeaus", "entertainment"], categories: ["spelletjes", "entertainment"], blurb: "Speelgoed, spellen en cadeaus voor kinderen." },
  { id: "kaartje2go", name: "Kaartje2go", domain: "kaartje2go.nl", type: "shop", topics: ["uitnodigen"], categories: [], blurb: "Gedrukte uitnodigingen en kaarten, thuisbezorgd.", affiliateEnv: "NEXT_PUBLIC_KAARTJE2GO_AFFILIATE_URL" },
  { id: "ah", name: "Albert Heijn", domain: "ah.nl", type: "shop", topics: ["eten", "drinken"], categories: ["catering", "dranken"], blurb: "Boodschappen, hapjes en frisdrank, ook bezorgd.", search: (q) => `https://www.ah.nl/zoeken?query=${encodeURIComponent(q)}` },
  { id: "jumbo", name: "Jumbo", domain: "jumbo.com", type: "shop", topics: ["eten", "drinken"], categories: ["catering", "dranken"], blurb: "Boodschappen en feestpakketten, ook bezorgd.", search: (q) => `https://www.jumbo.com/producten/?searchType=keyword&searchTerms=${encodeURIComponent(q)}` },
  { id: "gall", name: "Gall & Gall", domain: "gall.nl", type: "shop", topics: ["drinken"], categories: ["dranken"], blurb: "Wijn, bier, bubbels en sterke drank.", adult: true },
  { id: "drankdozijn", name: "Drankdozijn", domain: "drankdozijn.nl", type: "shop", topics: ["drinken"], categories: ["dranken"], blurb: "Online slijterij met een groot assortiment.", adult: true },
  { id: "kwalitaria", name: "Kwalitaria", domain: "kwalitaria.nl", type: "shop", topics: ["eten"], categories: [], blurb: "Snacks, friet en snackschotels: de snelle hap voor je feest.", daisycon: "https://lt45.net/c/?si=13309&li=1584618&wi=457989&ws=&dl=" },
  { id: "vvv", name: "VVV Cadeaukaarten", domain: "vvvcadeaukaarten.nl", type: "shop", topics: ["cadeaus"], categories: [], blurb: "De bekende VVV-cadeaukaart: altijd goed als je twijfelt.", daisycon: "https://fr135.net/c/?si=15261&li=1660848&wi=457989&ws=&dl=" },
  { id: "thuisbezorgd", name: "Thuisbezorgd.nl", domain: "thuisbezorgd.nl", type: "service", topics: ["eten"], categories: ["catering"], blurb: "Eten laten bezorgen bij restaurants in de buurt." },
];

/** Diensten waarvoor we alleen zoeken (geen vaste bedrijven): verhuur, catering, DJ, fotograaf. */
export interface ServiceSearch {
  id: string;
  label: string;
  topic: ShopTopic;
  query: string;
}

export const SERVICE_SEARCHES: ServiceSearch[] = [
  { id: "tent", label: "Partytent huren", topic: "huren", query: "partytent huren" },
  { id: "meubilair", label: "Tafels en stoelen huren", topic: "huren", query: "feestmeubilair huren" },
  { id: "servies", label: "Servies en glazen huren", topic: "huren", query: "servies glazen huren feest" },
  { id: "geluid", label: "Geluidsset huren", topic: "huren", query: "geluidsset huren feest" },
  { id: "catering", label: "Catering in de buurt", topic: "eten", query: "catering feest" },
  { id: "foodtruck", label: "Foodtruck huren", topic: "eten", query: "foodtruck huren feest" },
  { id: "dj", label: "DJ boeken", topic: "entertainment", query: "dj boeken feest" },
  { id: "fotograaf", label: "Fotograaf voor je feest", topic: "entertainment", query: "fotograaf feest" },
  { id: "springkussen", label: "Springkussen huren", topic: "entertainment", query: "springkussen huren" },
];

const google = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

/** Zoeklink voor een winkel: eigen zoekadres als dat gecontroleerd is, anders Google binnen hun site. */
export function shopSearchUrl(shop: Shop, q: string): string {
  // Daisycon-winkel zonder eigen zoekadres: liever de partnerlink naar de winkel dan Google.
  if (shop.daisycon && !shop.search) return daisyconUrl(shop.daisycon);
  if (shop.daisycon && shop.search) return daisyconUrl(shop.daisycon, shop.search(q));
  if (!shop.search) return google(`site:${shop.domain} ${q}`);
  const mid = awinMid(shop.id);
  return mid ? awinUrl(shop.search(q), mid) : shop.search(q);
}

/** Link naar de winkel zelf, of de partnerlink als die is ingesteld. */
export function shopHomeUrl(shop: Shop): string {
  if (shop.daisycon) return daisyconUrl(shop.daisycon);
  const env = shop.affiliateEnv ? readPublicEnv(shop.affiliateEnv) : "";
  if (env && /^https:\/\//.test(env)) return env.includes("{url}") ? env.replace("{url}", encodeURIComponent(`https://www.${shop.domain}/`)) : env;
  const mid = awinMid(shop.id);
  return mid ? awinUrl(`https://www.${shop.domain}/`, mid) : `https://www.${shop.domain}/`;
}

/** Daisycon-partnerlink, optioneel met een bestemming op de site van de winkel ("dl"). */
export function daisyconUrl(link: string, destination = ""): string {
  const u = new URL(link);
  u.searchParams.set("dl", destination);
  return u.toString();
}

/** Zoeken naar een dienst in de buurt (optioneel met plaats). */
export function serviceSearchUrl(query: string, place = ""): string {
  return google(`${query}${place.trim() ? ` ${place.trim()}` : ""}`);
}

export const shopById = (id: string) => SHOPS.find((s) => s.id === id) ?? null;

/** Winkels die passen bij een artikelcategorie (zonder bol/Amazon, die staan apart). */
export function shopsForCategory(category: string): Shop[] {
  return SHOPS.filter((s) => s.categories.includes(category));
}

export const shopsForTopic = (topic: ShopTopic) => SHOPS.filter((s) => s.topics.includes(topic));

/**
 * PartyPro (feestwinkel, via Awin) tonen we alleen bij versiering, ballonnen en tafeldecoratie,
 * en alleen als de Awin-koppeling aan staat. Zo staat de knop alleen waar hij echt past.
 */
const PARTYPRO_WORDS = /ballon|bekers|kaarsjes|cake ?topper|tafeldecoratie|slinger|vlaggetjes|confetti|versiering|decoratie|banner|taarttopper|cijferkaars|verjaardagskaars|bordjes|servetten|rietjes|backdrop|folieballon|foliegordijn|fotowand|gender ?reveal|babyshower|sjerp|tafelloper|tafelkleed/i;

export function partyProFits(query: string, category?: string): boolean {
  if (!awinMid("partypro")) return false;
  if (category && ["catering", "dranken"].includes(category)) return false;
  return category === "decoratie" || PARTYPRO_WORDS.test(query);
}

/**
 * Kwalitaria (cafetaria, via Daisycon) past bij de snelle hap: bittergarnituur, mini-snacks, friet
 * en kinderfeestjes. Niet bij chique feesten (bruiloft, jubileum, valentijn, oud en nieuw).
 */
const KWALITARIA_ARTICLES = new Set(["bittergarnituur", "hapjes", "traktaties"]);
const KWALITARIA_WORDS = /bitterbal|kaassouffl|frikandel|kroket|snack|friet|patat|kipnugget|nugget|mini.?hamburger|frituur|bittergarnituur|loempia|kipcorn|knakworst/i;
const CHIC_PARTIES = new Set(["bruiloft", "jubileumfeest", "valentijn", "oud-en-nieuw"]);
/** Hapjes op /hapjes waar "liever kant-en-klaar" bij Kwalitaria goed bij past. */
export const KWALITARIA_SNACKS = new Set(["frituurmix", "kipnuggets-kids", "mini-hamburgers"]);

export function kwalitariaFits(o: { slug?: string; query?: string; partyType?: string | null }): boolean {
  if (!shopById("kwalitaria")?.daisycon) return false;
  if (o.partyType && CHIC_PARTIES.has(o.partyType)) return false;
  return (!!o.slug && KWALITARIA_ARTICLES.has(o.slug)) || (!!o.query && KWALITARIA_WORDS.test(o.query));
}

export const ADULT_NOTICE = "Alcohol verkopen we niet en schenken we niet onder de 18. Drink met mate.";

/**
 * NEXT_PUBLIC_-variabelen moeten letterlijk in de code staan om in de browser te werken,
 * daarom een vaste lijst in plaats van process.env[naam].
 */
function readPublicEnv(name: string): string {
  switch (name) {
    case "NEXT_PUBLIC_KAARTJE2GO_AFFILIATE_URL":
      return process.env.NEXT_PUBLIC_KAARTJE2GO_AFFILIATE_URL ?? "";
    default:
      return "";
  }
}

/** Is er een partnerlink ingesteld voor deze winkel? (bepaalt de affiliate-melding) */
export function shopHasAffiliate(shop: Shop): boolean {
  return !!shop.daisycon || !!(shop.affiliateEnv && readPublicEnv(shop.affiliateEnv)) || !!awinMid(shop.id);
}
