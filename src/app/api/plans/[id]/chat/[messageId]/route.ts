import { ApiError, handle, json } from "@/lib/api";
import { requirePlanRole } from "@/lib/planRole";
import { deleteMessage } from "@/lib/db/social";

type Ctx = { params: Promise<{ id: string; messageId: string }> };

/** Alleen je eigen bericht verwijderen. */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id, messageId } = await ctx.params;
  const { accountId } = await requirePlanRole(id);
  if (!(await deleteMessage(id, messageId, accountId))) throw new ApiError(404, "Dit bericht kun je niet verwijderen.");
  return json({ ok: true });
});
