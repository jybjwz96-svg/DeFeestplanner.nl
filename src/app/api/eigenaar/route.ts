import { z } from "zod";
import { ApiError, getOwnerId, handle, json, parseBody, setOwnerId } from "@/lib/api";
import { ownsAnything, transferOwner } from "@/lib/db/owner";

/**
 * Je planningen en lijsten op een ander apparaat openen, zonder account.
 * GET: geeft je persoonlijke sleutel (alleen voor jezelf, via je eigen cookie).
 * POST: koppelt dit apparaat aan die sleutel. Wat dit apparaat al had, gaat mee.
 */
export const GET = handle(async () => {
  const owner = await getOwnerId();
  if (!owner || !(await ownsAnything(owner))) throw new ApiError(404, "Je hebt op dit apparaat nog geen planning of lijst.");
  return json({ key: owner });
});

const schema = z.object({ key: z.string().regex(/^[a-f0-9-]{36}$/) });

export const POST = handle(async (req: Request) => {
  const { key } = await parseBody(req, schema);
  if (!(await ownsAnything(key))) throw new ApiError(404, "Deze link klopt niet (meer). Vraag hem opnieuw op via Mijn planning.");
  const current = await getOwnerId();
  if (current && current !== key) await transferOwner(current, key);
  await setOwnerId(key);
  return json({ ok: true });
});
