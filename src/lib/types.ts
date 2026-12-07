/**
 * Centrale datatypes van DeFeestplanner.
 *
 * De catalogus (categorieën, artikelen, feesttypes, taaksjablonen) staat in de
 * database en wordt gevuld vanuit src/data. Productlinks staan alleen in de
 * database (tabel product_links) zodat ze zonder deploy aan te passen zijn.
 * Planningen van gebruikers staan in plans, plan_items, plan_tasks, plan_categories.
 *
 * Er worden bewust nergens prijzen opgeslagen of getoond.
 */

export type Unit = "stuk" | "set" | "meter" | "liter" | "kg" | "pak" | "rol" | "dagdeel" | "persoon";

export const UNIT_LABELS: Record<Unit, [string, string]> = {
  stuk: ["stuk", "stuks"],
  set: ["set", "sets"],
  meter: ["meter", "meter"],
  liter: ["liter", "liter"],
  kg: ["kg", "kg"],
  pak: ["pak", "pakken"],
  rol: ["rol", "rollen"],
  dagdeel: ["dagdeel", "dagdelen"],
  persoon: ["portie", "porties"],
};

export function unitLabel(unit: Unit | string, qty: number): string {
  const l = UNIT_LABELS[unit as Unit];
  if (!l) return unit;
  return qty === 1 ? l[0] : l[1];
}

/**
 * Rekenregel voor het aanbevolen aantal:
 *   aantal = base + perGuest × gasten, begrensd door min/max,
 *   afgerond naar boven op hele verpakkingen van roundTo.
 * perGuest 0,125 betekent "1 per 8 gasten" (per groep), 1 betekent "1 per gast".
 */
export interface QtyRule {
  base: number;
  perGuest: number;
  min?: number;
  max?: number;
  /** Afronden op hele verpakkingen/veelvouden (bv. 6 flessen per doos). */
  roundTo?: number;
}

export interface Category {
  slug: string;
  name: string;
  icon: string;
  description: string;
  sortOrder: number;
}

export interface Article {
  slug: string;
  name: string;
  description: string;
  category: string;
  unit: Unit;
  /** Kan gekocht worden. */
  canBuy: boolean;
  /** Kan gehuurd worden (bijv. tenten, meubilair). */
  canRent: boolean;
  imageUrl: string | null;
  icon: string;
  qty: QtyRule;
  tags: string[];
  /** Zoekterm voor webshops (standaard de naam zonder toelichting). */
  searchQuery: string;
  /** Artikelen in dezelfde groep zijn alternatieven voor elkaar. */
  altGroup: string | null;
  /** Vloeroppervlak per stuk in m² (voor tenten: check op beschikbare ruimte). */
  footprintM2?: number;
}

/** Externe productlink (bijv. Bol.com of Amazon). Beheerd in de database. */
export interface ProductLink {
  id: number;
  articleSlug: string;
  provider: string;
  label: string;
  url: string;
  imageUrl: string | null;
  /** Of dit een affiliate-link is (dan tonen we de disclaimer). */
  affiliate: boolean;
  sort: number;
}

export type Priority = "essentieel" | "aanbevolen" | "optioneel";
export type LocationKind = "binnen" | "buiten" | "beide";

export interface ItemCondition {
  location?: LocationKind[];
  minGuests?: number;
  maxGuests?: number;
  /** Alleen bij een feest in de wintermaanden (nov–feb). */
  winter?: boolean;
  /** Alleen bij een feest in de zomermaanden (mei–sep). */
  summer?: boolean;
}

export interface PartyItem {
  article: string;
  priority: Priority;
  when?: ItemCondition;
  /** Overschrijft de standaard rekenregel van het artikel. */
  qty?: QtyRule;
  note?: string;
}

export interface TaskTemplate {
  phase: TaskPhase;
  offsetDays: number;
  title: string;
  description?: string;
  /** Taak alleen opnemen als één van deze artikelen in de planning staat. */
  ifArticles?: string[];
  /** Taak alleen opnemen als iets gehuurd wordt. */
  ifRenting?: boolean;
  when?: ItemCondition;
}

export interface PartyTheme {
  from: string;
  to: string;
  accent: string;
}

export interface PartyType {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  imageUrl: string | null;
  theme: PartyTheme;
  defaultGuests: number;
  defaultLocation: LocationKind;
  /** Feeststijlen (id's uit src/data/styles.ts) die goed passen. */
  styles: string[];
  highlights: string[];
  inspiration: { title: string; text: string }[];
  items: PartyItem[];
  tasks: TaskTemplate[];
  sortOrder: number;
}

