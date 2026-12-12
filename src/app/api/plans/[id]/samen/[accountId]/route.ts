import { ApiError, handle, json } from "@/lib/api";
import { requirePlanRole } from "@/lib/planRole";
import { removeMember } from "@/lib/db/social";

type Ctx = { params: Promise<{ id: string; accountId: string }> };

/** Organisator haalt iemand weg, of een mede-planner stopt zelf. */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id, accountId: target } = await ctx.params;
  const { accountId, role } = await requirePlanRole(id);
  if (role !== "eigenaar" && target !== accountId) throw new ApiError(403, "Alleen de organisator kan anderen weghalen.");
  await removeMember(id, target);
  return json({ ok: true });
});
