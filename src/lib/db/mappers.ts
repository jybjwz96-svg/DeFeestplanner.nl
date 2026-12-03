import type { Article, Category, PartyItem, PartyType, Plan, PlanItem, PlanTask, ProductLink, TaskTemplate } from "@/lib/types";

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
    canBuy: !!r.can_buy,
    canRent: !!r.can_rent,
    imageUrl: (r.image_url as string | null) ?? null,
    icon: r.icon as string,
    qty: j(r.qty_rule, { base: 1, perGuest: 0 }),
    tags: j(r.tags, [] as string[]),
    searchQuery: (r.search_query as string) || (r.name as string),
    altGroup: (r.alt_group as string | null) ?? null,
    ...(r.footprint_m2 ? { footprintM2: num(r.footprint_m2) } : {}),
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
    editToken: (r.edit_token as string | null) ?? null,
    partyType: (r.party_slug as string | null) ?? null,
    name: r.name as string,
    description: (r.description as string) ?? "",
    date: (r.date as string | null) ?? null,
    guests: num(r.guests),
    location: r.location as Plan["location"],
    areaM2: numOrNull(r.area_m2),
    style: (r.style as string) ?? "",
    wishes: (r.wishes as string) ?? "",
    organizer: (r.organizer as string | null | undefined) ?? "",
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
    qtyManual: !!r.qty_manual,
    status: (r.status as PlanItem["status"]) ?? "regelen",
    priority: r.priority as PlanItem["priority"],
    note: (r.note as string) ?? "",
    source: r.source as PlanItem["source"],
    done: !!r.done,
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
    assignee: (r.assignee as string) ?? "",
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
  areaM2: "area_m2",
  style: "style",
  wishes: "wishes",
};

export const ITEM_COLUMNS: Record<string, string> = {
  name: "name",
  category: "category",
  qty: "qty",
  unit: "unit",
  qtyManual: "qty_manual",
  status: "status",
  done: "done",
  priority: "priority",
  note: "note",
};

export const TASK_COLUMNS: Record<string, string> = { done: "done", title: "title", description: "description", offsetDays: "offset_days", phase: "phase", assignee: "assignee" };

/** Zet een gedeeltelijke update om naar kolom → waarde. */
export function toColumns(patch: object, columns: Record<string, string>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, col] of Object.entries(columns)) if (k in patch) out[col] = (patch as Record<string, unknown>)[k];
  return out;
}

export function toProductLink(r: Row): ProductLink {
  return {
    id: num(r.id),
    articleSlug: r.article_slug as string,
    provider: r.provider as string,
    label: (r.label as string) || "",
    url: r.url as string,
    imageUrl: (r.image_url as string | null) ?? null,
    affiliate: !!r.affiliate,
    sort: num(r.sort ?? 0),
  };
}
