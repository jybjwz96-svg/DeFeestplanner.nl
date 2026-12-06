import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";
import type { Article, Category, PartyType, ProductLink } from "@/lib/types";
import { catalogHash } from "../seedHash";
import { type Row, toArticle, toCategory, toPartyItem, toPartyTypeBase, toProductLink, toTaskTemplate } from "../mappers";
import { check, supabase } from "./client";

/**
 * Catalogus in Supabase. Bij de eerste aanvraag per serverinstantie wordt
 * gecontroleerd of de catalogus in de database overeenkomt met src/data; zo niet,
 * dan wordt hij bijgewerkt (idempotent via upserts). Daarna wordt de catalogus in
 * het geheugen bewaard, want hij verandert alleen bij een nieuwe deploy.
 */
interface Snapshot {
  categories: Category[];
  articles: Article[];
  parties: PartyType[];
}

let cache: Promise<Snapshot> | null = null;

export async function syncCatalog(force = false): Promise<boolean> {
  const db = supabase();
  const hash = catalogHash();
  if (!force) {
    const meta = check(await db.from("catalog_meta").select("value").eq("key", "seed_hash").maybeSingle(), "catalog_meta lezen");
    if ((meta as Row | null)?.value === hash) return false;
  }

  check(
    await db.from("categories").upsert(CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, icon: c.icon, description: c.description, sort_order: c.sortOrder }))),
    "categorieën",
  );
  check(
    await db.from("articles").upsert(
      ARTICLES.map((a) => ({
        slug: a.slug, name: a.name, description: a.description, category_slug: a.category, unit: a.unit,
        can_buy: a.canBuy, can_rent: a.canRent, image_url: a.imageUrl, icon: a.icon, qty_rule: a.qty, tags: a.tags,
        search_query: a.searchQuery, alt_group: a.altGroup, footprint_m2: a.footprintM2 ?? null,
      })),
    ),
    "artikelen",
  );
  check(
    await db.from("party_types").upsert(
      PARTY_TYPES.map((p) => ({
        slug: p.slug, name: p.name, tagline: p.tagline, description: p.description, icon: p.icon, image_url: p.imageUrl,
        theme: p.theme, default_guests: p.defaultGuests, default_location: p.defaultLocation,
        styles: p.styles, highlights: p.highlights, inspiration: p.inspiration, sort_order: p.sortOrder,
      })),
    ),
    "feesttypes",
  );

  // Koppelingen en taken per feesttype vervangen
  const slugs = PARTY_TYPES.map((p) => p.slug);
  check(await db.from("party_type_items").delete().in("party_slug", slugs), "feestartikelen wissen");
  check(await db.from("task_templates").delete().in("party_slug", slugs), "taaksjablonen wissen");
  check(
    await db.from("party_type_items").upsert(
      PARTY_TYPES.flatMap((p) =>
        p.items.map((i, idx) => ({ party_slug: p.slug, article_slug: i.article, priority: i.priority, condition: i.when ?? null, qty_rule: i.qty ?? null, note: i.note ?? null, sort: idx })),
      ),
    ),
    "feestartikelen",
  );
  check(
    await db.from("task_templates").upsert(
      PARTY_TYPES.flatMap((p) =>
        p.tasks.map((t) => ({
          party_slug: p.slug, title: t.title, phase: t.phase, offset_days: t.offsetDays, description: t.description ?? null,
          rules: { ifArticles: t.ifArticles ?? null, ifRenting: t.ifRenting ?? null, when: t.when ?? null },
        })),
      ),
    ),
    "taaksjablonen",
  );

  // Wat niet meer in src/data staat opruimen
  const list = (xs: string[]) => `(${xs.map((x) => `"${x}"`).join(",")})`;
  check(await db.from("party_types").delete().not("slug", "in", list(slugs)), "oude feesttypes");
  check(await db.from("articles").delete().not("slug", "in", list(ARTICLES.map((a) => a.slug))), "oude artikelen");
  check(await db.from("categories").delete().not("slug", "in", list(CATEGORIES.map((c) => c.slug))), "oude categorieën");

  check(await db.from("catalog_meta").upsert({ key: "seed_hash", value: hash }), "catalog_meta schrijven");
  return true;
}

async function load(): Promise<Snapshot> {
  await syncCatalog();
  const db = supabase();
  const [cats, arts, pts, items, tasks] = await Promise.all([
    db.from("categories").select("*").order("sort_order"),
    db.from("articles").select("*").order("name"),
    db.from("party_types").select("*").order("sort_order"),
    db.from("party_type_items").select("*").order("sort"),
    db.from("task_templates").select("*").order("offset_days"),
  ]);
  const categories = (check(cats, "categorieën") as Row[]).map(toCategory);
  const order = new Map(categories.map((c) => [c.slug, c.sortOrder]));
  const articles = (check(arts, "artikelen") as Row[]).map(toArticle).sort((a, b) => (order.get(a.category) ?? 0) - (order.get(b.category) ?? 0) || a.name.localeCompare(b.name, "nl"));
  const itemRows = check(items, "feestartikelen") as Row[];
  const taskRows = check(tasks, "taaksjablonen") as Row[];
  const parties = (check(pts, "feesttypes") as Row[]).map((r) => {
    const p = toPartyTypeBase(r);
    p.items = itemRows.filter((i) => i.party_slug === p.slug).map(toPartyItem);
    p.tasks = taskRows.filter((t) => t.party_slug === p.slug).map(toTaskTemplate);
    return p;
  });
  return { categories, articles, parties };
}

function snapshot(): Promise<Snapshot> {
  if (!cache) {
    cache = load().catch((e) => {
      cache = null; // volgende aanvraag opnieuw proberen
      throw e;
    });
  }
  return cache;
}

export async function listCategories() {
  return (await snapshot()).categories;
}
export async function listArticles() {
  return (await snapshot()).articles;
}
export async function getArticle(slug: string) {
  return (await snapshot()).articles.find((a) => a.slug === slug) ?? null;
}
export async function listPartyTypes() {
  return (await snapshot()).parties.map((p) => ({ ...p, items: [], tasks: [] }));
}
export async function getPartyType(slug: string) {
  return (await snapshot()).parties.find((p) => p.slug === slug) ?? null;
}

/** Actieve productlinks; die beheer je in de tabel product_links (niet gecachet, zodat wijzigingen direct zichtbaar zijn). */
export async function listProductLinks(): Promise<ProductLink[]> {
  const rows = check(await supabase().from("product_links").select("*").eq("active", true).order("article_slug").order("sort").order("id"), "productlinks") as Row[];
  return rows.map(toProductLink);
}

/** Nieuwe productlink (vanaf /beheer). */
export async function addProductLink(l: { articleSlug: string; provider: string; label: string; url: string; imageUrl: string | null }): Promise<void> {
  check(await supabase().from("product_links").insert({ article_slug: l.articleSlug, provider: l.provider, label: l.label, url: l.url, image_url: l.imageUrl, affiliate: true, active: true, sort: 0 }), "productlink toevoegen");
}

/** Productlink verbergen (niet wissen: de regel blijft bewaard en kan weer aan). */
export async function hideProductLink(id: number): Promise<void> {
  check(await supabase().from("product_links").update({ active: false }).eq("id", id), "productlink verbergen");
}
