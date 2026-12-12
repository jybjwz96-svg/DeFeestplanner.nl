import crypto from "node:crypto";
import { usingSupabase } from "./backend";

/**
 * Opslag voor het (niet verplichte) account en alles wat daarbij hoort:
 * accounts, Mijn mensen (verjaardagen + cadeau-geheugen), favorieten, terugblik en de fotomuur.
 * Werkt met Supabase (productie) en met de lokale SQLite-database (ontwikkelen/testen).
 */

export interface Account {
  id: string;
  email: string;
  name: string;
  newsletter: boolean;
  newsletterAt: string | null;
  createdAt: string;
}

export interface GiftIdea {
  id: string;
  text: string;
  /** Jaar waarin het al gegeven is (null = nog een idee). */
  givenYear: number | null;
}

export interface Person {
  id: string;
  name: string;
  relation: string;
  birthDay: number | null;
  birthMonth: number | null;
  birthYear: number | null;
  notes: string;
  ideas: GiftIdea[];
}
export type PersonInput = Omit<Person, "id">;

export interface Favorite {
  path: string;
  title: string;
  kind: string;
  createdAt: string;
}

export interface Review {
  rating: number | null;
  good: string;
  better: string;
  /** Bijzonderheden en herinneringen voor het archief (optioneel). */
  notes?: string;
  /** Door de organisator als afgerond gemarkeerd (komt in het feestarchief). */
  finished?: boolean;
}

export interface PhotoWall {
  planId: string;
  token: string;
  open: boolean;
  createdAt: string;
}

export interface Photo {
  id: string;
  planId: string;
  path: string;
  guestName: string;
  bytes: number;
  width: number;
  height: number;
  createdAt: string;
}

export const MAX_PEOPLE = 200;
export const MAX_FAVORITES = 300;

type Row = Record<string, unknown>;
const now = () => new Date().toISOString();
const str = (v: unknown) => (v == null ? "" : String(v));
const numOrNull = (v: unknown) => (v == null || v === "" ? null : Number(v));
const bool = (v: unknown) => v === true || v === 1 || v === "1" || v === "true";
const parseJson = <T>(v: unknown, fallback: T): T => {
  if (v == null) return fallback;
  if (typeof v !== "string") return v as T;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
};

const toAccount = (r: Row): Account => ({
  id: str(r.id),
  email: str(r.email),
  name: str(r.name),
  newsletter: bool(r.newsletter),
  newsletterAt: r.newsletter_at ? str(r.newsletter_at) : null,
  createdAt: str(r.created_at),
});
const toPerson = (r: Row): Person => ({
  id: str(r.id),
  name: str(r.name),
  relation: str(r.relation),
  birthDay: numOrNull(r.birth_day),
  birthMonth: numOrNull(r.birth_month),
  birthYear: numOrNull(r.birth_year),
  notes: str(r.notes),
  ideas: parseJson<GiftIdea[]>(r.ideas, []),
});
const toFavorite = (r: Row): Favorite => ({ path: str(r.path), title: str(r.title), kind: str(r.kind), createdAt: str(r.created_at) });
const toWall = (r: Row): PhotoWall => ({ planId: str(r.plan_id), token: str(r.token), open: bool(r.open), createdAt: str(r.created_at) });
const toPhoto = (r: Row): Photo => ({
  id: str(r.id),
  planId: str(r.plan_id),
  path: str(r.path),
  guestName: str(r.guest_name),
  bytes: Number(r.bytes ?? 0),
  width: Number(r.width ?? 0),
  height: Number(r.height ?? 0),
  createdAt: str(r.created_at),
});

async function sb() {
  const { supabase, check } = await import("./supabase/client");
  return { db: supabase(), check };
}
async function lite() {
  const { getDb } = await import("./sqlite/index");
  return getDb();
}

/* ---------------- Accounts ---------------- */

export async function findAccountBySub(sub: string): Promise<Account | null> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("accounts").select("*").eq("google_sub", sub).maybeSingle(), "account lezen") as Row | null;
    return r ? toAccount(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM accounts WHERE google_sub = ?").get(sub) as Row | undefined;
  return r ? toAccount(r) : null;
}

