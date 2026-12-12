import { ApiError, handle, json, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { createPlan, getPlan } from "@/lib/db/plans";
import { getReview } from "@/lib/db/account";
import { repeatPlan } from "@/lib/repeatPlan";

type Ctx = { params: Promise<{ id: string }> };

/** Feest herhalen: nieuwe planning voor volgend jaar, met alles van dit jaar en de lessen uit de terugblik. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const owner = await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const detail = await getPlan(id);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const review = await getReview(id).catch(() => null);
  const r = repeatPlan(detail, review);
  const plan = await createPlan(owner, r.input, r.lines, r.tasks, r.customCategories);
  return json({ id: plan.id }, 201);
});
