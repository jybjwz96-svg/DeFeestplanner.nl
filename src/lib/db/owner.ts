import { usingSupabase } from "./backend";

/**
 * Eigenaarschap overzetten naar een ander apparaat. Iemand opent op een nieuw apparaat
 * zijn persoonlijke link; daarna hoort alles wat dat apparaat al had ook bij dezelfde eigenaar.
 */
export async function ownsAnything(ownerId: string): Promise<boolean> {
  if (usingSupabase()) {
    const { supabase, check } = await import("./supabase/client");
    const db = supabase();
    const [p, w] = await Promise.all([
      db.from("plans").select("id").eq("owner_id", ownerId).limit(1),
      db.from("wishlists").select("id").eq("owner_id", ownerId).limit(1),
    ]);
    return (check(p, "planningen") as unknown[]).length > 0 || (check(w, "wenslijsten") as unknown[]).length > 0;
  }
  const { getDb } = await import("./sqlite/index");
  const db = getDb();
  return !!db.prepare("SELECT 1 FROM plans WHERE owner_id = ? UNION ALL SELECT 1 FROM wishlists WHERE owner_id = ? LIMIT 1").get(ownerId, ownerId);
}

/** Alles van eigenaar `from` (planningen en lijsten) gaat naar eigenaar `to`. */
export async function transferOwner(from: string, to: string): Promise<void> {
  if (from === to) return;
  if (usingSupabase()) {
    const { supabase, check } = await import("./supabase/client");
    const db = supabase();
    check(await db.from("plans").update({ owner_id: to }).eq("owner_id", from), "planningen overzetten");
    check(await db.from("wishlists").update({ owner_id: to }).eq("owner_id", from), "lijsten overzetten");
    return;
  }
  const { getDb } = await import("./sqlite/index");
  const db = getDb();
  db.prepare("UPDATE plans SET owner_id = ? WHERE owner_id = ?").run(to, from);
  db.prepare("UPDATE wishlists SET owner_id = ? WHERE owner_id = ?").run(to, from);
}

/** Versie van de apparaatlink (0 als er nog nooit een nieuwe is gemaakt, of als de tabel nog niet bestaat). */
export async function getLinkVersion(ownerId: string): Promise<number> {
  if (usingSupabase()) {
    const { supabase } = await import("./supabase/client");
    const { data, error } = await supabase().from("device_links").select("version").eq("owner_id", ownerId).maybeSingle();
    if (error) return 0;
    return (data as { version: number } | null)?.version ?? 0;
  }
  const { getDb } = await import("./sqlite/index");
  const row = getDb().prepare("SELECT version FROM device_links WHERE owner_id = ?").get(ownerId) as { version: number } | undefined;
  return row?.version ?? 0;
}

/** Maak alle eerdere apparaatlinks ongeldig. Geeft de nieuwe versie terug, of null als dat (nog) niet kan. */
export async function bumpLinkVersion(ownerId: string): Promise<number | null> {
  const next = (await getLinkVersion(ownerId)) + 1;
  const now = new Date().toISOString();
  if (usingSupabase()) {
    const { supabase } = await import("./supabase/client");
    const { error } = await supabase().from("device_links").upsert({ owner_id: ownerId, version: next, updated_at: now });
    if (error) {
      console.error("[apparaatlink] nieuwe versie", error.message);
      return null;
    }
    return next;
  }
  const { getDb } = await import("./sqlite/index");
  getDb()
    .prepare("INSERT INTO device_links (owner_id, version, updated_at) VALUES (?, ?, ?) ON CONFLICT(owner_id) DO UPDATE SET version = excluded.version, updated_at = excluded.updated_at")
    .run(ownerId, next, now);
  return next;
}