export async function getAccount(id: string): Promise<Account | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("accounts").select("*").eq("id", id).maybeSingle(), "account lezen") as Row | null;
    return r ? toAccount(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM accounts WHERE id = ?").get(id) as Row | undefined;
  return r ? toAccount(r) : null;
}

export async function createAccount(a: { id: string; sub: string; email: string; name: string; newsletter: boolean }): Promise<Account> {
  const ts = now();
  const row = { id: a.id, google_sub: a.sub, email: a.email.slice(0, 200), name: a.name.slice(0, 80), newsletter: a.newsletter, newsletter_at: a.newsletter ? ts : null, created_at: ts, last_login_at: ts };
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toAccount(check(await db.from("accounts").insert(row).select().single(), "account aanmaken") as Row);
  }
  (await lite())
    .prepare("INSERT INTO accounts (id, google_sub, email, name, newsletter, newsletter_at, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(row.id, row.google_sub, row.email, row.name, row.newsletter ? 1 : 0, row.newsletter_at, ts, ts);
  return (await getAccount(a.id))!;
}

/** Na inloggen: naam/e-mail bijwerken. Nieuwsbrief alleen AAN zetten als iemand dat bij het inloggen aanvinkte. */
export async function touchAccount(id: string, p: { email: string; name: string; newsletterOptIn: boolean }): Promise<void> {
  const ts = now();
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("accounts").update({ email: p.email.slice(0, 200), name: p.name.slice(0, 80), last_login_at: ts }).eq("id", id), "account bijwerken");
  } else {
    (await lite()).prepare("UPDATE accounts SET email = ?, name = ?, last_login_at = ? WHERE id = ?").run(p.email.slice(0, 200), p.name.slice(0, 80), ts, id);
  }
  if (p.newsletterOptIn) {
    const acc = await getAccount(id);
    if (acc && !acc.newsletter) await setNewsletter(id, true);
  }
}

export async function setNewsletter(id: string, on: boolean): Promise<void> {
  const at = on ? now() : null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("accounts").update({ newsletter: on, newsletter_at: at }).eq("id", id), "nieuwsbrief bijwerken");
    return;
  }
  (await lite()).prepare("UPDATE accounts SET newsletter = ?, newsletter_at = ? WHERE id = ?").run(on ? 1 : 0, at, id);
}

/** Account en alles wat alleen bij het account hoort verwijderen (mensen, favorieten). Planningen blijven op het apparaat. */
export async function deleteAccount(id: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("accounts").delete().eq("id", id), "account verwijderen");
    return;
  }
  (await lite()).prepare("DELETE FROM accounts WHERE id = ?").run(id);
}

/** Voor de beheerpagina: aantal accounts en de nieuwsbrief-aanmeldingen. */
export async function accountStats(): Promise<{ accounts: number; newsletter: { email: string; name: string; since: string }[] }> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const c = await db.from("accounts").select("id", { count: "exact", head: true });
    if (c.error) throw new Error(c.error.message);
    const rows = check(await db.from("accounts").select("email, name, newsletter_at").eq("newsletter", true).order("newsletter_at", { ascending: false }).limit(5000), "nieuwsbrief lezen") as Row[];
    return { accounts: c.count ?? 0, newsletter: rows.map((r) => ({ email: str(r.email), name: str(r.name), since: str(r.newsletter_at) })) };
  }
  const db = await lite();
  const n = (db.prepare("SELECT count(*) AS n FROM accounts").get() as { n: number }).n;
  const rows = db.prepare("SELECT email, name, newsletter_at FROM accounts WHERE newsletter = 1 ORDER BY newsletter_at DESC").all() as Row[];
  return { accounts: n, newsletter: rows.map((r) => ({ email: str(r.email), name: str(r.name), since: str(r.newsletter_at) })) };
}

/* ---------------- Mijn mensen ---------------- */

