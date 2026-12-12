import { ApiError, handle, json, parseBody } from "@/lib/api";
import { claimWishItem, getWishlistByToken, unclaimWishItem } from "@/lib/db/wishlists";
import { isRsvpList, publicView } from "@/lib/wishlist";
import { wishClaimSchema } from "@/lib/validation";
import { limit } from "@/lib/rateLimit";

type Ctx = { params: Promise<{ token: string }> };

async function load(token: string) {
  const d = await getWishlistByToken(token);
  // Aanmeldlijsten hebben hun eigen link (/aanmelden/…); berichtjes van gasten blijven zo privé.
  if (!d || isRsvpList(d.list)) throw new ApiError(404, "Deze wenslijst bestaat niet (meer).");
  return d;
}

/** Wenslijst zoals gasten hem zien (via de deellink). */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { token } = await ctx.params;
  return json(publicView(await load(token)));
});

/** Gast streept een cadeau af ("ik koop dit") of maakt dat ongedaan met de sleutel die hij bij het afstrepen kreeg. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  limit(req, "cadeauClaimen");
  const { token } = await ctx.params;
  const d = await load(token);
  const body = await parseBody(req, wishClaimSchema);
  if (body.action === "claim") {
    const r = await claimWishItem(d.list.id, body.itemId, body.name);
    if (!r.ok) throw new ApiError(r.reason === "niet_gevonden" ? 404 : 409, r.reason === "niet_gevonden" ? "Deze wens bestaat niet (meer)." : "Iemand anders koopt dit cadeau al.");
    return json({ claimKey: r.claimKey, list: publicView((await getWishlistByToken(token))!) });
  }
  if (!(await unclaimWishItem(d.list.id, body.itemId, body.claimKey))) throw new ApiError(403, "Alleen wie het cadeau heeft afgestreept, kan dat ongedaan maken.");
  return json({ list: publicView((await getWishlistByToken(token))!) });
});
