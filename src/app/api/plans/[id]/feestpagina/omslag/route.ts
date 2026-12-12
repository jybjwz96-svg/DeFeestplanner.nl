import crypto from "node:crypto";
import { ApiError, handle, json, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { EMPTY_PAGE, getPartyPage, savePartyPage, setPartyPageCover } from "@/lib/db/accountExtra";
import { putPhoto, removeFiles } from "@/lib/photoStore";
import { MAX_PHOTO_BYTES, isJpeg } from "@/lib/photoRules";

type Ctx = { params: Promise<{ id: string }> };

async function guard(req: Request, ctx: Ctx) {
  await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  return id;
}

/** Omslagfoto uploaden (de browser verkleint hem vooraf tot een JPEG). */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const id = await guard(req, ctx);
  const form = await req.formData().catch(() => null);
  const file = form?.get("foto");
  if (!(file instanceof Blob) || file.size === 0) throw new ApiError(400, "Kies een foto.");
  if (file.size > MAX_PHOTO_BYTES) throw new ApiError(413, "Deze foto is te groot.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isJpeg(bytes)) throw new ApiError(415, "Dit bestand is geen foto die we kunnen bewaren.");
  const page = (await getPartyPage(id)) ?? (await savePartyPage(id, EMPTY_PAGE, true));
  const path = `pagina/${id}/${crypto.randomUUID()}.jpg`;
  await putPhoto(path, bytes);
  await setPartyPageCover(id, path);
  if (page.coverPath) await removeFiles([page.coverPath]);
  return json({ ok: true }, 201);
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const id = await guard(req, ctx);
  const page = await getPartyPage(id);
  if (page?.coverPath) {
    await setPartyPageCover(id, null);
    await removeFiles([page.coverPath]);
  }
  return json({ ok: true });
});