export async function listPeople(accountId: string): Promise<Person[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("account_people").select("*").eq("account_id", accountId).order("name"), "mensen lezen") as Row[]).map(toPerson);
  }
  return ((await lite()).prepare("SELECT * FROM account_people WHERE account_id = ? ORDER BY name COLLATE NOCASE").all(accountId) as Row[]).map(toPerson);
}

const personRow = (p: PersonInput) => ({
  name: p.name,
  relation: p.relation,
  birth_day: p.birthDay,
  birth_month: p.birthMonth,
  birth_year: p.birthYear,
  notes: p.notes,
  ideas: p.ideas,
});

export async function createPerson(accountId: string, p: PersonInput): Promise<Person> {
  const id = crypto.randomUUID();
  const ts = now();
  const row = { id, account_id: accountId, ...personRow(p), created_at: ts, updated_at: ts };
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toPerson(check(await db.from("account_people").insert(row).select().single(), "persoon toevoegen") as Row);
  }
  (await lite())
    .prepare("INSERT INTO account_people (id, account_id, name, relation, birth_day, birth_month, birth_year, notes, ideas, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, accountId, p.name, p.relation, p.birthDay, p.birthMonth, p.birthYear, p.notes, JSON.stringify(p.ideas), ts, ts);
  return { id, ...p };
}

export async function updatePerson(accountId: string, id: string, p: PersonInput): Promise<boolean> {
  const ts = now();
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("account_people").update({ ...personRow(p), updated_at: ts }).eq("id", id).eq("account_id", accountId).select("id"), "persoon bijwerken") as Row[];
    return r.length > 0;
  }
  const res = (await lite())
    .prepare("UPDATE account_people SET name = ?, relation = ?, birth_day = ?, birth_month = ?, birth_year = ?, notes = ?, ideas = ?, updated_at = ? WHERE id = ? AND account_id = ?")
    .run(p.name, p.relation, p.birthDay, p.birthMonth, p.birthYear, p.notes, JSON.stringify(p.ideas), ts, id, accountId);
  return Number(res.changes) > 0;
}

export async function deletePerson(accountId: string, id: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("account_people").delete().eq("id", id).eq("account_id", accountId), "persoon verwijderen");
    return;
  }
  (await lite()).prepare("DELETE FROM account_people WHERE id = ? AND account_id = ?").run(id, accountId);
}

/* ---------------- Favorieten ---------------- */

export async function listFavorites(accountId: string): Promise<Favorite[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("account_favorites").select("*").eq("account_id", accountId).order("created_at", { ascending: false }), "favorieten lezen") as Row[]).map(toFavorite);
  }
  return ((await lite()).prepare("SELECT * FROM account_favorites WHERE account_id = ? ORDER BY created_at DESC").all(accountId) as Row[]).map(toFavorite);
}

/** Zet een favoriet aan of uit. Geeft de nieuwe stand terug. */
export async function setFavorite(accountId: string, f: Omit<Favorite, "createdAt">, on: boolean): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    if (on) check(await db.from("account_favorites").upsert({ account_id: accountId, path: f.path, title: f.title, kind: f.kind, created_at: now() }), "favoriet bewaren");
    else check(await db.from("account_favorites").delete().eq("account_id", accountId).eq("path", f.path), "favoriet weghalen");
    return on;
  }
  const db = await lite();
  if (on) db.prepare("INSERT INTO account_favorites (account_id, path, title, kind, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(account_id, path) DO UPDATE SET title = excluded.title, kind = excluded.kind").run(accountId, f.path, f.title, f.kind, now());
  else db.prepare("DELETE FROM account_favorites WHERE account_id = ? AND path = ?").run(accountId, f.path);
  return on;
}

/* ---------------- Terugblik ---------------- */

export async function getReview(planId: string): Promise<Review | null> {
  let raw: unknown;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("plan_reviews").select("data").eq("plan_id", planId).maybeSingle(), "terugblik lezen") as Row | null;
    raw = r?.data;
  } else {
    raw = ((await lite()).prepare("SELECT data FROM plan_reviews WHERE plan_id = ?").get(planId) as Row | undefined)?.data;
  }
  if (raw == null) return null;
  return toReview(raw);
}

