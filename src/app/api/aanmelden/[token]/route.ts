import { ApiError, handle, json, parseBody } from "@/lib/api";
import { addWishItem, claimWishItem, deleteWishItem, getWishlistByToken, unclaimWishItem } from "@/lib/db/wishlists";
import { isRsvpList, rsvpPublicView } from "@/lib/wishlist";
import { rsvpSchema } from "@/lib/validation";
import { limit } from "@/lib/rateLimit";

type Ctx = { params: Promise<{ token: string }> };

async function load(token: string) {
  const d = await getWishlistByToken(token);
  if (!d || !isRsvpList(d.list)) throw new ApiError(404, "Deze aanmeldlijst bestaat niet (meer).");
  return d;
}

/** Wie er komen, zoals gasten het zien. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { token } = await ctx.params;
  return json(rsvpPublicView(await load(token)));
});

/**
 * Gast meldt zich aan of af. Met `previous` (de sleutel van een eerdere reactie) wordt die vervangen,
 * zodat een gast zijn antwoord kan wijzigen zonder dubbel op de lijst te komen.
 */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  limit(req, "aanmelden");
  const { token } = await ctx.params;
  const d = await load(token);
  const body = await parseBody(req, rsvpSchema);
  if (d.items.length >= 500) throw new ApiError(409, "Deze lijst is vol.");
  if (body.previous && (await unclaimWishItem(d.list.id, body.previous.itemId, body.previous.claimKey))) {
    await deleteWishItem(d.list.id, body.previous.itemId);
  }
  const item = await addWishItem(d.list.id, { name: body.name, url: null, note: body.message, qty: body.coming ? body.persons : 1 });
  const r = await claimWishItem(d.list.id, item.id, body.coming ? "ja" : "nee");
  if (!r.ok) throw new ApiError(500, "Er ging iets mis. Probeer het opnieuw.");
  return json({ itemId: item.id, claimKey: r.claimKey, view: rsvpPublicView((await getWishlistByToken(token))!) });
});
