import { itemPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, parseId, requireOwner } from "@/lib/api";
import { deleteItem, updateItem } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string; itemId: string }> };

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  await requireOwner(id);
  const patch = await parseBody(req, itemPatchSchema);
  const item = (await updateItem(id, parseId(itemId), patch));
  if (!item) throw new ApiError(404, "Artikel niet gevonden.");
  return json(item);
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  await requireOwner(id);
  if (!(await deleteItem(id, parseId(itemId)))) throw new ApiError(404, "Artikel niet gevonden.");
  return json({ ok: true });
});
