import "server-only";

/**
 * Beste producten van bol via de bol Marketing Catalog API (voor partners).
 *
 * Instellen in Netlify (Environment variables), beide nodig:
 *   BOL_CLIENT_ID      Client ID uit het bol partnerprogramma (Account > Open API)
 *   BOL_CLIENT_SECRET  bijbehorend secret ("Toon secret")
 * Zonder die twee doet de site wat hij altijd deed: een gewone zoeklink naar bol.
 *
 * Nooit prijzen tonen (die veranderen te vaak); wel foto, titel en sterren.
 */
export interface BolProduct {
  title: string;
  url: string;
  image: string | null;
  /** Gemiddelde beoordeling op een schaal van 0 tot 5, of null als er (nog) geen is. */
  rating: number | null;
}

interface ApiProduct {
  title?: string;
  url?: string;
  image?: { url?: string };
  rating?: number;
  offer?: { price?: number };
}

const API = "https://api.bol.com/marketing/catalog/v1/products/search";
const TOKEN_URL = "https://login.bol.com/token?grant_type=client_credentials";

export const bolCatalogConfigured = () => !!(process.env.BOL_CLIENT_ID && process.env.BOL_CLIENT_SECRET);

let token: { value: string; expires: number } | null = null;

async function getToken(): Promise<string> {
  if (token && token.expires > Date.now()) return token.value;
  const basic = Buffer.from(`${process.env.BOL_CLIENT_ID}:${process.env.BOL_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, Accept: "application/json", "Content-Length": "0" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`bol token: ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in?: number };
  // Token een halve minuut eerder vernieuwen dan nodig.
  token = { value: data.access_token, expires: Date.now() + Math.max(30, (data.expires_in ?? 299) - 30) * 1000 };
  return token.value;
}

/** bol geeft de beoordeling soms als 0–5 en soms als 0–50: altijd omzetten naar 0–5. */
export function normalizeRating(r: unknown): number | null {
  if (typeof r !== "number" || !isFinite(r) || r <= 0) return null;
  const v = r > 5 ? r / 10 : r;
  return Math.round(Math.min(5, v) * 10) / 10;
}

/** Woordstam om te kijken of een titel echt over de zoekterm gaat ("ballonnen" past bij "Ballon"). */
const stem = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").slice(0, 5);

/**
 * Kies de beste producten uit de populairste zoekresultaten:
 * 1. alleen producten waarvan de titel een (belangrijk) woord uit de zoekterm bevat,
 * 2. geen producten met een slechte beoordeling (onder 3,5 ster),
 * 3. goed beoordeelde producten (4+ sterren) eerst, verder de volgorde van populariteit.
 * Met voordelig = true (bezoeker heeft een budget ingevuld): alleen de goedkoopste helft van
 * de goede producten, goedkoopste eerst. De prijs zelf tonen we nooit.
 */
export function pickBest(items: ApiProduct[], query: string, max = 4, voordelig = false): BolProduct[] {
  const words = query.split(/[\s-]+/).filter((w) => w.length >= 4).map(stem);
  const price = new Map<string, number>();
  const products: BolProduct[] = items
    .filter((p) => p.title && p.url)
    .map((p) => {
      if (typeof p.offer?.price === "number" && p.offer.price > 0) price.set(p.url!, p.offer.price);
      return { title: p.title!, url: p.url!, image: p.image?.url ?? null, rating: normalizeRating(p.rating) };
    });
  const onTopic = (p: BolProduct) => {
    if (!words.length) return true;
    const title = p.title.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    return words.some((w) => title.includes(w));
  };
  const relevant = products.filter(onTopic);
  const pool = (relevant.length >= 2 ? relevant : products).filter((p) => p.rating === null || p.rating >= 3.5);
  if (voordelig) {
    const priced = pool.filter((p) => price.has(p.url)).sort((a, b) => price.get(a.url)! - price.get(b.url)!);
    if (priced.length >= 2) {
      // Goedkoopste helft (minstens zoveel als we tonen), daarbinnen goed beoordeeld eerst.
      const cheap = priced.slice(0, Math.max(max, Math.ceil(priced.length / 2)));
      const good = cheap.filter((p) => (p.rating ?? 0) >= 4);
      return [...good, ...cheap.filter((p) => (p.rating ?? 0) < 4)].slice(0, max);
    }
  }
  const good = pool.filter((p) => (p.rating ?? 0) >= 4);
  const rest = pool.filter((p) => (p.rating ?? 0) < 4);
  return [...good, ...rest].slice(0, max);
}

/**
 * Controle voor de eigenaar: werkt de koppeling met bol? Geeft nooit sleutels terug,
 * alleen of ze er zijn en welke stap lukt of mislukt (met de foutcode van bol).
 */
export async function bolStatus(): Promise<Record<string, string>> {
  const out: Record<string, string> = {
    sleutels: bolCatalogConfigured() ? "gevonden" : "NIET gevonden (BOL_CLIENT_ID en BOL_CLIENT_SECRET in Netlify zetten)",
    knop_op_site: process.env.NEXT_PUBLIC_BOL_TOP === "1" ? "aan" : "uit (sleutels waren er niet tijdens het bouwen: opnieuw deployen)",
  };
  if (!bolCatalogConfigured()) return out;
  try {
    await getToken();
    out.inloggen_bij_bol = "gelukt";
  } catch (e) {
    out.inloggen_bij_bol = `mislukt (${(e as Error).message}); controleer Client ID en secret`;
    return out;
  }
  try {
    const products = await bestBolProducts("ballonnen");
    out.zoeken = `gelukt, ${products.length} toppers voor "ballonnen"`;
  } catch (e) {
    const msg = (e as Error).message;
    out.zoeken = `mislukt (${msg})${/40[13]/.test(msg) ? "; mogelijk is je bol-partneraccount of website nog niet goedgekeurd" : ""}`;
  }
  return out;
}

const cache = new Map<string, { at: number; products: BolProduct[] }>();
const DAY = 24 * 60 * 60 * 1000;

/** Zoek de beste bol-producten voor een zoekterm (één dag bewaard per serverinstantie). */
export async function bestBolProducts(query: string, voordelig = false): Promise<BolProduct[]> {
  const key = `${voordelig ? "voordelig:" : ""}${query.trim().toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < DAY) return hit.products;

  const params = new URLSearchParams({
    "search-term": query,
    "country-code": "NL",
    sort: "POPULARITY",
    "page-size": "24",
    "include-image": "true",
    "include-rating": "true",
    ...(voordelig ? { "include-offer": "true" } : {}),
  });
  const res = await fetch(`${API}?${params}`, {
    headers: { Authorization: `Bearer ${await getToken()}`, Accept: "application/json", "Accept-Language": "nl-NL" },
    cache: "no-store",
  });
  if (res.status === 401) token = null;
  if (!res.ok) throw new Error(`bol zoeken: ${res.status}`);
  const data = (await res.json()) as { results?: ApiProduct[] };
  const products = pickBest(data.results ?? [], query, 4, voordelig);
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), products });
  return products;
}
