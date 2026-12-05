import { getWishlistByToken } from "@/lib/db/wishlists";
import { icsFile } from "@/lib/calendar";
import { RSVP_PATH, isRsvpList, rsvpWhen } from "@/lib/wishlist";
import { abs } from "@/lib/site";

type Ctx = { params: Promise<{ token: string }> };

/** Agenda-bestand (.ics) voor een feest met aanmeldlijst, zodat gasten het met één tik in hun agenda zetten. */
export async function GET(_req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const d = await getWishlistByToken(token).catch(() => null);
  const when = d ? rsvpWhen(d.list) : null;
  if (!d || !isRsvpList(d.list) || !when?.date) return new Response("Niet gevonden", { status: 404 });
  const body = icsFile({ title: d.list.title, date: when.date, time: when.time, end: when.end, url: abs(RSVP_PATH(token)), uid: `rsvp-${d.list.id}` });
  return new Response(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="feest.ics"', "Cache-Control": "no-store" },
  });
}
