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

/** Woorden in een webadres die nooit de productnaam zijn. */
const URL_NOISE = new Set(["nl", "be", "en", "p", "dp", "s", "product", "producten", "products", "artikel", "item", "shop", "c", "gp", "detail", "index", "html", "www"]);

/**
 * Een productnaam raden uit een webadres, zodat je alleen een link hoeft te plakken.
 * "https://www.intertoys.nl/lego-city-brandweerauto-60321" -> "Lego city brandweerauto".
 * Lukt het niet, dan null (dan vult de bezoeker zelf een naam in).
 */
export function nameFromUrl(raw: string): string | null {
  const url = safeUrl(raw);
  if (!url) return null;
  let best = "";
  for (const seg of new URL(url).pathname.split("/")) {
    let word = seg;
    try {
      word = decodeURIComponent(seg);
    } catch {
      /* ongeldige codering: laten staan */
    }
    word = word
      .replace(/\.(html?|aspx?|php)$/i, "")
      .replace(/[-_+]+/g, " ")
      .replace(/(\s[a-z]{0,2}\d[\w]*)+$/i, "") // artikelnummers achteraan
      .trim();
    if (URL_NOISE.has(word.toLowerCase()) || !/[a-z]{3}/i.test(word) || (!word.includes(" ") && /\d/.test(word))) continue;
    if (word.split(" ").length > best.split(" ").length || (word.split(" ").length === best.split(" ").length && word.length > best.length)) best = word;
  }
  if (!best || best.length < 3) return null;
  const name = best.slice(0, 120);
  return name.charAt(0).toUpperCase() + name.slice(1);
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
export const forNameOf = (l: { forName: string }) => (isBringList(l) || l.forName.startsWith("#aanmelden") ? "" : l.forName);

export function listWords(bring: boolean) {
  return bring
    ? { label: "Wie neemt wat mee?", noun: "meeneemlijst", one: "ding", many: "dingen", action: "Ik neem dit mee", mine: "Jij neemt dit mee", taken: "Wordt al meegenomen", add: "Iets toevoegen", placeholder: "Bijv. pastasalade", notePlaceholder: "Bijv. genoeg voor 10 personen", empty: "Nog leeg. Voeg hierboven toe wat er mee moet komen, of tik op een suggestie.", share: "Gasten zien de lijst en kiezen wat ze meenemen. Zo komt er niets dubbel." }
    : { label: "Wenslijst", noun: "wenslijst", one: "wens", many: "wensen", action: "Ik koop dit", mine: "Jij koopt dit", taken: "Wordt al gekocht", add: "Wens toevoegen", placeholder: "Bijv. LEGO brandweerkazerne", notePlaceholder: "Bijv. maat 122, liefst in het blauw", empty: "Nog leeg. Voeg hierboven de eerste wens toe.", share: "Gasten zien de lijst en strepen af wat ze kopen. Zo komen er geen dubbele cadeaus." };
}

/** Snelle suggesties voor een meeneemlijst (potluck). */
export const BRING_SUGGESTIONS = ["Pastasalade", "Groene salade", "Stokbrood met kruidenboter", "Chips en nootjes", "Toetje", "Taart", "Fris en sap", "Bier", "Wijn", "IJs", "Extra stoelen", "Bluetooth-speaker", "Lichtsnoer", "Spelletje"];

/**
 * Aanmelden (RSVP) is ook een wenslijst, met merkteken "#aanmelden" (+ eventueel de feestdatum) in forName.
 * Elke reactie van een gast is één regel: name = naam, qty = aantal personen, note = berichtje,
 * claimed = altijd true, claimedName = "ja" (komt) of "nee" (kan niet). Zo is er geen databasewijziging nodig.
 */
export const RSVP_MARKER = "#aanmelden";
export const isRsvpList = (l: { forName: string }) => l.forName.startsWith(RSVP_MARKER);
const HHMM = /^\d{2}:\d{2}$/;
/** Merkteken + feestdatum en (optioneel) begin- en eindtijd, bijv. "#aanmelden 2026-12-24 19:30-23:00". */
export function rsvpForName(date = "", time = "", end = ""): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return RSVP_MARKER;
  const t = HHMM.test(time) ? ` ${time}${HHMM.test(end) ? `-${end}` : ""}` : "";
  return `${RSVP_MARKER} ${date}${t}`;
}
/** Datum en tijden uit het merkteken. */
export function rsvpWhen(l: { forName: string }): { date: string; time: string; end: string } {
  const m = /^#aanmelden (\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2})(?:-(\d{2}:\d{2}))?)?/.exec(l.forName);
  return { date: m?.[1] ?? "", time: m?.[2] ?? "", end: m?.[3] ?? "" };
}
export const rsvpDate = (l: { forName: string }) => (isRsvpList(l) ? (/\d{4}-\d{2}-\d{2}/.exec(l.forName)?.[0] ?? "") : "");
export const RSVP_PATH = (token: string) => `/aanmelden/${token}`;

