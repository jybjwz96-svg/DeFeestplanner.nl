/**
 * Spelregels van de fotomuur (gratis versie). Ook bruikbaar in de browser.
 * Keuze Joey (11 dec): max. 30 dagen bewaren en max. 100 foto's per feest.
 */
export const PHOTO_KEEP_DAYS = 30;
export const MAX_PHOTOS_PER_PARTY = 100;
/** Na verkleinen is een foto ca. 0,2-0,5 MB; dit is de harde grens per bestand. */
export const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
/** Langste zijde na verkleinen in de browser. */
export const PHOTO_MAX_SIDE = 1600;
/**
 * Veiligheidsgrens voor de hele site, zodat de gratis Supabase-opslag (1 GB) nooit vol raakt:
 * 3000 foto's x ca. 0,3 MB = ca. 0,9 GB.
 */
export const SITE_PHOTO_CAP = 3000;

/** Echte JPEG? (begint met FF D8 FF) */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** Hoeveel dagen blijft een foto nog bewaard? (minimaal 0) */
export function daysLeft(createdAtIso: string, nowMs = Date.now()): number {
  const t = Date.parse(createdAtIso);
  if (Number.isNaN(t)) return PHOTO_KEEP_DAYS;
  return Math.max(0, Math.ceil((t + PHOTO_KEEP_DAYS * 86400_000 - nowMs) / 86400_000));
}

/** Naam van een gast schoonmaken (optioneel, max. 40 tekens). */
export function cleanGuestName(v: unknown): string {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) : "";
}
