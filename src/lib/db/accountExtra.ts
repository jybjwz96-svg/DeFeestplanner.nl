import crypto from "node:crypto";
import { usingSupabase } from "./backend";

/**
 * Opslag voor de uitbreiding van het account: herinneringen, verlanglijstje en persoonlijke feestpagina.
 * Alles hoort bij één account (account_id) en is alleen voor de eigenaar te bewerken.
 */

export type ReminderKind = "inkopen" | "uitnodigingen" | "reserveren" | "voorbereiden" | "overig";
export interface Reminder {
  id: string;
  planId: string | null;
  title: string;
  kind: ReminderKind;
  date: string; // JJJJ-MM-DD
  time: string; // UU:MM of ""
  /** Hoeveel dagen vooraf je agenda je waarschuwt (0 = op de dag zelf). */
  alertDays: number;
  done: boolean;
}
export type ReminderInput = Omit<Reminder, "id">;

export interface WishProduct {
  id: string;
  planId: string | null;
  title: string;
  url: string | null;
  imageUrl: string | null;
  note: string;
  bought: boolean;
  createdAt: string;
}
export type WishProductInput = Omit<WishProduct, "id" | "createdAt">;

export interface PartyPageData {
  title: string;
  intro: string;
  time: string;
  endTime: string;
  location: string;
  description: string;
  program: { time: string; text: string }[];
  practical: string;
  showRsvp: boolean;
  showWishlist: boolean;
  showPhotoWall: boolean;
  /** Kleurstijl (zie partyPageTheme.ts) en groot plaatje bovenaan als er geen omslagfoto is. */
  theme: string;
  emoji: string;
}
export interface PartyPage {
  planId: string;
  token: string;
  published: boolean;
  data: PartyPageData;
  coverPath: string | null;
  updatedAt: string;
}

export const MAX_REMINDERS = 300;
export const MAX_WISHES = 300;

type Row = Record<string, unknown>;
const now = () => new Date().toISOString();
const str = (v: unknown) => (v == null ? "" : String(v));
const bool = (v: unknown) => v === true || v === 1 || v === "1";
const parseJson = <T>(v: unknown, fallback: T): T => {
  if (v == null) return fallback;
  if (typeof v !== "string") return v as T;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
};
async function sb() {
  const { supabase, check } = await import("./supabase/client");
  return { db: supabase(), check };
}
async function lite() {
  const { getDb } = await import("./sqlite/index");
  return getDb();
}

/* ---------------- Herinneringen ---------------- */

const toReminder = (r: Row): Reminder => ({
  id: str(r.id),
  planId: r.plan_id ? str(r.plan_id) : null,
  title: str(r.title),
  kind: (str(r.kind) || "overig") as ReminderKind,
  date: str(r.date).slice(0, 10),
  time: str(r.time),
  alertDays: Number(r.alert_days ?? 1),
  done: bool(r.done),
});

export async function listReminders(accountId: string): Promise<Reminder[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("account_reminders").select("*").eq("account_id", accountId).order("date").order("time"), "herinneringen lezen") as Row[]).map(toReminder);
  }
  return ((await lite()).prepare("SELECT * FROM account_reminders WHERE account_id = ? ORDER BY date, time").all(accountId) as Row[]).map(toReminder);
}

export async function createReminder(accountId: string, r: ReminderInput): Promise<Reminder> {
  const id = crypto.randomUUID();
  const row = { id, account_id: accountId, plan_id: r.planId, title: r.title, kind: r.kind, date: r.date, time: r.time, alert_days: r.alertDays, done: r.done, created_at: now() };
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toReminder(check(await db.from("account_reminders").insert(row).select().single(), "herinnering bewaren") as Row);
  }
  (await lite())
    .prepare("INSERT INTO account_reminders (id, account_id, plan_id, title, kind, date, time, alert_days, done, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, accountId, r.planId, r.title, r.kind, r.date, r.time, r.alertDays, r.done ? 1 : 0, row.created_at);
  return { id, ...r };
}

export async function updateReminder(accountId: string, id: string, r: ReminderInput): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const rows = check(
      await db.from("account_reminders").update({ plan_id: r.planId, title: r.title, kind: r.kind, date: r.date, time: r.time, alert_days: r.alertDays, done: r.done }).eq("id", id).eq("account_id", accountId).select("id"),
      "herinnering bijwerken",
    ) as Row[];
    return rows.length > 0;
  }
  const res = (await lite())
    .prepare("UPDATE account_reminders SET plan_id = ?, title = ?, kind = ?, date = ?, time = ?, alert_days = ?, done = ? WHERE id = ? AND account_id = ?")
    .run(r.planId, r.title, r.kind, r.date, r.time, r.alertDays, r.done ? 1 : 0, id, accountId);
  return Number(res.changes) > 0;
}

export async function deleteReminder(accountId: string, id: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("account_reminders").delete().eq("id", id).eq("account_id", accountId), "herinnering verwijderen");
    return;
  }
  (await lite()).prepare("DELETE FROM account_reminders WHERE id = ? AND account_id = ?").run(id, accountId);
}

/* ---------------- Verlanglijstje ---------------- */

const toWish = (r: Row): WishProduct => ({
  id: str(r.id),
  planId: r.plan_id ? str(r.plan_id) : null,
  title: str(r.title),
  url: r.url ? str(r.url) : null,
  imageUrl: r.image_url ? str(r.image_url) : null,
  note: str(r.note),
  bought: bool(r.bought),
  createdAt: str(r.created_at),
});

