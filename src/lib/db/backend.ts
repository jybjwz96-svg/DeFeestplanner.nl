/**
 * Kies de opslag: Supabase als SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn ingesteld (productie/Netlify),
 * anders een lokaal SQLite-bestand (ontwikkelen zonder configuratie).
 * SQLite wordt dynamisch geladen, zodat het op Netlify nooit wordt geopend.
 */
export const usingSupabase = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export const sqliteCatalog = () => import("./sqlite/catalog");
export const sqlitePlans = () => import("./sqlite/plans");
export const supabaseCatalog = () => import("./supabase/catalog");
export const supabasePlans = () => import("./supabase/plans");