function toReview(raw: unknown): Review {
  const d = parseJson<Partial<Review>>(raw, {});
  return { rating: typeof d.rating === "number" ? d.rating : null, good: str(d.good), better: str(d.better), notes: str(d.notes), finished: d.finished === true };
}

/** Terugblikken van meerdere feesten (voor dashboard, archief en statistieken). */
export async function listReviews(planIds: string[]): Promise<Record<string, Review>> {
  const out: Record<string, Review> = {};
  if (!planIds.length) return out;
  let rows: Row[];
  if (usingSupabase()) {
    const { db, check } = await sb();
    rows = check(await db.from("plan_reviews").select("plan_id, data").in("plan_id", planIds), "terugblikken lezen") as Row[];
  } else {
    rows = (await lite()).prepare(`SELECT plan_id, data FROM plan_reviews WHERE plan_id IN (${planIds.map(() => "?").join(",")})`).all(...planIds) as Row[];
  }
  for (const r of rows) out[str(r.plan_id)] = toReview(r.data);
  return out;
}

export async function setReview(planId: string, review: Review): Promise<void> {
  const ts = now();
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("plan_reviews").upsert({ plan_id: planId, data: review, updated_at: ts }), "terugblik bewaren");
    return;
  }
  (await lite())
    .prepare("INSERT INTO plan_reviews (plan_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(plan_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
    .run(planId, JSON.stringify(review), ts);
}

/* ---------------- Fotomuur ---------------- */

export const wallToken = () => crypto.randomBytes(18).toString("base64url");

export async function getWall(planId: string): Promise<PhotoWall | null> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("photo_walls").select("*").eq("plan_id", planId).maybeSingle(), "fotomuur lezen") as Row | null;
    return r ? toWall(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM photo_walls WHERE plan_id = ?").get(planId) as Row | undefined;
  return r ? toWall(r) : null;
}

export async function getWallByToken(token: string): Promise<PhotoWall | null> {
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(token)) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("photo_walls").select("*").eq("token", token).maybeSingle(), "fotomuur lezen") as Row | null;
    return r ? toWall(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM photo_walls WHERE token = ?").get(token) as Row | undefined;
  return r ? toWall(r) : null;
}

export async function createWall(planId: string): Promise<PhotoWall> {
  const existing = await getWall(planId);
  if (existing) return existing;
  const row = { plan_id: planId, token: wallToken(), open: true, created_at: now() };
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toWall(check(await db.from("photo_walls").insert(row).select().single(), "fotomuur aanmaken") as Row);
  }
  (await lite()).prepare("INSERT INTO photo_walls (plan_id, token, open, created_at) VALUES (?, ?, 1, ?)").run(planId, row.token, row.created_at);
  return toWall(row);
}

export async function setWallOpen(planId: string, open: boolean): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("photo_walls").update({ open }).eq("plan_id", planId), "fotomuur bijwerken");
    return;
  }
  (await lite()).prepare("UPDATE photo_walls SET open = ? WHERE plan_id = ?").run(open ? 1 : 0, planId);
}

/** Nieuwe geheime link (oude QR-code werkt dan niet meer). */
export async function renewWallToken(planId: string): Promise<string> {
  const token = wallToken();
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("photo_walls").update({ token }).eq("plan_id", planId), "fotomuur bijwerken");
  } else {
    (await lite()).prepare("UPDATE photo_walls SET token = ? WHERE plan_id = ?").run(token, planId);
  }
  return token;
}

export async function countPhotos(planId?: string): Promise<number> {
  if (usingSupabase()) {
    const { db } = await sb();
    let q = db.from("photos").select("id", { count: "exact", head: true });
    if (planId) q = q.eq("plan_id", planId);
    const r = await q;
    if (r.error) throw new Error(r.error.message);
    return r.count ?? 0;
  }
  const db = await lite();
  const r = (planId ? db.prepare("SELECT count(*) AS n FROM photos WHERE plan_id = ?").get(planId) : db.prepare("SELECT count(*) AS n FROM photos").get()) as { n: number };
  return Number(r.n);
}

