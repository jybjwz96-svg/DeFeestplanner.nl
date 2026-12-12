import { z } from "zod";
import { ApiError, getOwnerId, handle, json, parseBody, setOwnerId } from "@/lib/api";
import { getLinkVersion, ownsAnything, transferOwner } from "@/lib/db/owner";
import { makeDeviceToken, readDeviceToken } from "@/lib/deviceLink";
import { limit } from "@/lib/rateLimit";

/**
 * Je planningen en lijsten op een ander apparaat openen, zonder account.
 * GET: geeft je persoonlijke link-sleutel (ondertekend, 30 dagen geldig, intrekbaar).
 * POST: koppelt dit apparaat aan de eigenaar uit die sleutel. Wat dit apparaat al had, gaat mee.
 */
export const GET = handle(async () => {
  const owner = await getOwnerId();
  if (!owner || !(await ownsAnything(owner))) throw new ApiError(404, "Je hebt op dit apparaat nog geen planning of lijst.");
  const token = makeDeviceToken(owner, await getLinkVersion(owner));
  // Zonder geheim (alleen bij lokaal ontwikkelen) valt de site terug op de oude, vaste sleutel.
  return json({ key: token ?? owner });
});

const schema = z.object({ key: z.string().min(36).max(200) });

export const POST = handle(async (req: Request) => {
  limit(req, "inloggen");
  const { key } = await parseBody(req, schema);
  let owner: string;
  if (/^[a-f0-9-]{36}$/.test(key)) {
    // Oude links met de vaste sleutel werken alleen nog als er (lokaal) geen geheim is ingesteld.
    if (makeDeviceToken(key, 0)) throw new ApiError(410, "Deze link is verouderd. Maak een nieuwe via Mijn planning op je eerste apparaat.");
    owner = key;
  } else {
    const t = readDeviceToken(key);
    if ("error" in t) {
      throw new ApiError(410, t.error === "verlopen" ? "Deze link is verlopen (na 30 dagen). Maak een nieuwe via Mijn planning op je eerste apparaat." : "Deze link klopt niet. Kopieer hem nog eens helemaal.");
    }
    if (t.version !== (await getLinkVersion(t.ownerId))) throw new ApiError(410, "Deze link is ingetrokken. Gebruik de nieuwste link van je eerste apparaat.");
    owner = t.ownerId;
  }
  if (!(await ownsAnything(owner))) throw new ApiError(404, "Deze link klopt niet (meer). Vraag hem opnieuw op via Mijn planning.");
  const current = await getOwnerId();
  if (current && current !== owner) await transferOwner(current, owner);
  await setOwnerId(owner);
  return json({ ok: true });
});
