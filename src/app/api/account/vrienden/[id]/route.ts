import { handle, json } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { removeFriend } from "@/lib/db/social";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const me = await requireAccountId();
  const { id } = await ctx.params;
  await removeFriend(me, id);
  return json({ ok: true });
});
