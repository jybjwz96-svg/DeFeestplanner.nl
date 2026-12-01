import { ApiError, handle, json, parseBody, parseId } from "@/lib/api";
import { deleteWishItem, updateWishItem } from "@/lib/db/wishlists";
import { safeUrl } from "@/lib/wishlist";
import { requireWishlistOwner } from "@/lib/wishlistApi";
import { wishItemPatchSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string; itemId: string }> };

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  await requireWishlistOwner(id);
  const body = await parseBody(req, wishItemPatchSchema);
  const patch = { ...body };
  if (body.url !== undefined) {
    const url = body.url ? safeUrl(body.url) : null;
    if (body.url && !url) throw new ApiError(422, "Deze link lijkt niet te kloppen. Plak een link die begint met https://");
    patch.url = url;
  }
  const item = await updateWishItem(id, parseId(itemId), patch);
  if (!item) throw new ApiError(404, "Deze wens bestaat niet (meer).");
  return json({ item });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  await requireWishlistOwner(id);
  if (!(await deleteWishItem(id, parseId(itemId)))) throw new ApiError(404, "Deze wens bestaat niet (meer).");
  return json({ ok: true });
});
