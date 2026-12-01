import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";

/**
 * SQLite-database (ingebouwde node:sqlite, geen native build nodig).
 *
 * - Catalogustabellen (categories, articles, party_types, party_type_items, task_templates)
 *   worden gevuld vanuit src/data en automatisch ververst als die bronbestanden wijzigen.
 * - Gebruikerstabellen (plans, plan_items, plan_tasks, plan_categories) blijven altijd bewaard.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS categories (
  slug TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL, description TEXT NOT NULL, sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS articles (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category_slug TEXT NOT NULL REFERENCES categories(slug),
  unit TEXT NOT NULL,
  buy_price REAL,
  rent_price REAL,
  price_status TEXT NOT NULL CHECK (price_status IN ('indicatief','geverifieerd')),
  supplier_name TEXT,
  supplier_url TEXT,
  image_url TEXT,
  icon TEXT NOT NULL,
  qty_rule TEXT NOT NULL,
  tags TEXT NOT NULL,
  alt_group TEXT,
  tier TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS party_types (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  image_url TEXT,
  theme TEXT NOT NULL,
  default_guests INTEGER NOT NULL,
  default_location TEXT NOT NULL,
  budget_per_guest REAL NOT NULL,
  styles TEXT NOT NULL,
  highlights TEXT NOT NULL,
  inspiration TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS party_type_items (
  party_slug TEXT NOT NULL REFERENCES party_types(slug) ON DELETE CASCADE,
  article_slug TEXT NOT NULL REFERENCES articles(slug),
  priority TEXT NOT NULL,
  condition TEXT,
  qty_rule TEXT,
  note TEXT,
  sort INTEGER NOT NULL,
  PRIMARY KEY (party_slug, article_slug)
);

CREATE TABLE IF NOT EXISTS task_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  party_slug TEXT REFERENCES party_types(slug) ON DELETE CASCADE,
  phase TEXT NOT NULL,
  offset_days INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  rules TEXT
);

CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  share_token TEXT NOT NULL UNIQUE,
  party_slug TEXT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  date TEXT,
  guests INTEGER NOT NULL,
  location TEXT NOT NULL,
  budget REAL NOT NULL,
  style TEXT NOT NULL DEFAULT '',
  sourcing TEXT NOT NULL,
  wishes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS plans_owner ON plans(owner_id);

CREATE TABLE IF NOT EXISTS plan_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  article_slug TEXT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  qty REAL NOT NULL,
  unit TEXT NOT NULL,
  acquisition TEXT NOT NULL,
  unit_price REAL NOT NULL,
  actual_cost REAL,
  priority TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL,
  checked INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS plan_items_plan ON plan_items(plan_id);

CREATE TABLE IF NOT EXISTS plan_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  phase TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  offset_days INTEGER NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_tasks_plan ON plan_tasks(plan_id);

CREATE TABLE IF NOT EXISTS plan_categories (
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  PRIMARY KEY (plan_id, name)
);
`;

function seedHash(): string {
  const s = JSON.stringify([CATEGORIES, ARTICLES, PARTY_TYPES]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${s.length}-${(h >>> 0).toString(16)}`;
}

export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

function seedCatalog(db: DatabaseSync) {
  const hash = seedHash();
  const current = db.prepare("SELECT value FROM meta WHERE key = 'seed_hash'").get() as { value: string } | undefined;
  if (current?.value === hash) return;

  transaction(db, () => {
    db.exec("DELETE FROM task_templates; DELETE FROM party_type_items; DELETE FROM party_types; DELETE FROM articles; DELETE FROM categories;");
    const cat = db.prepare("INSERT INTO categories (slug, name, icon, description, sort_order) VALUES (?, ?, ?, ?, ?)");
    for (const c of CATEGORIES) cat.run(c.slug, c.name, c.icon, c.description, c.sortOrder);

    const art = db.prepare(
      `INSERT INTO articles (slug, name, description, category_slug, unit, buy_price, rent_price, price_status, supplier_name, supplier_url, image_url, icon, qty_rule, tags, alt_group, tier)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const a of ARTICLES) {
      art.run(a.slug, a.name, a.description, a.category, a.unit, a.buyPrice, a.rentPrice, a.priceStatus, a.supplierName, a.supplierUrl, a.imageUrl, a.icon, JSON.stringify(a.qty), JSON.stringify(a.tags), a.altGroup, a.tier);
    }

    const pt = db.prepare(
      `INSERT INTO party_types (slug, name, tagline, description, icon, image_url, theme, default_guests, default_location, budget_per_guest, styles, highlights, inspiration, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const pti = db.prepare("INSERT INTO party_type_items (party_slug, article_slug, priority, condition, qty_rule, note, sort) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const tt = db.prepare("INSERT INTO task_templates (party_slug, phase, offset_days, title, description, rules) VALUES (?, ?, ?, ?, ?, ?)");
    for (const p of PARTY_TYPES) {
      pt.run(p.slug, p.name, p.tagline, p.description, p.icon, p.imageUrl, JSON.stringify(p.theme), p.defaultGuests, p.defaultLocation, p.budgetPerGuest, JSON.stringify(p.styles), JSON.stringify(p.highlights), JSON.stringify(p.inspiration), p.sortOrder);
      p.items.forEach((i, idx) => pti.run(p.slug, i.article, i.priority, i.when ? JSON.stringify(i.when) : null, i.qty ? JSON.stringify(i.qty) : null, i.note ?? null, idx));
      for (const t of p.tasks) {
        tt.run(p.slug, t.phase, t.offsetDays, t.title, t.description ?? null, JSON.stringify({ ifArticles: t.ifArticles, ifRenting: t.ifRenting, when: t.when }));
      }
    }
    db.prepare("INSERT INTO meta (key, value) VALUES ('seed_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(hash);
  });
}

export function openDatabase(file: string): DatabaseSync {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");
  db.exec(SCHEMA);
  seedCatalog(db);
  return db;
}

const g = globalThis as unknown as { __feestDb?: DatabaseSync };

export function getDb(): DatabaseSync {
  if (!g.__feestDb) {
    const file = process.env.FEESTPLANNER_DB || path.join(process.cwd(), "data", "feestplanner.db");
    g.__feestDb = openDatabase(file);
  }
  return g.__feestDb;
}

/** Alleen voor tests: gebruik een eigen (in-memory) database. */
export function setDbForTests(db: DatabaseSync) {
  g.__feestDb = db;
}