export async function listWishes(accountId: string): Promise<WishProduct[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("account_wishes").select("*").eq("account_id", accountId).order("created_at", { ascending: false }), "verlanglijst lezen") as Row[]).map(toWish);
  }
  return ((await lite()).prepare("SELECT * FROM account_wishes WHERE account_id = ? ORDER BY created_at DESC").all(accountId) as Row[]).map(toWish);
}

export async function createWish(accountId: string, w: WishProductInput): Promise<WishProduct> {
  const id = crypto.randomUUID();
  const ts = now();
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toWish(
      check(
        await db.from("account_wishes").insert({ id, account_id: accountId, plan_id: w.planId, title: w.title, url: w.url, image_url: w.imageUrl, note: w.note, bought: w.bought, created_at: ts }).select().single(),
        "verlanglijst bewaren",
      ) as Row,
    );
  }
  (await lite())
    .prepare("INSERT INTO account_wishes (id, account_id, plan_id, title, url, image_url, note, bought, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(id, accountId, w.planId, w.title, w.url, w.imageUrl, w.note, w.bought ? 1 : 0, ts);
  return { id, ...w, createdAt: ts };
}

export async function updateWish(accountId: string, id: string, w: WishProductInput): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const rows = check(
      await db.from("account_wishes").update({ plan_id: w.planId, title: w.title, url: w.url, image_url: w.imageUrl, note: w.note, bought: w.bought }).eq("id", id).eq("account_id", accountId).select("id"),
      "verlanglijst bijwerken",
    ) as Row[];
    return rows.length > 0;
  }
  const res = (await lite())
    .prepare("UPDATE account_wishes SET plan_id = ?, title = ?, url = ?, image_url = ?, note = ?, bought = ? WHERE id = ? AND account_id = ?")
    .run(w.planId, w.title, w.url, w.imageUrl, w.note, w.bought ? 1 : 0, id, accountId);
  return Number(res.changes) > 0;
}

export async function deleteWish(accountId: string, id: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("account_wishes").delete().eq("id", id).eq("account_id", accountId), "verlanglijst verwijderen");
    return;
  }
  (await lite()).prepare("DELETE FROM account_wishes WHERE id = ? AND account_id = ?").run(id, accountId);
}

/* ---------------- Feestpagina ---------------- */

export const EMPTY_PAGE: PartyPageData = {
  title: "",
  intro: "",
  time: "",
  endTime: "",
  location: "",
  description: "",
  program: [],
  practical: "",
  showRsvp: true,
  showWishlist: true,
  showPhotoWall: false,
  theme: "feest",
  emoji: "🎉",
};

const toPage = (r: Row): PartyPage => ({
  planId: str(r.plan_id),
  token: str(r.token),
  published: bool(r.published),
  data: { ...EMPTY_PAGE, ...parseJson<Partial<PartyPageData>>(r.data, {}) },
  coverPath: r.cover_path ? str(r.cover_path) : null,
  updatedAt: str(r.updated_at),
});

export async function getPartyPage(planId: string): Promise<PartyPage | null> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("party_pages").select("*").eq("plan_id", planId).maybeSingle(), "feestpagina lezen") as Row | null;
    return r ? toPage(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM party_pages WHERE plan_id = ?").get(planId) as Row | undefined;
  return r ? toPage(r) : null;
}

export async function getPartyPageByToken(token: string): Promise<PartyPage | null> {
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(token)) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("party_pages").select("*").eq("token", token).maybeSingle(), "feestpagina lezen") as Row | null;
    return r ? toPage(r) : null;
  }
  const r = (await lite()).prepare("SELECT * FROM party_pages WHERE token = ?").get(token) as Row | undefined;
  return r ? toPage(r) : null;
}

/** Feestpagina bewaren (maakt hem aan als hij nog niet bestaat). */
export async function savePartyPage(planId: string, data: PartyPageData, published: boolean): Promise<PartyPage> {
  const existing = await getPartyPage(planId);
  const ts = now();
  const token = existing?.token ?? crypto.randomBytes(18).toString("base64url");
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("party_pages").upsert({ plan_id: planId, token, published, data, cover_path: existing?.coverPath ?? null, updated_at: ts }), "feestpagina bewaren");
  } else {
    (await lite())
      .prepare("INSERT INTO party_pages (plan_id, token, published, data, cover_path, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(plan_id) DO UPDATE SET published = excluded.published, data = excluded.data, updated_at = excluded.updated_at")
      .run(planId, token, published ? 1 : 0, JSON.stringify(data), existing?.coverPath ?? null, ts);
  }
  return (await getPartyPage(planId))!;
}

export async function setPartyPageCover(planId: string, coverPath: string | null): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("party_pages").update({ cover_path: coverPath, updated_at: now() }).eq("plan_id", planId), "omslagfoto bewaren");
    return;
  }
  (await lite()).prepare("UPDATE party_pages SET cover_path = ?, updated_at = ? WHERE plan_id = ?").run(coverPath, now(), planId);
}

export async function deletePartyPage(planId: string): Promise<string | null> {
  const page = await getPartyPage(planId);
  if (!page) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("party_pages").delete().eq("plan_id", planId), "feestpagina verwijderen");
  } else {
    (await lite()).prepare("DELETE FROM party_pages WHERE plan_id = ?").run(planId);
  }
  return page.coverPath;
}
