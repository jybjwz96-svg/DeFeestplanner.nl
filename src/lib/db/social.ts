import crypto from "node:crypto";
import { usingSupabase } from "./backend";

/**
 * Profiel, vrienden, samen plannen en chat per feest. Alles hoort bij een account (niet verplicht).
 * Vrienden zien nooit je e-mailadres; alleen je naam, je avatar en wat je zelf deelt.
 */

export interface Profile {
  displayName: string;
  avatar: string;
  city: string;
  birthDay: number | null;
  birthMonth: number | null;
  birthYear: number | null;
  about: string;
  favoriteParty: string;
  shareCity: boolean;
  shareBirthday: boolean;
}
export const EMPTY_PROFILE: Profile = { displayName: "", avatar: "", city: "", birthDay: null, birthMonth: null, birthYear: null, about: "", favoriteParty: "", shareCity: false, shareBirthday: true };

/** Wat een vriend of mede-planner van je ziet. */
export interface PersonCard {
  id: string;
  name: string;
  avatar: string;
  city: string | null;
  birthDay: number | null;
  birthMonth: number | null;
  about: string;
  favoriteParty: string;
}

export interface ChatMessage {
  id: string;
  planId: string;
  accountId: string;
  text: string;
  createdAt: string;
}

export const MAX_FRIENDS = 200;
export const MAX_MEMBERS = 20;
export const MAX_MESSAGES = 2000;

type Row = Record<string, unknown>;
const now = () => new Date().toISOString();
const str = (v: unknown) => (v == null ? "" : String(v));
const bool = (v: unknown) => v === true || v === 1 || v === "1";
const numOrNull = (v: unknown) => (v == null || v === "" ? null : Number(v));
const newToken = () => crypto.randomBytes(18).toString("base64url");
async function sb() {
  const { supabase, check } = await import("./supabase/client");
  return { db: supabase(), check };
}
async function lite() {
  const { getDb } = await import("./sqlite/index");
  return getDb();
}

/** Naam die anderen zien: zelfgekozen naam, anders je voornaam van Google. */
export function shownName(profileName: string, googleName: string): string {
  return profileName.trim() || googleName.trim().split(/\s+/)[0] || "Feestvriend";
}

/* ---------------- Profiel ---------------- */

const toProfile = (r: Row | null | undefined): Profile =>
  r
    ? {
        displayName: str(r.display_name),
        avatar: str(r.avatar),
        city: str(r.city),
        birthDay: numOrNull(r.birth_day),
        birthMonth: numOrNull(r.birth_month),
        birthYear: numOrNull(r.birth_year),
        about: str(r.about),
        favoriteParty: str(r.favorite_party),
        shareCity: bool(r.share_city),
        shareBirthday: bool(r.share_birthday),
      }
    : { ...EMPTY_PROFILE };

export async function getProfile(accountId: string): Promise<Profile> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return toProfile(check(await db.from("account_profiles").select("*").eq("account_id", accountId).maybeSingle(), "profiel lezen") as Row | null);
  }
  return toProfile((await lite()).prepare("SELECT * FROM account_profiles WHERE account_id = ?").get(accountId) as Row | undefined);
}

export async function saveProfile(accountId: string, p: Profile): Promise<void> {
  const row = {
    account_id: accountId,
    display_name: p.displayName,
    avatar: p.avatar,
    city: p.city,
    birth_day: p.birthDay,
    birth_month: p.birthMonth,
    birth_year: p.birthYear,
    about: p.about,
    favorite_party: p.favoriteParty,
    share_city: p.shareCity,
    share_birthday: p.shareBirthday,
    updated_at: now(),
  };
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("account_profiles").upsert(row, { onConflict: "account_id" }), "profiel bewaren");
    return;
  }
  (await lite())
    .prepare(
      `INSERT INTO account_profiles (account_id, display_name, avatar, city, birth_day, birth_month, birth_year, about, favorite_party, share_city, share_birthday, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(account_id) DO UPDATE SET display_name = excluded.display_name, avatar = excluded.avatar, city = excluded.city, birth_day = excluded.birth_day,
         birth_month = excluded.birth_month, birth_year = excluded.birth_year, about = excluded.about, favorite_party = excluded.favorite_party,
         share_city = excluded.share_city, share_birthday = excluded.share_birthday, updated_at = excluded.updated_at`,
    )
    .run(accountId, p.displayName, p.avatar, p.city, p.birthDay, p.birthMonth, p.birthYear, p.about, p.favoriteParty, p.shareCity ? 1 : 0, p.shareBirthday ? 1 : 0, row.updated_at);
}

