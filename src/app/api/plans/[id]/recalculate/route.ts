import { handle, json, requireAccess } from "@/lib/api";
import { recalculateQuantities } from "@/lib/planService";

type Ctx = { params: Promise<{ id: string }> };

/** Herbereken aanbevolen aantallen na het wijzigen van het aantal gasten of de ruimte. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  return json({ changed: await recalculateQuantities(id) });
});
