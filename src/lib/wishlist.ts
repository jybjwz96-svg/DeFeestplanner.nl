/**
 * Wenslijst: datatypes en pure hulpfuncties (zonder database of browser), zodat ze te testen zijn.
 *
 * - De maker (eigenaar-cookie) beheert de lijst via /wenslijst/<id>.
 * - Gasten openen de lijst via een eigen deellink /cadeaulijst/<token> en kunnen een
 *   cadeau afstrepen ("ik koop dit"), zodat er geen dubbele cadeaus komen.
 * - Verrassingsmodus: de maker ziet niet wat er al is afgestreept (handig als de jarige meekijkt).
 *
 * Nergens prijzen. Links die de maker zelf plakt worden alleen getoond als ze met http(s) beginnen.
 */

export interface Wishlist {
  id: string;
  planId: string | null;
  title: string;
  /** Voor wie de lijst is, bijv. "Sem". */
  forName: string;
  /** Verrassingsmodus: de maker ziet niet wat er al is afgestreept. */
  surprise: boolean;
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface WishItem {
  id: number;
  name: string;
  url: string | null;
  note: string;
  qty: number;
  sort: number;
  claimed: boolean;
  /** Naam van wie het koopt (optioneel, door de gast zelf ingevuld). */
  claimedName: string;
}

export interface WishlistDetail {
  list: Wishlist;
  items: WishItem[];
}

/** Wat een gast ziet: zonder eigenaar-gegevens. */
export interface PublicWishlist {
  title: string;
  forName: string;
  items: WishItem[];
}

/** Alleen http(s)-links tonen; al het andere (javascript:, data:, …) wordt genegeerd. */
export function safeUrl(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Korte weergave van een link: alleen de domeinnaam, bijv. "bol.com". */
export function linkLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "link";
  }
}

/** Wat de maker ziet: in verrassingsmodus zonder afstreep-informatie. */
export function ownerView(d: WishlistDetail): WishlistDetail {
  if (!d.list.surprise) return d;
  return { ...d, items: d.items.map((i) => ({ ...i, claimed: false, claimedName: "" })) };
}

export function publicView(d: WishlistDetail): PublicWishlist {
  return { title: d.list.title, forName: d.list.forName, items: d.items };
}

/** Feesttypes waarbij we de wenslijst standaard aanbieden. */
export const WISHLIST_PARTIES = ["kinderfeest", "verjaardagsfeest"];

export const WISHLIST_PATH = (token: string) => `/cadeaulijst/${token}`;

/**
 * "Wie neemt wat mee?" is een wenslijst met dit vaste merkteken in forName (geen databasewijziging nodig).
 * Gasten kiezen wat ze meebrengen, zodat er niets dubbel komt.
 */
export const BRING_MARKER = "#meenemen";
export const isBringList = (l: { forName: string }) => l.forName === BRING_MARKER;
/** Voor wie de lijst is, zonder het merkteken. */
export const forNameOf = (l: { forName: string }) => (isBringList(l) ? "" : l.forName);

export function listWords(bring: boolean) {
  return bring
    ? { label: "Wie neemt wat mee?", noun: "meeneemlijst", one: "ding", many: "dingen", action: "Ik neem dit mee", mine: "Jij neemt dit mee", taken: "Wordt al meegenomen", add: "Iets toevoegen", placeholder: "Bijv. pastasalade", notePlaceholder: "Bijv. genoeg voor 10 personen", empty: "Nog leeg. Voeg hierboven toe wat er mee moet komen, of tik op een suggestie.", share: "Gasten zien de lijst en kiezen wat ze meenemen. Zo komt er niets dubbel." }
    : { label: "Wenslijst", noun: "wenslijst", one: "wens", many: "wensen", action: "Ik koop dit", mine: "Jij koopt dit", taken: "Wordt al gekocht", add: "Wens toevoegen", placeholder: "Bijv. LEGO brandweerkazerne", notePlaceholder: "Bijv. maat 122, liefst in het blauw", empty: "Nog leeg. Voeg hierboven de eerste wens toe.", share: "Gasten zien de lijst en strepen af wat ze kopen. Zo komen er geen dubbele cadeaus." };
}

/** Snelle suggesties voor een meeneemlijst (potluck). */
export const BRING_SUGGESTIONS = ["Pastasalade", "Groene salade", "Stokbrood met kruidenboter", "Chips en nootjes", "Toetje", "Taart", "Fris en sap", "Bier", "Wijn", "IJs", "Extra stoelen", "Bluetooth-speaker", "Lichtsnoer", "Spelletje"];
