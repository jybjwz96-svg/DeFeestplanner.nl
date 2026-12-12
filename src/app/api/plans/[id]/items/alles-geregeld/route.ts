import { handle, json, requireAccess } from "@/lib/api";
import { getPlan, updateItem } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

/** "Alles geregeld": vink alle openstaande spullen in één keer af (taken blijven zoals ze zijn). */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "helper");
  const detail = await getPlan(id);
  const open = (detail?.items ?? []).filter((i) => i.status !== "niet_nodig" && i.status !== "in_bezit" && !i.done);
  for (const i of open) await updateItem(id, i.id, { done: true });
  return json({ ids: open.map((i) => i.id) });
});
