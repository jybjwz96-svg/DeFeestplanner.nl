import { ApiError, handle, json, parseBody } from "@/lib/api";
import { addWishItem, getWishlist } from "@/lib/db/wishlists";
import { safeUrl } from "@/lib/wishlist";
import { requireWishlistOwner } from "@/lib/wishlistApi";
import { wishItemSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

const MAX_ITEMS = 100;

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireWishlistOwner(id);
  const body = await parseBody(req, wishItemSchema);
  const url = body.url ? safeUrl(body.url) : null;
  if (body.url && !url) throw new ApiError(422, "Deze link lijkt niet te kloppen. Plak een link die begint met https://");
  const current = await getWishlist(id);
  if (current && current.items.length >= MAX_ITEMS) throw new ApiError(422, `Een wenslijst kan maximaal ${MAX_ITEMS} wensen hebben.`);
  const item = await addWishItem(id, { name: body.name, url, note: body.note, qty: body.qty });
  return json({ item }, 201);
});
