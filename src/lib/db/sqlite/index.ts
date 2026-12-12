import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";
import { catalogHash } from "../seedHash";

/**
 * Lokale SQLite-database (ingebouwde node:sqlite) voor ontwikkelen en testen.
 * In productie wordt Supabase gebruikt (zie ../supabase). Het schema is gelijk.
 *
 * Schemaversie 2: geen prijzen meer; artikelstatussen, helpers en productlinks.
 * Oudere lokale databases (versie 1) worden automatisch opnieuw opgebouwd.
 */
const SCHEMA_VERSION = 2;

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
  can_buy INTEGER NOT NULL DEFAULT 1,
  can_rent INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  icon TEXT NOT NULL,
  qty_rule TEXT NOT NULL,
  tags TEXT NOT NULL,
  search_query TEXT NOT NULL,
  alt_group TEXT,
  footprint_m2 REAL
);

CREATE TABLE IF NOT EXISTS product_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_slug TEXT NOT NULL REFERENCES articles(slug) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  image_url TEXT,
  affiliate INTEGER NOT NULL DEFAULT 1,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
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
  styles TEXT NOT NULL,
  highlights TEXT NOT NULL,
  inspiration TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS party_type_items (
  party_slug TEXT NOT NULL REFERENCES party_types(slug) ON DELETE CASCADE,
  article_slug TEXT NOT NULL REFERENCES articles(slug) ON DELETE CASCADE,
  priority TEXT NOT NULL,
  condition TEXT,
  qty_rule TEXT,
  note TEXT,
  sort INTEGER NOT NULL,
  PRIMARY KEY (party_slug, article_slug)
);

CREATE TABLE IF NOT EXISTS task_templates (
  party_slug TEXT NOT NULL REFERENCES party_types(slug) ON DELETE CASCADE,
  title TEXT NOT NULL,
  phase TEXT NOT NULL,
  offset_days INTEGER NOT NULL,
  description TEXT,
  rules TEXT,
  PRIMARY KEY (party_slug, title)
);

CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  share_token TEXT NOT NULL UNIQUE,
  edit_token TEXT UNIQUE,
  party_slug TEXT,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  date TEXT,
  guests INTEGER NOT NULL,
  location TEXT NOT NULL,
  area_m2 REAL,
  style TEXT NOT NULL DEFAULT '',
  wishes TEXT NOT NULL DEFAULT '',
  organizer TEXT NOT NULL DEFAULT '',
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
  qty_manual INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'regelen',
  done INTEGER NOT NULL DEFAULT 0,
  priority TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS plan_items_plan ON plan_items(plan_id);