/** Kaartjes voor andere accounts (vrienden, mede-planners). Laat alleen gedeelde gegevens zien. */
export async function personCards(ids: string[]): Promise<PersonCard[]> {
  const unique = [...new Set(ids)];
  if (!unique.length) return [];
  let accounts: Row[];
  let profiles: Row[];
  if (usingSupabase()) {
    const { db, check } = await sb();
    [accounts, profiles] = await Promise.all([
      db.from("accounts").select("id, name").in("id", unique).then((r) => check(r, "accounts lezen") as Row[]),
      db.from("account_profiles").select("*").in("account_id", unique).then((r) => check(r, "profielen lezen") as Row[]),
    ]);
  } else {
    const d = await lite();
    const q = unique.map(() => "?").join(",");
    accounts = d.prepare(`SELECT id, name FROM accounts WHERE id IN (${q})`).all(...unique) as Row[];
    profiles = d.prepare(`SELECT * FROM account_profiles WHERE account_id IN (${q})`).all(...unique) as Row[];
  }
  const prof = new Map(profiles.map((r) => [str(r.account_id), toProfile(r)]));
  return accounts
    .map((a) => {
      const p = prof.get(str(a.id)) ?? EMPTY_PROFILE;
      return {
        id: str(a.id),
        name: shownName(p.displayName, str(a.name)),
        avatar: p.avatar,
        city: p.shareCity && p.city ? p.city : null,
        birthDay: p.shareBirthday ? p.birthDay : null,
        birthMonth: p.shareBirthday ? p.birthMonth : null,
        about: p.about,
        favoriteParty: p.favoriteParty,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

/* ---------------- Vrienden ---------------- */

/** Persoonlijke uitnodigingslink voor vrienden (maakt hem aan als hij er nog niet is). */
export async function friendToken(accountId: string): Promise<string> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("friend_invites").select("token").eq("account_id", accountId).maybeSingle(), "vriendlink lezen") as Row | null;
    if (r) return str(r.token);
    const token = newToken();
    check(await db.from("friend_invites").insert({ account_id: accountId, token, created_at: now() }), "vriendlink maken");
    return token;
  }
  const d = await lite();
  const r = d.prepare("SELECT token FROM friend_invites WHERE account_id = ?").get(accountId) as Row | undefined;
  if (r) return str(r.token);
  const token = newToken();
  d.prepare("INSERT INTO friend_invites (account_id, token, created_at) VALUES (?, ?, ?)").run(accountId, token, now());
  return token;
}

/** Nieuwe link: de oude werkt dan niet meer. */
export async function renewFriendToken(accountId: string): Promise<string> {
  const token = newToken();
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("friend_invites").upsert({ account_id: accountId, token, created_at: now() }, { onConflict: "account_id" }), "vriendlink vernieuwen");
    return token;
  }
  (await lite())
    .prepare("INSERT INTO friend_invites (account_id, token, created_at) VALUES (?, ?, ?) ON CONFLICT(account_id) DO UPDATE SET token = excluded.token, created_at = excluded.created_at")
    .run(accountId, token, now());
  return token;
}

export async function accountIdByFriendToken(token: string): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(token)) return null;
  if (usingSupabase()) {
    const { db, check } = await sb();
    const r = check(await db.from("friend_invites").select("account_id").eq("token", token).maybeSingle(), "vriendlink zoeken") as Row | null;
    return r ? str(r.account_id) : null;
  }
  const r = (await lite()).prepare("SELECT account_id FROM friend_invites WHERE token = ?").get(token) as Row | undefined;
  return r ? str(r.account_id) : null;
}

