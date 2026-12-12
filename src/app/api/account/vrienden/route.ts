import { z } from "zod";
import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { MAX_FRIENDS, accountIdByFriendToken, addFriend } from "@/lib/db/social";

/** Vriendschap accepteren via iemands uitnodigingslink. */
export const POST = handle(async (req: Request) => {
  const me = await requireAccountId();
  const { token } = await parseBody(req, z.object({ token: z.string().min(10).max(64) }));
  const other = await accountIdByFriendToken(token);
  if (!other) throw new ApiError(404, "Deze uitnodiging werkt niet (meer). Vraag om een nieuwe link.");
  if (other === me) throw new ApiError(422, "Dit is je eigen uitnodiging. Stuur hem naar een vriend.");
  if (!(await addFriend(me, other))) throw new ApiError(422, `Je kunt maximaal ${MAX_FRIENDS} vrienden hebben.`);
  return json({ ok: true, friendId: other });
});
