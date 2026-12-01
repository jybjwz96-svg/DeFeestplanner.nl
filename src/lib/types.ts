/**
 * Centrale datatypes van DeFeestplanner.
 *
 * De catalogus (categorieën, artikelen, feesttypes, taaksjablonen) staat in de
 * database en wordt gevuld vanuit src/data. Planningen van gebruikers staan in
 * dezelfde database (tabellen plans, plan_items, plan_tasks, plan_categories).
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
  persoon: ["persoon", "personen"],
};

export function unitLabel(unit: Unit | string, qty: number): string {
  const l = UNIT_LABELS[unit as Unit];
  if (!l) return unit;
  return qty === 1 ? l[0] : l[1];
}

/** Hoe het aanbevolen aantal van een artikel wordt berekend. */
export interface QtyRule {
  /** Vast deel, los van het aantal gasten. */
  base: number;
  /** Aantal eenheden per gast (bv. 0.1 = 1 per 10 gasten, 2.5 = 2,5 per gast). */
  perGuest: number;
  min?: number;
  max?: number;
  /** Afronden naar boven op een veelvoud hiervan (bv. 6 voor glazen per doos). */
  roundTo?: number;
}

export type PriceStatus = "indicatief" | "geverifieerd";
export type Availability = "kopen" | "huren" | "beide";
export type Acquisition = "kopen" | "huren" | "zelf" | "regelen";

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
  /** Richtprijs per eenheid bij kopen (euro), null = niet te koop. */
  buyPrice: number | null;
  /** Richtprijs per eenheid voor één huurperiode (euro), null = niet te huur. */
  rentPrice: number | null;
  /**
   * "indicatief": geschatte marktprijs, geen actuele winkelprijs.
   * "geverifieerd": prijs en leverancier zijn gecontroleerd (alleen invullen als dat echt zo is).
   */
  priceStatus: PriceStatus;
  supplierName: string | null;
  supplierUrl: string | null;
  imageUrl: string | null;
  icon: string;
  qty: QtyRule;
  tags: string[];
  /** Artikelen in dezelfde groep zijn onderling uitwisselbaar (voor goedkopere alternatieven). */
  altGroup: string | null;
  tier: "basis" | "comfort" | "premium";
}

export type Priority = "essentieel" | "aanbevolen" | "optioneel";
export type LocationKind = "binnen" | "buiten" | "beide";
export type Sourcing = "kopen" | "huren" | "mix";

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
  /** Overschrijft de standaard hoeveelheidsregel van het artikel. */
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
  /** Twee kleuren voor het sfeerverloop (hex). */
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
  /** Indicatief budget per gast in euro, gebruikt als startwaarde in de configurator. */
  budgetPerGuest: number;
  styles: string[];
  highlights: string[];
  inspiration: { title: string; text: string }[];
  items: PartyItem[];
  tasks: TaskTemplate[];
  sortOrder: number;
}

export type TaskPhase =
  | "voorbereiding"
  | "inkopen"
  | "decoratie"
  | "catering"
  | "opbouw"
  | "tijdens"
  | "nazorg";

export const TASK_PHASES: { id: TaskPhase; label: string; icon: string }[] = [
  { id: "voorbereiding", label: "Voorbereiding", icon: "ClipboardList" },
  { id: "inkopen", label: "Inkopen", icon: "ShoppingBag" },
  { id: "decoratie", label: "Decoratie", icon: "Sparkles" },
  { id: "catering", label: "Catering", icon: "UtensilsCrossed" },
  { id: "opbouw", label: "Opbouw", icon: "Hammer" },
  { id: "tijdens", label: "Tijdens het feest", icon: "PartyPopper" },
  { id: "nazorg", label: "Na afloop", icon: "Recycle" },
];

/** De invoer van de configurator. */
export interface PlanInput {
  partyType: string | null;
  name: string;
  description: string;
  date: string | null; // ISO yyyy-mm-dd
  guests: number;
  location: LocationKind;
  budget: number;
  style: string;
  sourcing: Sourcing;
  wishes: string;
}

/** Eén regel in een (voorgestelde of opgeslagen) planning. */
export interface PlanLine {
  articleSlug: string | null;
  name: string;
  category: string;
  qty: number;
  unit: Unit;
  acquisition: Acquisition;
  unitPrice: number;
  priority: Priority;
  note: string;
  source: "voorstel" | "handmatig" | "assistent";
}

export interface Suggestion {
  kind: "budget" | "alternatief" | "ontbreekt" | "tip" | "dubbel" | "weer";
  message: string;
  articleSlug?: string;
  replacementSlug?: string;
  saving?: number;
}

export interface GeneratedTask {
  phase: TaskPhase;
  offsetDays: number;
  title: string;
  description: string;
}

export interface Proposal {
  lines: PlanLine[];
  /** Optionele artikelen die buiten het budget vielen en daarom niet zijn opgenomen. */
  skipped: PlanLine[];
  suggestions: Suggestion[];
  tasks: GeneratedTask[];
  total: number;
  byCategory: { category: string; total: number }[];
}

/* ---------- Opgeslagen planning ---------- */

export interface Plan extends PlanInput {
  id: string;
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanItem extends PlanLine {
  id: number;
  planId: string;
  checked: boolean;
  actualCost: number | null;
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
  source: "voorstel" | "handmatig";
}

export interface PlanCategory {
  planId: string;
  name: string;
}

export interface PlanDetail {
  plan: Plan;
  items: PlanItem[];
  tasks: PlanTask[];
  customCategories: string[];
}