export async function listFriendIds(accountId: string): Promise<string[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("account_friends").select("friend_id").eq("account_id", accountId), "vrienden lezen") as Row[]).map((r) => str(r.friend_id));
  }
  return ((await lite()).prepare("SELECT friend_id FROM account_friends WHERE account_id = ?").all(accountId) as Row[]).map((r) => str(r.friend_id));
}

export async function areFriends(a: string, b: string): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return !!(check(await db.from("account_friends").select("friend_id").eq("account_id", a).eq("friend_id", b).maybeSingle(), "vriend controleren") as Row | null);
  }
  return !!(await lite()).prepare("SELECT 1 FROM account_friends WHERE account_id = ? AND friend_id = ?").get(a, b);
}

/** Maakt twee accounts vrienden (beide kanten). Geeft false als dat niet kan. */
export async function addFriend(a: string, b: string): Promise<boolean> {
  if (a === b) return false;
  if (await areFriends(a, b)) return true;
  if ((await listFriendIds(a)).length >= MAX_FRIENDS || (await listFriendIds(b)).length >= MAX_FRIENDS) return false;
  const ts = now();
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(
      await db.from("account_friends").upsert(
        [
          { account_id: a, friend_id: b, created_at: ts },
          { account_id: b, friend_id: a, created_at: ts },
        ],
        { onConflict: "account_id,friend_id" },
      ),
      "vriend toevoegen",
    );
    return true;
  }
  const d = await lite();
  const ins = d.prepare("INSERT OR IGNORE INTO account_friends (account_id, friend_id, created_at) VALUES (?, ?, ?)");
  ins.run(a, b, ts);
  ins.run(b, a, ts);
  return true;
}

/** Vriendschap stoppen. Gedeelde feesten tussen jullie twee worden ook niet meer gedeeld. */
export async function removeFriend(a: string, b: string): Promise<void> {
  const shared = [...(await sharedPlanIds(a, b)), ...(await sharedPlanIds(b, a))];
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("account_friends").delete().eq("account_id", a).eq("friend_id", b), "vriend verwijderen");
    check(await db.from("account_friends").delete().eq("account_id", b).eq("friend_id", a), "vriend verwijderen");
  } else {
    (await lite()).prepare("DELETE FROM account_friends WHERE (account_id = ? AND friend_id = ?) OR (account_id = ? AND friend_id = ?)").run(a, b, b, a);
  }
  for (const s of shared) await removeMember(s.planId, s.memberId);
}

/** Feesten van eigenaar `owner` waar `member` mede-planner van is. */
async function sharedPlanIds(owner: string, member: string): Promise<{ planId: string; memberId: string }[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const ids = (check(await db.from("plan_members").select("plan_id").eq("account_id", member), "gedeelde feesten") as Row[]).map((r) => str(r.plan_id));
    if (!ids.length) return [];
    const own = check(await db.from("plans").select("id").in("id", ids).eq("owner_id", owner), "gedeelde feesten") as Row[];
    return own.map((r) => ({ planId: str(r.id), memberId: member }));
  }
  const rows = (await lite()).prepare("SELECT m.plan_id FROM plan_members m JOIN plans p ON p.id = m.plan_id WHERE m.account_id = ? AND p.owner_id = ?").all(member, owner) as Row[];
  return rows.map((r) => ({ planId: str(r.plan_id), memberId: member }));
}

/* ---------------- Samen plannen ---------------- */

export async function listMemberIds(planId: string): Promise<string[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("plan_members").select("account_id").eq("plan_id", planId).order("created_at"), "mede-planners lezen") as Row[]).map((r) => str(r.account_id));
  }
  return ((await lite()).prepare("SELECT account_id FROM plan_members WHERE plan_id = ? ORDER BY created_at").all(planId) as Row[]).map((r) => str(r.account_id));
}

export async function memberPlanIds(accountId: string): Promise<string[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return (check(await db.from("plan_members").select("plan_id").eq("account_id", accountId), "gedeelde feesten lezen") as Row[]).map((r) => str(r.plan_id));
  }
  return ((await lite()).prepare("SELECT plan_id FROM plan_members WHERE account_id = ?").all(accountId) as Row[]).map((r) => str(r.plan_id));
}

