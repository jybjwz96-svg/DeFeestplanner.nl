import { ApiError, handle, isOwner } from "@/lib/api";
import { getPlan } from "@/lib/db/plans";
import { listCategories } from "@/lib/db/catalog";
import { itemsToCsv, tasksToCsv } from "@/lib/export/csv";

type Ctx = { params: Promise<{ id: string }> };

/**
 * CSV-export van artikelen (?type=artikelen) of taken (?type=taken).
 * Toegang: organisator, of iemand met de meekijk- of helperlink (?token=...).
 */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const d = await getPlan(id);
  if (!d) throw new ApiError(404, "Planning niet gevonden.");
  const token = url.searchParams.get("token");
  const allowed = (await isOwner(id)) || (!!token && (token === d.plan.shareToken || token === d.plan.editToken));
  if (!allowed) throw new ApiError(403, "Geen toegang tot deze planning.");
  const type = url.searchParams.get("type") === "taken" ? "taken" : "artikelen";
  const cats = new Map((await listCategories()).map((c) => [c.slug, c.name]));
  const body = type === "taken" ? tasksToCsv(d) : itemsToCsv(d, (s) => cats.get(s) ?? s);
  const base = d.plan.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "planning";
  return new Response(body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${base}-${type}.csv"` },
  });
});