export type TaskPhase = "voorbereiding" | "inkopen" | "decoratie" | "catering" | "opbouw" | "tijdens" | "nazorg";

export const TASK_PHASES: { id: TaskPhase; label: string; icon: string }[] = [
  { id: "voorbereiding", label: "Voorbereiding", icon: "ClipboardList" },
  { id: "inkopen", label: "Inkopen", icon: "ShoppingBag" },
  { id: "decoratie", label: "Decoratie", icon: "Sparkles" },
  { id: "catering", label: "Catering", icon: "UtensilsCrossed" },
  { id: "opbouw", label: "Opbouw", icon: "Hammer" },
  { id: "tijdens", label: "Tijdens het feest", icon: "PartyPopper" },
  { id: "nazorg", label: "Na afloop", icon: "Recycle" },
];

/** Status van een artikel in een planning. */
export type ItemStatus = "regelen" | "in_bezit" | "kopen" | "besteld" | "huren" | "niet_nodig";

export const ITEM_STATUSES: { id: ItemStatus; label: string; short: string }[] = [
  { id: "regelen", label: "Nog regelen", short: "Regelen" },
  { id: "in_bezit", label: "Heb ik al", short: "Heb ik al" },
  { id: "kopen", label: "Kopen", short: "Kopen" },
  { id: "besteld", label: "Besteld", short: "Besteld" },
  { id: "huren", label: "Huren", short: "Huren" },
  { id: "niet_nodig", label: "Niet nodig", short: "Niet nodig" },
];

/** Voorkeur bij het begin van het plannen: wil je vooral huren, vooral kopen of een mix? */
export type AcquirePref = "huren" | "kopen" | "mix";

export const ACQUIRE_PREFS: { id: AcquirePref; label: string; description: string }[] = [
  { id: "huren", label: "Vooral huren", description: "Wat te huur is zetten we op huren; de rest op kopen." },
  { id: "kopen", label: "Vooral kopen", description: "Alles wat te koop is zetten we op kopen; alleen-te-huur blijft huren." },
  { id: "mix", label: "Een mix", description: "Je beslist per artikel zelf; we tonen links om te kopen én te huren." },
];

/** De instellingen van een feest. */
export interface PlanInput {
  partyType: string | null;
  name: string;
  description: string;
  date: string | null; // ISO yyyy-mm-dd
  guests: number;
  location: LocationKind;
  /** Beschikbare ruimte in m² (optioneel; gebruikt voor tenten). */
  areaM2: number | null;
  /** Feeststijl-id of eigen omschrijving. */
  style: string;
  wishes: string;
  /** Naam van de organisator (optioneel). Alleen zichtbaar voor de beheerder. */
  organizer?: string;
  /** Huren, kopen of mix. Leeg = mix. Wordt (nog) niet in de database bewaard; de statussen per artikel wel. */
  acquire?: AcquirePref;
}

/** Eén regel in een (voorgestelde of opgeslagen) planning. */
export interface PlanLine {
  articleSlug: string | null;
  name: string;
  category: string;
  qty: number;
  /** true als de gebruiker het aantal zelf heeft aangepast. */
  qtyManual: boolean;
  unit: Unit;
  status: ItemStatus;
  /** Afgevinkt: geregeld/in huis. */
  done: boolean;
  priority: Priority;
  note: string;
  source: "voorstel" | "handmatig" | "assistent" | "stijl";
}

export interface Suggestion {
  kind: "tip" | "ontbreekt" | "dubbel" | "weer" | "ruimte";
  message: string;
  articleSlug?: string;
}

export interface GeneratedTask {
  phase: TaskPhase;
  offsetDays: number;
  title: string;
  description: string;
}

export interface Proposal {
  lines: PlanLine[];
  suggestions: Suggestion[];
  tasks: GeneratedTask[];
}

/* ---------- Opgeslagen planning ---------- */

export interface Plan extends PlanInput {
  id: string;
  shareToken: string;
  /** Alleen zichtbaar voor de eigenaar: link waarmee helpers mogen meewerken. */
  editToken: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlanItem extends PlanLine {
  id: number;
  planId: string;
  sort: number;
}

export interface PlanTask {
  id: number;
  planId: string;
  phase: TaskPhase;
  title: string;
  description: string;
  offsetDays: number;
  done: boolean;
  assignee: string;
  source: "voorstel" | "handmatig";
}

export interface PlanDetail {
  plan: Plan;
  items: PlanItem[];
  tasks: PlanTask[];
  customCategories: string[];
}

/** Toegangsniveau tot een planning. */
export type AccessLevel = "eigenaar" | "helper" | "kijker";
