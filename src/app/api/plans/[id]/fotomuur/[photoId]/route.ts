import { ApiError, handle, json, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { deletePhotoRows, getPhoto } from "@/lib/db/account";
import { removeFiles } from "@/lib/photoStore";

type Ctx = { params: Promise<{ id: string; photoId: string }> };

/** Eén foto verwijderen (alleen de ingelogde organisator). */
export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  await requireAccountId();
  const { id, photoId } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const photo = await getPhoto(photoId);
  if (!photo || photo.planId !== id) throw new ApiError(404, "Deze foto bestaat niet (meer).");
  await removeFiles([photo.path]);
  await deletePhotoRows([photo.id]);
  return json({ ok: true });
});
