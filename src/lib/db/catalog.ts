import type { Article, Category, PartyType, TaskTemplate } from "@/lib/types";
import { getDb } from "./index";

type Row = Record<string, unknown>;
const j = <T>(v: unknown, fallback: T): T => (typeof v === "string" && v ? (JSON.parse(v) as T) : fallback);

function toArticle(r: Row): Article {
  return {
    slug: r.slug as string,
    name: r.name as string,
    description: r.description as string,
    category: r.category_slug as string,
    unit: r.unit as Article["unit"],
    buyPrice: (r.buy_price as number | null) ?? null,
    rentPrice: (r.rent_price as number | null) ?? null,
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

export function listCategories(): Category[] {
  return (getDb().prepare("SELECT * FROM categories ORDER BY sort_order").all() as Row[]).map((r) => ({
    slug: r.slug as string,
    name: r.name as string,
    icon: r.icon as string,
    description: r.description as string,
    sortOrder: r.sort_order as number,
  }));
}

export function listArticles(): Article[] {
  return (getDb().prepare("SELECT a.* FROM articles a JOIN categories c ON c.slug = a.category_slug ORDER BY c.sort_order, a.name").all() as Row[]).map(toArticle);
}

export function getArticle(slug: string): Article | null {
  const r = getDb().prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as Row | undefined;
  return r ? toArticle(r) : null;
}

function hydratePartyType(r: Row, withDetails: boolean): PartyType {
  const db = getDb();
  const base: PartyType = {
    slug: r.slug as string,
    name: r.name as string,
    tagline: r.tagline as string,
    description: r.description as string,
    icon: r.icon as string,
    imageUrl: (r.image_url as string | null) ?? null,
    theme: j(r.theme, { from: "#eee", to: "#ddd", accent: "#999" }),
    defaultGuests: r.default_guests as number,
    defaultLocation: r.default_location as PartyType["defaultLocation"],
    budgetPerGuest: r.budget_per_guest as number,
    styles: j(r.styles, []),
    highlights: j(r.highlights, []),
    inspiration: j(r.inspiration, []),
    items: [],
    tasks: [],
    sortOrder: r.sort_order as number,
  };
  if (!withDetails) return base;
  base.items = (db.prepare("SELECT * FROM party_type_items WHERE party_slug = ? ORDER BY sort").all(base.slug) as Row[]).map((i) => ({
    article: i.article_slug as string,
    priority: i.priority as PartyType["items"][number]["priority"],
    when: j(i.condition, undefined),
    qty: j(i.qty_rule, undefined),
    note: (i.note as string | null) ?? undefined,
  }));
  base.tasks = (db.prepare("SELECT * FROM task_templates WHERE party_slug = ? ORDER BY offset_days").all(base.slug) as Row[]).map((t) => {
    const rules = j<Partial<TaskTemplate>>(t.rules, {});
    return {
      phase: t.phase as TaskTemplate["phase"],
      offsetDays: t.offset_days as number,
      title: t.title as string,
      description: (t.description as string | null) ?? undefined,
      ifArticles: rules.ifArticles,
      ifRenting: rules.ifRenting,
      when: rules.when,
    };
  });
  return base;
}

export function listPartyTypes(): PartyType[] {
  return (getDb().prepare("SELECT * FROM party_types ORDER BY sort_order").all() as Row[]).map((r) => hydratePartyType(r, false));
}

export function getPartyType(slug: string): PartyType | null {
  const r = getDb().prepare("SELECT * FROM party_types WHERE slug = ?").get(slug) as Row | undefined;
  return r ? hydratePartyType(r, true) : null;
}
