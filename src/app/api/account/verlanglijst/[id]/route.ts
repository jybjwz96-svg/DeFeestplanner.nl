import { ApiError, handle, json, parseBody } from "@/lib/api";
import { ownsPlan, requireAccountId } from "@/lib/auth";
import { deleteWish, updateWish } from "@/lib/db/accountExtra";
import { wishSchema } from "@/lib/accountValidation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  const w = await parseBody(req, wishSchema);
  if (!(await ownsPlan(acc, w.planId))) throw new ApiError(403, "Dit feest hoort niet bij je account.");
  if (!(await updateWish(acc, id, w))) throw new ApiError(404, "Dit product staat niet (meer) op je verlanglijst.");
  return json({ wish: { id, ...w } });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  await deleteWish(acc, id);
  return json({ ok: true });
});
