import { handle, json, parseBody } from "@/lib/api";
import { deleteWishlist, getWishlist, updateWishlist } from "@/lib/db/wishlists";
import { ownerView } from "@/lib/wishlist";
import { requireWishlistOwner } from "@/lib/wishlistApi";
import { wishlistPatchSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireWishlistOwner(id);
  return json(ownerView((await getWishlist(id))!));
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireWishlistOwner(id);
  await updateWishlist(id, await parseBody(req, wishlistPatchSchema));
  return json(ownerView((await getWishlist(id))!));
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireWishlistOwner(id);
  await deleteWishlist(id);
  return json({ ok: true });
});