/** Aantal foto's per feest, voor een lijst planningen. */
export async function photoCounts(planIds: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  if (!planIds.length) return out;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const rows = check(await db.from("photos").select("plan_id").in("plan_id", planIds).limit(10000), "foto's tellen") as Row[];
    for (const r of rows) out[str(r.plan_id)] = (out[str(r.plan_id)] ?? 0) + 1;
    return out;
  }
  const db = await lite();
  const rows = db.prepare(`SELECT plan_id, count(*) AS n FROM photos WHERE plan_id IN (${planIds.map(() => "?").join(",")}) GROUP BY plan_id`).all(...planIds) as Row[];
  for (const r of rows) out[str(r.plan_id)] = Number(r.n);
  return out;
}

export async function listWallsFor(planIds: string[]): Promise<PhotoWall[]> {
  if (!planIds.length) return [];
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("photo_walls").select("*").in("plan_id", planIds), "fotomuren lezen") as Row[]).map(toWall);
  }
  const db = await lite();
  return (db.prepare(`SELECT * FROM photo_walls WHERE plan_id IN (${planIds.map(() => "?").join(",")})`).all(...planIds) as Row[]).map(toWall);
}

export async function addPhoto(p: Omit<Photo, "createdAt">): Promise<Photo> {
  const row = { id: p.id, plan_id: p.planId, path: p.path, guest_name: p.guestName, bytes: p.bytes, width: p.width, height: p.height, created_at: now() };
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("photos").insert(row), "foto bewaren");
  } else {
    (await lite())
      .prepare("INSERT INTO photos (id, plan_id, path, guest_name, bytes, width, height, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(row.id, row.plan_id, row.path, row.guest_name, row.bytes, row.width, row.height, row.created_at);
  }
  return toPhoto(row);
}

export async function listPhotos(planId: string): Promise<Photo[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("photos").select("*").eq("plan_id", planId).order("created_at", { ascending: false }), "foto's lezen") as Row[]).map(toPhoto);
  }
  return ((await lite()).prepare("SELECT * FROM photos WHERE plan_id = ? ORDER BY created_at DESC").all(planId) as Row[]).map(toPhoto);
}

export async function getPhoto(id: string): Promise<Photo | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("photos").select("*").eq("id", id).maybeSingle(), "foto lezen") as Row | null;
    return r ? toPhoto(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM photos WHERE id = ?").get(id) as Row | undefined;
  return r ? toPhoto(r) : null;
}

export async function deletePhotoRows(ids: string[]): Promise<void> {
  if (!ids.length) return;
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("photos").delete().in("id", ids), "foto's verwijderen");
    return;
  }
  (await lite()).prepare(`DELETE FROM photos WHERE id IN (${ids.map(() => "?").join(",")})`).run(...ids);
}

/** Foto's die ouder zijn dan `beforeIso` (om automatisch op te ruimen). */
export async function photosOlderThan(beforeIso: string, limit = 200): Promise<Photo[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("photos").select("*").lt("created_at", beforeIso).limit(limit), "oude foto's lezen") as Row[]).map(toPhoto);
  }
  return ((await lite()).prepare("SELECT * FROM photos WHERE created_at < ? LIMIT ?").all(beforeIso, limit) as Row[]).map(toPhoto);
}

/** Fotomuur weghalen (rijen). De bestanden ruimt de aanroeper op met de teruggegeven paden. */
export async function deleteWallRows(planId: string): Promise<string[]> {
  const photos = await listPhotos(planId);
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("photo_walls").delete().eq("plan_id", planId), "fotomuur verwijderen");
  } else {
    const db = await lite();
    db.prepare("DELETE FROM photos WHERE plan_id = ?").run(planId);
    db.prepare("DELETE FROM photo_walls WHERE plan_id = ?").run(planId);
  }
  return photos.map((p) => p.path);
}
