import { ApiError, handle, json, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { createPlan, getPlan } from "@/lib/db/plans";
import { getReview } from "@/lib/db/account";
import { nextYearDate, repeatPlan } from "@/lib/repeatPlan";
import { createReminder, listReminders } from "@/lib/db/accountExtra";
import { limit } from "@/lib/rateLimit";

type Ctx = { params: Promise<{ id: string }> };

/** Feest herhalen: nieuwe planning voor volgend jaar, met alles van dit jaar, de lessen uit de terugblik en de herinneringen. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  limit(req, "planMaken");
  const owner = await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const detail = await getPlan(id);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  const review = await getReview(id).catch(() => null);
  const r = repeatPlan(detail, review);
  const plan = await createPlan(owner, r.input, r.lines, r.tasks, r.customCategories);
  // Herinneringen bij dit feest gaan mee naar volgend jaar (open, een jaar later).
  const reminders = (await listReminders(owner).catch(() => [])).filter((x) => x.planId === id);
  for (const { id: _old, ...x } of reminders) {
    const date = nextYearDate(x.date);
    if (date) await createReminder(owner, { ...x, planId: plan.id, date, done: false }).catch(() => null);
  }
  return json({ id: plan.id }, 201);
});
