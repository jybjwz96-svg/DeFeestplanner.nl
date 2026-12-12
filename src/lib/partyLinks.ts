import "server-only";
import { listWishlists } from "./db/wishlists";
import { getWall } from "./db/account";
import { isBringList, isRsvpList, rsvpWhen } from "./wishlist";

/** Bestaande lijsten bij een feest (aanmelden, wenslijst) en de fotomuur, voor de feestpagina. */
export async function planLinks(planId: string, ownerId: string, date: string | null): Promise<{ rsvpToken: string | null; wishToken: string | null; wallToken: string | null }> {
  const lists = await listWishlists(ownerId).catch(() => []);
  const rsvp = lists.find((l) => isRsvpList(l) && (l.planId === planId || (!l.planId && !!date && rsvpWhen(l).date === date)));
  const wish = lists.find((l) => l.planId === planId && !isRsvpList(l) && !isBringList(l));
  const wall = await getWall(planId).catch(() => null);
  return { rsvpToken: rsvp?.shareToken ?? null, wishToken: wish?.shareToken ?? null, wallToken: wall?.open ? wall.token : null };
}

/** Adres waarop de bezoeker nu is (live of testversie). */
export function originFrom(h: Headers, fallback: string): string {
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
  return host ? `${host.startsWith("localhost") ? "http" : "https"}://${host}` : fallback;
}
