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
