import type { Article, Category, PartyType, ProductLink } from "@/lib/types";
import { type Row, toArticle, toCategory, toPartyItem, toPartyTypeBase, toProductLink, toTaskTemplate } from "../mappers";
import { getDb } from "./index";

export function listCategories(): Category[] {
  return (getDb().prepare("SELECT * FROM categories ORDER BY sort_order").all() as Row[]).map(toCategory);
}

export function listArticles(): Article[] {
  return (getDb().prepare("SELECT a.* FROM articles a JOIN categories c ON c.slug = a.category_slug ORDER BY c.sort_order, a.name").all() as Row[]).map(toArticle);
}

export function getArticle(slug: string): Article | null {
  const r = getDb().prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as Row | undefined;
  return r ? toArticle(r) : null;
}

export function listPartyTypes(): PartyType[] {
  return (getDb().prepare("SELECT * FROM party_types ORDER BY sort_order").all() as Row[]).map(toPartyTypeBase);
}

export function getPartyType(slug: string): PartyType | null {
  const db = getDb();
  const r = db.prepare("SELECT * FROM party_types WHERE slug = ?").get(slug) as Row | undefined;
  if (!r) return null;
  const p = toPartyTypeBase(r);
  p.items = (db.prepare("SELECT * FROM party_type_items WHERE party_slug = ? ORDER BY sort").all(slug) as Row[]).map(toPartyItem);
  p.tasks = (db.prepare("SELECT * FROM task_templates WHERE party_slug = ? ORDER BY offset_days").all(slug) as Row[]).map(toTaskTemplate);
  return p;
}

/** Actieve productlinks (Bol.com, Amazon, …), beheerd in de tabel product_links. */
export function listProductLinks(): ProductLink[] {
  return (getDb().prepare("SELECT * FROM product_links WHERE active = 1 ORDER BY article_slug, sort, id").all() as Row[]).map(toProductLink);
}

/** Nieuwe productlink (vanaf /beheer). */
export function addProductLink(l: { articleSlug: string; provider: string; label: string; url: string; imageUrl: string | null }): void {
  getDb()
    .prepare("INSERT INTO product_links (article_slug, provider, label, url, image_url, affiliate, active, sort) VALUES (?, ?, ?, ?, ?, 1, 1, 0)")
    .run(l.articleSlug, l.provider, l.label, l.url, l.imageUrl);
}

/** Productlink verbergen (niet wissen: de regel blijft bewaard en kan weer aan). */
export function hideProductLink(id: number): void {
  getDb().prepare("UPDATE product_links SET active = 0 WHERE id = ?").run(id);
}
