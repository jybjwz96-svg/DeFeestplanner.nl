import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase-client met de service_role-sleutel.
 * Nooit in clientcomponenten importeren: de sleutel omzeilt RLS.
 */
let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY moeten allebei zijn ingesteld.");
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Gooi een leesbare fout als Supabase een fout teruggeeft. */
export function check<T>(res: { data: T; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`Supabase (${what}): ${res.error.message}`);
  return res.data;
}
