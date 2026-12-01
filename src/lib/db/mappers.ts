import type { Article, Category, PartyItem, PartyType, Plan, PlanItem, PlanTask, TaskTemplate } from "@/lib/types";

/**
 * Omzetting van databaserijen naar app-types. Gedeeld door de SQLite- en de
 * Supabase-opslag: JSON-kolommen komen uit SQLite als tekst en uit Postgres
 * (jsonb) al als object; booleans als 0/1 of true/false.
 */
export type Row = Record<string, unknown>;

export function j<T>(v: unknown, fallback: T): T {
  if (v === null || v === undefined || v === "") return fallback;
  if (typeof v === "string") return JSON.parse(v) as T;
  return v as T;
}

const num = (v: unknown): number => (typeof v === "string" ? Number(v) : (v as number));
const numOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : num(v));

export function toCategory(r: Row): Category {
  return { slug: r.slug as string, name: r.name as string, icon: r.icon as string, description: r.description as string, sortOrder: num(r.sort_order) };
}

export function toArticle(r: Row): Article {
  return {
    slug: r.slug as string,
    name: r.name as string,
    description: r.description as string,
    category: r.category_slug as string,
    unit: r.unit as Article["unit"],
    buyPrice: numOrNull(r.buy_price),
    rentPrice: numOrNull(r.rent_price),
    priceStatus: r.price_status as Article["priceStatus"],
    supplierName: (r.supplier_name as string | null) ?? null,
    supplierUrl: (r.supplier_url as string | null) ?? null,
    imageUrl: (r.image_url as string | null) ?? null,
    icon: r.icon as string,
    qty: j(r.qty_rule, { base: 1, perGuest: 0 }),
    tags: j(r.tags, [] as string[]),
    altGroup: (r.alt_group as string | null) ?? null,
    tier: r.tier as Article["tier"],
  };
}

export function toPartyTypeBase(r: Row): PartyType {
  return {
    slug: r.slug as string,
    name: r.name as string,
    tagline: r.tagline as string,
    description: r.description as string,
    icon: r.icon as string,
    imageUrl: (r.image_url as string | null) ?? null,
    theme: j(r.theme, { from: "#eee", to: "#ddd", accent: "#999" }),
    defaultGuests: num(r.default_guests),
    defaultLocation: r.default_location as PartyType["defaultLocation"],
    budgetPerGuest: num(r.budget_per_guest),
    styles: j(r.styles, []),
    highlights: j(r.highlights, []),
    inspiration: j(r.inspiration, []),
    items: [],
    tasks: [],
    sortOrder: num(r.sort_order),
  };
}

export function toPartyItem(i: Row): PartyItem {
  return {
    article: i.article_slug as string,
    priority: i.priority as PartyItem["priority"],
    when: j(i.condition, undefined),
    qty: j(i.qty_rule, undefined),
    note: (i.note as string | null) ?? undefined,
  };
}

export function toTaskTemplate(t: Row): TaskTemplate {
  const rules = j<Partial<TaskTemplate>>(t.rules, {});
  return {
    phase: t.phase as TaskTemplate["phase"],
    offsetDays: num(t.offset_days),
    title: t.title as string,
    description: (t.description as string | null) ?? undefined,
    ifArticles: rules.ifArticles ?? undefined,
    ifRenting: rules.ifRenting ?? undefined,
    when: rules.when ?? undefined,
  };
}

export function toPlan(r: Row): Plan {
  return {
    id: r.id as string,
    shareToken: r.share_token as string,
    partyType: (r.party_slug as string | null) ?? null,
    name: r.name as string,
    description: (r.description as string) ?? "",
    date: (r.date as string | null) ?? null,
    guests: num(r.guests),
    location: r.location as Plan["location"],
    budget: num(r.budget),
    style: (r.style as string) ?? "",
    sourcing: r.sourcing as Plan["sourcing"],
    wishes: (r.wishes as string) ?? "",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export function toItem(r: Row): PlanItem {
  return {
    id: num(r.id),
    planId: r.plan_id as string,
    articleSlug: (r.article_slug as string | null) ?? null,
    name: r.name as string,
    category: r.category as string,
    qty: num(r.qty),
    unit: r.unit as PlanItem["unit"],
    acquisition: r.acquisition as PlanItem["acquisition"],
    unitPrice: num(r.unit_price),
    actualCost: numOrNull(r.actual_cost),
    priority: r.priority as PlanItem["priority"],
    note: (r.note as string) ?? "",
    source: r.source as PlanItem["source"],
    checked: !!r.checked,
    sort: num(r.sort),
  };
}

export function toTask(r: Row): PlanTask {
  return {
    id: num(r.id),
    planId: r.plan_id as string,
    phase: r.phase as PlanTask["phase"],
    title: r.title as string,
    description: (r.description as string) ?? "",
    offsetDays: num(r.offset_days),
    done: !!r.done,
    source: r.source as PlanTask["source"],
  };
}

/** Kolomnamen voor gedeeltelijke updates (app-veld → kolom). */
export const PLAN_COLUMNS: Record<string, string> = {
  name: "name",
  description: "description",
  date: "date",
  guests: "guests",
  location: "location",
  budget: "budget",
  style: "style",
  sourcing: "sourcing",
  wishes: "wishes",
};

export const ITEM_COLUMNS: Record<string, string> = {
  name: "name",
  category: "category",
  qty: "qty",
  unit: "unit",
  acquisition: "acquisition",
  unitPrice: "unit_price",
  actualCost: "actual_cost",
  priority: "priority",
  note: "note",
  checked: "checked",
};

export const TASK_COLUMNS: Record<string, string> = { done: "done", title: "title", description: "description", offsetDays: "offset_days", phase: "phase" };

/** Zet een gedeeltelijke update om naar kolom → waarde. */
export function toColumns(patch: object, columns: Record<string, string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(columns)) if (k in patch) out[col] = (patch as Record<string, unknown>)[k];
  return out;
}
