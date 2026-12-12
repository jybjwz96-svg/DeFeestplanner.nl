import { ensureOwnerId, handle, isOwner, json, parseBody } from "@/lib/api";
import { createWishlist } from "@/lib/db/wishlists";
import { wishlistCreateSchema } from "@/lib/validation";
import { limit } from "@/lib/rateLimit";

/** Nieuwe wenslijst. Koppelen aan een planning kan alleen als je de organisator bent. */
export const POST = handle(async (req: Request) => {
  limit(req, "lijstMaken");
  const body = await parseBody(req, wishlistCreateSchema);
  const owner = await ensureOwnerId();
  const planId = body.planId && (await isOwner(body.planId)) ? body.planId : null;
  const list = await createWishlist(owner, { planId, title: body.title, forName: body.forName, surprise: body.surprise });
  return json({ list }, 201);
});
