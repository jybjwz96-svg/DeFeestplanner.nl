import { handle, json, requireOwner } from "@/lib/api";
import { recalculateQuantities } from "@/lib/planService";

type Ctx = { params: Promise<{ id: string }> };

/** Herbereken aanbevolen aantallen na het wijzigen van het aantal gasten. */
export const POST = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  return json({ changed: (await recalculateQuantities(id)) });
});
