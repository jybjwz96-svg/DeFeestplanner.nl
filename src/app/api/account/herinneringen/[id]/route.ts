import { ApiError, handle, json, parseBody } from "@/lib/api";
import { ownsPlan, requireAccountId } from "@/lib/auth";
import { deleteReminder, updateReminder } from "@/lib/db/accountExtra";
import { reminderSchema } from "@/lib/accountValidation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  const r = await parseBody(req, reminderSchema);
  if (!(await ownsPlan(acc, r.planId))) throw new ApiError(403, "Dit feest hoort niet bij je account.");
  if (!(await updateReminder(acc, id, r))) throw new ApiError(404, "Deze herinnering bestaat niet (meer).");
  return json({ reminder: { id, ...r } });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  await deleteReminder(acc, id);
  return json({ ok: true });
});
