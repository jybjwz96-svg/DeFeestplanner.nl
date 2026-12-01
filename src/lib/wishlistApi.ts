import { ApiError, getOwnerId } from "./api";
import { getWishlistOwner } from "./db/wishlists";

/** Alleen de maker van de wenslijst (eigenaar-cookie) mag hem wijzigen. */
export async function requireWishlistOwner(id: string): Promise<void> {
  const owner = await getWishlistOwner(id);
  if (!owner) throw new ApiError(404, "Deze wenslijst bestaat niet (meer).");
  const me = await getOwnerId();
  if (!me || me !== owner) throw new ApiError(403, "Alleen de maker kan deze wenslijst wijzigen.");
}

export async function isWishlistOwner(id: string): Promise<boolean> {
  const owner = await getWishlistOwner(id);
  const me = await getOwnerId();
  return !!owner && !!me && owner === me;
}
