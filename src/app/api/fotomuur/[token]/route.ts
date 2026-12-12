import crypto from "node:crypto";
import { ApiError, handle, json } from "@/lib/api";
import { addPhoto, countPhotos, getWallByToken } from "@/lib/db/account";
import { putPhoto, purgeExpiredPhotos, removeFiles } from "@/lib/photoStore";
import { MAX_PHOTOS_PER_PARTY, MAX_PHOTO_BYTES, SITE_PHOTO_CAP, cleanGuestName, isJpeg } from "@/lib/photoRules";
import { limit } from "@/lib/rateLimit";

type Ctx = { params: Promise<{ token: string }> };

/**
 * Een gast stuurt een foto naar de fotomuur (zonder account), via de geheime link of QR-code.
 * De browser verkleint de foto vooraf tot een JPEG (zonder locatiegegevens).
 * Gasten zien elkaars foto's niet; alleen de ingelogde organisator.
 */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  limit(req, "foto");
  const { token } = await ctx.params;
  await purgeExpiredPhotos().catch((e) => console.error("[fotomuur] opruimen", e));
  const wall = await getWallByToken(token);
  if (!wall) throw new ApiError(404, "Deze fotomuur bestaat niet (meer). Vraag de organisator om de nieuwe link.");
  if (!wall.open) throw new ApiError(403, "De organisator heeft het uploaden even op pauze gezet.");
  const count = await countPhotos(wall.planId);
  if (count >= MAX_PHOTOS_PER_PARTY) throw new ApiError(409, `De fotomuur is vol (${MAX_PHOTOS_PER_PARTY} foto's). Bedankt voor het delen!`);
  if ((await countPhotos()) >= SITE_PHOTO_CAP) throw new ApiError(503, "Het lukt nu even niet om foto's te bewaren. Probeer het later nog eens.");

  const form = await req.formData().catch(() => null);
  const file = form?.get("foto");
  if (!(file instanceof Blob) || file.size === 0) throw new ApiError(400, "Kies een foto.");
  if (file.size > MAX_PHOTO_BYTES) throw new ApiError(413, "Deze foto is te groot. Probeer een andere.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isJpeg(bytes)) throw new ApiError(415, "Dit bestand is geen foto die we kunnen bewaren.");
  const dim = (k: string) => {
    const n = Number(form?.get(k));
    return Number.isInteger(n) && n > 0 && n < 20000 ? n : 0;
  };

  const id = crypto.randomUUID();
  const path = `${wall.planId}/${id}.jpg`;
  await putPhoto(path, bytes);
  try {
    await addPhoto({ id, planId: wall.planId, path, guestName: cleanGuestName(form?.get("naam")), bytes: bytes.length, width: dim("breedte"), height: dim("hoogte") });
  } catch (e) {
    await removeFiles([path]);
    throw e;
  }
  return json({ ok: true, left: Math.max(0, MAX_PHOTOS_PER_PARTY - count - 1) }, 201);
});
