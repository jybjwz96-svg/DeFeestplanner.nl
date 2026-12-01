import { planPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, requireOwner } from "@/lib/api";
import { deletePlan, getPlan, updatePlan } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  return json((await getPlan(id)));
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  const patch = await parseBody(req, planPatchSchema);
  (await updatePlan(id, patch));
  const detail = (await getPlan(id));
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  return json(detail.plan);
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  (await deletePlan(id));
  return json({ ok: true });
});
