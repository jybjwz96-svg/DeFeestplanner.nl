import "server-only";
import { usingSupabase } from "./backend";
import { errorKey, type ErrorEntry } from "../errorReport";

export interface ErrorRow extends ErrorEntry {
  key: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
}

const KEEP_DAYS = 30;

type DbRow = { key: string; source: string; message: string; stack: string; page: string; browser: string; count: number; first_seen: string; last_seen: string };
const toRow = (r: DbRow): ErrorRow => ({ key: r.key, source: r.source as ErrorEntry["source"], message: r.message, stack: r.stack, page: r.page, browser: r.browser, count: r.count, firstSeen: r.first_seen, lastSeen: r.last_seen });

/** Sla een fout op (of tel hem op bij dezelfde fout). Mag nooit zelf een fout gooien. */
export async function logError(e: ErrorEntry): Promise<void> {
  try {
    const key = errorKey(e);
    const now = new Date().toISOString();
    const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
    if (usingSupabase()) {
      const { supabase } = await import("./supabase/client");
      const db = supabase();
      const { data } = await db.from("error_log").select("count, first_seen").eq("key", key).maybeSingle();
      const prev = data as { count: number; first_seen: string } | null;
      const { error } = await db.from("error_log").upsert({ key, source: e.source, message: e.message, stack: e.stack, page: e.page, browser: e.browser, count: (prev?.count ?? 0) + 1, first_seen: prev?.first_seen ?? now, last_seen: now });
      if (error) console.error("[foutmelder] opslaan", error.message);
      // Af en toe opruimen: meldingen ouder dan 30 dagen weg.
      if (Math.random() < 0.1) await db.from("error_log").delete().lt("last_seen", cutoff);
      return;
    }
    const { getDb } = await import("./sqlite/index");
    const db = getDb();
    db.prepare(
      `INSERT INTO error_log (key, source, message, stack, page, browser, count, first_seen, last_seen) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT(key) DO UPDATE SET count = count + 1, last_seen = excluded.last_seen, browser = excluded.browser, stack = excluded.stack`,
    ).run(key, e.source, e.message, e.stack, e.page, e.browser, now, now);
    db.prepare("DELETE FROM error_log WHERE last_seen < ?").run(cutoff);
  } catch (err) {
    console.error("[foutmelder]", err);
  }
}

/** Nieuwste fouten eerst. Geeft null als de tabel (nog) niet bestaat. */
export async function listErrors(max = 30): Promise<ErrorRow[] | null> {
  try {
    if (usingSupabase()) {
      const { supabase } = await import("./supabase/client");
      const { data, error } = await supabase().from("error_log").select("*").order("last_seen", { ascending: false }).limit(max);
      if (error) return null;
      return (data as DbRow[]).map(toRow);
    }
    const { getDb } = await import("./sqlite/index");
    return (getDb().prepare("SELECT * FROM error_log ORDER BY last_seen DESC LIMIT ?").all(max) as DbRow[]).map(toRow);
  } catch {
    return null;
  }
}

/** Alles wissen (knop op /beheer), of één regel. */
export async function clearErrors(key?: string): Promise<void> {
  if (usingSupabase()) {
    const { supabase } = await import("./supabase/client");
    const q = supabase().from("error_log").delete();
    await (key ? q.eq("key", key) : q.neq("key", ""));
    return;
  }
  const { getDb } = await import("./sqlite/index");
  if (key) getDb().prepare("DELETE FROM error_log WHERE key = ?").run(key);
  else getDb().prepare("DELETE FROM error_log").run();
}
