import { HELPER_ITEM_FIELDS, itemPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, parseId, requireAccess } from "@/lib/api";
import { deleteItem, updateItem } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string; itemId: string }> };

/** Organisator mag alles wijzigen; helpers alleen afvinken, status en notitie. */
export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  const level = await requireAccess(id, req, "helper");
  const patch = await parseBody(req, itemPatchSchema);
  if (level === "helper" && Object.keys(patch).some((k) => !(HELPER_ITEM_FIELDS as readonly string[]).includes(k))) {
    throw new ApiError(403, "Als helper kun je artikelen afvinken en de status aanpassen.");
  }
  const item = await updateItem(id, parseId(itemId), patch);
  if (!item) throw new ApiError(404, "Artikel niet gevonden.");
  return json(item);
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const { id, itemId } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  if (!(await deleteItem(id, parseId(itemId)))) throw new ApiError(404, "Artikel niet gevonden.");
  return json({ ok: true });
});