export async function isMember(planId: string, accountId: string): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    return !!(check(await db.from("plan_members").select("plan_id").eq("plan_id", planId).eq("account_id", accountId).maybeSingle(), "mede-planner controleren") as Row | null);
  }
  return !!(await lite()).prepare("SELECT 1 FROM plan_members WHERE plan_id = ? AND account_id = ?").get(planId, accountId);
}

export async function addMember(planId: string, accountId: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("plan_members").upsert({ plan_id: planId, account_id: accountId, created_at: now() }, { onConflict: "plan_id,account_id" }), "mede-planner toevoegen");
    return;
  }
  (await lite()).prepare("INSERT OR IGNORE INTO plan_members (plan_id, account_id, created_at) VALUES (?, ?, ?)").run(planId, accountId, now());
}

export async function removeMember(planId: string, accountId: string): Promise<void> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("plan_members").delete().eq("plan_id", planId).eq("account_id", accountId), "mede-planner verwijderen");
    return;
  }
  (await lite()).prepare("DELETE FROM plan_members WHERE plan_id = ? AND account_id = ?").run(planId, accountId);
}

/* ---------------- Chat ---------------- */

const toMessage = (r: Row): ChatMessage => ({ id: str(r.id), planId: str(r.plan_id), accountId: str(r.account_id), text: str(r.text), createdAt: str(r.created_at) });

/** Laatste berichten (oudste eerst). Met `after` alleen nieuwere berichten. */
export async function listMessages(planId: string, after?: string, limit = 200): Promise<ChatMessage[]> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    let q = db.from("plan_messages").select("*").eq("plan_id", planId);
    if (after) q = q.gt("created_at", after);
    const rows = check(await q.order("created_at", { ascending: false }).limit(limit), "chat lezen") as Row[];
    return rows.map(toMessage).reverse();
  }
  const d = await lite();
  const rows = (
    after
      ? d.prepare("SELECT * FROM plan_messages WHERE plan_id = ? AND created_at > ? ORDER BY created_at DESC LIMIT ?").all(planId, after, limit)
      : d.prepare("SELECT * FROM plan_messages WHERE plan_id = ? ORDER BY created_at DESC LIMIT ?").all(planId, limit)
  ) as Row[];
  return rows.map(toMessage).reverse();
}

export async function countMessages(planId: string): Promise<number> {
  if (usingSupabase()) {
    const { db } = await sb();
    const { count, error } = await db.from("plan_messages").select("id", { count: "exact", head: true }).eq("plan_id", planId);
    if (error) throw new Error(`chat tellen: ${error.message}`);
    return count ?? 0;
  }
  return Number(((await lite()).prepare("SELECT COUNT(*) AS n FROM plan_messages WHERE plan_id = ?").get(planId) as Row).n);
}

export async function addMessage(planId: string, accountId: string, text: string): Promise<ChatMessage> {
  const m: ChatMessage = { id: crypto.randomUUID(), planId, accountId, text, createdAt: now() };
  if (usingSupabase()) {
    const { db, check } = await sb();
    check(await db.from("plan_messages").insert({ id: m.id, plan_id: planId, account_id: accountId, text, created_at: m.createdAt }), "bericht bewaren");
    return m;
  }
  (await lite()).prepare("INSERT INTO plan_messages (id, plan_id, account_id, text, created_at) VALUES (?, ?, ?, ?, ?)").run(m.id, planId, accountId, text, m.createdAt);
  return m;
}

/** Alleen je eigen bericht. */
export async function deleteMessage(planId: string, id: string, accountId: string): Promise<boolean> {
  if (usingSupabase()) {
    const { db, check } = await sb();
    const rows = check(await db.from("plan_messages").delete().eq("id", id).eq("plan_id", planId).eq("account_id", accountId).select("id"), "bericht verwijderen") as Row[];
    return rows.length > 0;
  }
  const r = (await lite()).prepare("DELETE FROM plan_messages WHERE id = ? AND plan_id = ? AND account_id = ?").run(id, planId, accountId);
  return Number(r.changes) > 0;
}
