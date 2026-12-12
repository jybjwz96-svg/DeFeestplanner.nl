import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { usingSupabase } from "./db/backend";
import { deletePhotoRows, deleteWallRows, photosOlderThan } from "./db/account";
import { deletePartyPage } from "./db/accountExtra";
import { PHOTO_KEEP_DAYS } from "./photoRules";

/**
 * Opslag van fotomuur-bestanden.
 * - Productie: privé Supabase Storage-map "fotomuur" (niet openbaar; tijdelijke links van 1 uur).
 * - Ontwikkelen: map data/fotos op schijf (via /api/fotomuur/bestand/...).
 */
export const BUCKET = "fotomuur";
const LOCAL_DIR = () => path.join(process.cwd(), "data", "fotos");

async function storage() {
  const { supabase } = await import("./db/supabase/client");
  return supabase().storage.from(BUCKET);
}

let bucketChecked = false;
/** Maak de privé map aan als het SQL-script dat nog niet deed. */
async function ensureBucket() {
  if (bucketChecked) return;
  const { supabase } = await import("./db/supabase/client");
  const s = supabase().storage;
  const got = await s.getBucket(BUCKET);
  if (got.error) {
    const made = await s.createBucket(BUCKET, { public: false, fileSizeLimit: 3 * 1024 * 1024, allowedMimeTypes: ["image/jpeg"] });
    if (made.error && !/exist/i.test(made.error.message)) throw new Error(`Opslag (fotomuur): ${made.error.message}`);
  }
  bucketChecked = true;
}

export async function putPhoto(filePath: string, bytes: Uint8Array): Promise<void> {
  if (usingSupabase()) {
    await ensureBucket();
    const r = await (await storage()).upload(filePath, bytes, { contentType: "image/jpeg", upsert: false, cacheControl: "3600" });
    if (r.error) throw new Error(`Opslag (foto bewaren): ${r.error.message}`);
    return;
  }
  const full = path.join(LOCAL_DIR(), filePath);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, bytes);
}

export async function readLocalPhoto(filePath: string): Promise<Buffer | null> {
  if (filePath.includes("..")) return null;
  try {
    return await fs.readFile(path.join(LOCAL_DIR(), filePath));
  } catch {
    return null;
  }
}

/** Tijdelijke kijk-links (alleen voor de organisator). Lokaal: via de eigen API-route. */
export async function photoUrls(photos: { id: string; path: string }[], download = false): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (!photos.length) return out;
  if (usingSupabase()) {
    const r = await (await storage()).createSignedUrls(
      photos.map((p) => p.path),
      3600,
      download ? { download: true } : undefined,
    );
    if (r.error) throw new Error(`Opslag (links maken): ${r.error.message}`);
    const byPath = new Map(r.data.map((d) => [d.path, d.signedUrl]));
    for (const p of photos) {
      const u = byPath.get(p.path);
      if (u) out[p.id] = u;
    }
    return out;
  }
  for (const p of photos) out[p.id] = `/api/fotomuur/bestand/${p.id}`;
  return out;
}

export async function removeFiles(paths: string[]): Promise<void> {
  if (!paths.length) return;
  if (usingSupabase()) {
    for (let i = 0; i < paths.length; i += 100) {
      const r = await (await storage()).remove(paths.slice(i, i + 100));
      if (r.error) console.error("[fotomuur] verwijderen mislukt", r.error.message);
    }
    return;
  }
  await Promise.all(paths.map((p) => fs.rm(path.join(LOCAL_DIR(), p), { force: true })));
}

/** Verwijder foto's ouder dan 30 dagen (bestand + rij). Draait mee bij uploaden en bekijken. */
export async function purgeExpiredPhotos(nowMs = Date.now()): Promise<number> {
  const before = new Date(nowMs - PHOTO_KEEP_DAYS * 86400_000).toISOString();
  const old = await photosOlderThan(before, 200);
  if (!old.length) return 0;
  await removeFiles(old.map((p) => p.path));
  await deletePhotoRows(old.map((p) => p.id));
  return old.length;
}

/** Fotomuur en alle foto's van een feest weghalen. */
export async function deleteWall(planId: string): Promise<void> {
  const paths = await deleteWallRows(planId);
  await removeFiles(paths);
}

/** Alle bestanden van een feest weghalen: fotomuur en omslagfoto van de feestpagina. */
export async function deletePlanMedia(planId: string): Promise<void> {
  await deleteWall(planId);
  const cover = await deletePartyPage(planId);
  if (cover) await removeFiles([cover]);
}

/** Tijdelijke link voor één bestand (Supabase), of null lokaal. */
export async function signedUrl(filePath: string, seconds = 3600): Promise<string | null> {
  if (!usingSupabase()) return null;
  const r = await (await storage()).createSignedUrl(filePath, seconds);
  if (r.error) throw new Error(`Opslag (link maken): ${r.error.message}`);
  return r.data.signedUrl;
}