CREATE TABLE IF NOT EXISTS plan_budgets (
  plan_id TEXT PRIMARY KEY REFERENCES plans(id) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS plan_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  phase TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  offset_days INTEGER NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  assignee TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_tasks_plan ON plan_tasks(plan_id);

CREATE TABLE IF NOT EXISTS plan_categories (
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  PRIMARY KEY (plan_id, name)
);

CREATE TABLE IF NOT EXISTS wishlists (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  plan_id TEXT REFERENCES plans(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  for_name TEXT NOT NULL DEFAULT '',
  surprise INTEGER NOT NULL DEFAULT 0,
  share_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS wishlists_owner ON wishlists(owner_id);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wishlist_id TEXT NOT NULL REFERENCES wishlists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT,
  note TEXT NOT NULL DEFAULT '',
  qty INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  claimed INTEGER NOT NULL DEFAULT 0,
  claimed_name TEXT NOT NULL DEFAULT '',
  claim_key TEXT,
  claimed_at TEXT
);
CREATE INDEX IF NOT EXISTS wishlist_items_list ON wishlist_items(wishlist_id);

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  newsletter INTEGER NOT NULL DEFAULT 0,
  newsletter_at TEXT,
  created_at TEXT NOT NULL,
  last_login_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS account_people (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relation TEXT NOT NULL DEFAULT '',
  birth_day INTEGER,
  birth_month INTEGER,
  birth_year INTEGER,
  notes TEXT NOT NULL DEFAULT '',
  ideas TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS account_people_account ON account_people(account_id);

CREATE TABLE IF NOT EXISTS account_favorites (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  PRIMARY KEY (account_id, path)
);

CREATE TABLE IF NOT EXISTS plan_reviews (
  plan_id TEXT PRIMARY KEY REFERENCES plans(id) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS account_reminders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  plan_id TEXT REFERENCES plans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'overig',
  date TEXT NOT NULL,
  time TEXT NOT NULL DEFAULT '',
  alert_days INTEGER NOT NULL DEFAULT 1,
  done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS account_reminders_account ON account_reminders(account_id, date);

CREATE TABLE IF NOT EXISTS account_wishes (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  plan_id TEXT REFERENCES plans(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  url TEXT,
  image_url TEXT,
  note TEXT NOT NULL DEFAULT '',
  bought INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS account_wishes_account ON account_wishes(account_id);

CREATE TABLE IF NOT EXISTS party_pages (
  plan_id TEXT PRIMARY KEY REFERENCES plans(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  published INTEGER NOT NULL DEFAULT 1,
  data TEXT NOT NULL DEFAULT '{}',
  cover_path TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS photo_walls (
  plan_id TEXT PRIMARY KEY REFERENCES plans(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  open INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL REFERENCES photo_walls(plan_id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  guest_name TEXT NOT NULL DEFAULT '',
  bytes INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 0,
  height INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS photos_plan ON photos(plan_id, created_at);

CREATE TABLE IF NOT EXISTS account_profiles (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  birth_day INTEGER,
  birth_month INTEGER,
  birth_year INTEGER,
  about TEXT NOT NULL DEFAULT '',
  favorite_party TEXT NOT NULL DEFAULT '',
  share_city INTEGER NOT NULL DEFAULT 0,
  share_birthday INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS friend_invites (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS account_friends (
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  friend_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (account_id, friend_id)
);

CREATE TABLE IF NOT EXISTS plan_members (
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (plan_id, account_id)
);
CREATE INDEX IF NOT EXISTS plan_members_account ON plan_members(account_id);

CREATE TABLE IF NOT EXISTS plan_messages (
  id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_messages_plan ON plan_messages(plan_id, created_at);

CREATE TABLE IF NOT EXISTS device_links (
  owner_id TEXT PRIMARY KEY,
  version INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS error_log (
  key TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  message TEXT NOT NULL,
  stack TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL,
  browser TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 1,
  first_seen TEXT NOT NULL,
  last_seen TEXT NOT NULL
);
`;

const ALL_TABLES = ["error_log", "device_links", "plan_messages", "plan_members", "account_friends", "friend_invites", "account_profiles", "photos", "photo_walls", "party_pages", "account_wishes", "account_reminders", "plan_reviews", "account_favorites", "account_people", "accounts", "wishlist_items", "wishlists", "plan_categories", "plan_tasks", "plan_items", "plans", "task_templates", "party_type_items", "party_types", "product_links", "articles", "categories", "meta"];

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
  const hash = catalogHash();
  const current = db.prepare("SELECT value FROM meta WHERE key = 'seed_hash'").get() as { value: string } | undefined;
  if (current?.value === hash) return;

  transaction(db, () => {
    // product_links blijven staan (beheerd in de database); alleen links naar verdwenen artikelen vervallen
    db.exec("DELETE FROM task_templates; DELETE FROM party_type_items; DELETE FROM party_types;");
    const cat = db.prepare(
      "INSERT INTO categories (slug, name, icon, description, sort_order) VALUES (?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name=excluded.name, icon=excluded.icon, description=excluded.description, sort_order=excluded.sort_order",
    );
    for (const c of CATEGORIES) cat.run(c.slug, c.name, c.icon, c.description, c.sortOrder);

    const art = db.prepare(
      `INSERT INTO articles (slug, name, description, category_slug, unit, can_buy, can_rent, image_url, icon, qty_rule, tags, search_query, alt_group, footprint_m2)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(slug) DO UPDATE SET name=excluded.name, description=excluded.description, category_slug=excluded.category_slug, unit=excluded.unit,
         can_buy=excluded.can_buy, can_rent=excluded.can_rent, image_url=excluded.image_url, icon=excluded.icon, qty_rule=excluded.qty_rule,
         tags=excluded.tags, search_query=excluded.search_query, alt_group=excluded.alt_group, footprint_m2=excluded.footprint_m2`,
    );
    for (const a of ARTICLES) {
      art.run(a.slug, a.name, a.description, a.category, a.unit, a.canBuy ? 1 : 0, a.canRent ? 1 : 0, a.imageUrl, a.icon, JSON.stringify(a.qty), JSON.stringify(a.tags), a.searchQuery, a.altGroup, a.footprintM2 ?? null);
    }
    const keep = ARTICLES.map((a) => a.slug);
    db.prepare(`DELETE FROM articles WHERE slug NOT IN (${keep.map(() => "?").join(",")})`).run(...keep);
    const keepCats = CATEGORIES.map((c) => c.slug);
    db.prepare(`DELETE FROM categories WHERE slug NOT IN (${keepCats.map(() => "?").join(",")})`).run(...keepCats);

    const pt = db.prepare(
      `INSERT INTO party_types (slug, name, tagline, description, icon, image_url, theme, default_guests, default_location, styles, highlights, inspiration, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const pti = db.prepare("INSERT INTO party_type_items (party_slug, article_slug, priority, condition, qty_rule, note, sort) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const tt = db.prepare("INSERT OR REPLACE INTO task_templates (party_slug, title, phase, offset_days, description, rules) VALUES (?, ?, ?, ?, ?, ?)");
    for (const p of PARTY_TYPES) {
      pt.run(p.slug, p.name, p.tagline, p.description, p.icon, p.imageUrl, JSON.stringify(p.theme), p.defaultGuests, p.defaultLocation, JSON.stringify(p.styles), JSON.stringify(p.highlights), JSON.stringify(p.inspiration), p.sortOrder);
      p.items.forEach((i, idx) => pti.run(p.slug, i.article, i.priority, i.when ? JSON.stringify(i.when) : null, i.qty ? JSON.stringify(i.qty) : null, i.note ?? null, idx));
      for (const t of p.tasks) tt.run(p.slug, t.title, t.phase, t.offsetDays, t.description ?? null, JSON.stringify({ ifArticles: t.ifArticles, ifRenting: t.ifRenting, when: t.when }));
    }
    db.prepare("INSERT INTO meta (key, value) VALUES ('seed_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(hash);
  });
}

export function openDatabase(file: string): DatabaseSync {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;");
  const version = (db.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
  const hasTables = !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='plans'").get();
  if (hasTables && version < SCHEMA_VERSION) {
    // Lokale ontwikkeldatabase met een oud schema (met prijzen): opnieuw opbouwen
    console.warn(`[db] Lokale database heeft schemaversie ${version}; wordt opnieuw opgebouwd naar versie ${SCHEMA_VERSION}.`);
    db.exec("PRAGMA foreign_keys = OFF;");
    for (const t of ALL_TABLES) db.exec(`DROP TABLE IF EXISTS ${t};`);
  }
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  // Kolommen die later zijn toegevoegd (bestaande lokale databases bijwerken)
  const planCols = (db.prepare("PRAGMA table_info(plans)").all() as { name: string }[]).map((c) => c.name);
  if (!planCols.includes("organizer")) db.exec("ALTER TABLE plans ADD COLUMN organizer TEXT NOT NULL DEFAULT ''");
  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION};`);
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