export interface RsvpEntry {
  id: number;
  name: string;
  persons: number;
  coming: boolean;
  message: string;
}

export const rsvpEntries = (items: WishItem[]): RsvpEntry[] =>
  items.filter((i) => i.claimed).map((i) => ({ id: i.id, name: i.name, persons: i.qty, coming: i.claimedName === "ja", message: i.note }));

export function rsvpSummary(entries: RsvpEntry[]) {
  const yes = entries.filter((e) => e.coming);
  return { yes: yes.length, no: entries.length - yes.length, persons: yes.reduce((n, e) => n + e.persons, 0) };
}

/** Wat gasten zien: wie er komen (naam + aantal), zonder berichtjes en zonder wie er niet kan. */
export interface PublicRsvp {
  title: string;
  date: string;
  time: string;
  end: string;
  coming: { name: string; persons: number }[];
  persons: number;
}

export function rsvpPublicView(d: WishlistDetail): PublicRsvp {
  const entries = rsvpEntries(d.items).filter((e) => e.coming);
  const when = rsvpWhen(d.list);
  return { title: d.list.title, date: when.date, time: when.time, end: when.end, coming: entries.map((e) => ({ name: e.name, persons: e.persons })), persons: entries.reduce((n, e) => n + e.persons, 0) };
}

/** Samenvatting van de lijsten bij één feest, voor het blok "Gasten en lijsten" op de feestpagina. */
export interface PlanLists {
  rsvp: { id: string; yes: number; no: number; persons: number } | null;
  wish: { id: string; count: number; claimed: number } | null;
  bring: { id: string; count: number; claimed: number } | null;
}

/**
 * Kiest per soort de nieuwste lijst die bij dit feest hoort: gekoppeld aan de planning,
 * of (alleen voor aanmeldlijsten uit de uitnodigingsmaker) met dezelfde feestdatum.
 */
export function planLists(details: WishlistDetail[], planId: string, planDate: string | null): PlanLists {
  const sorted = [...details].sort((a, b) => b.list.updatedAt.localeCompare(a.list.updatedAt));
  const linked = (d: WishlistDetail) => d.list.planId === planId;
  const rsvp = sorted.find((d) => isRsvpList(d.list) && (linked(d) || (!!planDate && !d.list.planId && rsvpWhen(d.list).date === planDate)));
  const wish = sorted.find((d) => linked(d) && !isRsvpList(d.list) && !isBringList(d.list));
  const bring = sorted.find((d) => linked(d) && isBringList(d.list));
  const counts = (d: WishlistDetail) => ({ id: d.list.id, count: d.items.length, claimed: d.items.filter((i) => i.claimed).length });
  return {
    rsvp: rsvp ? { id: rsvp.list.id, ...rsvpSummary(rsvpEntries(rsvp.items)) } : null,
    wish: wish ? counts(wish) : null,
    bring: bring ? counts(bring) : null,
  };
}
