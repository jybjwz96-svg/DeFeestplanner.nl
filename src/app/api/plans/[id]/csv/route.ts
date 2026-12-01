import { handle, requireOwner } from "@/lib/api";
import { getPlan } from "@/lib/db/plans";
import { listCategories } from "@/lib/db/catalog";
import { planToCsv } from "@/lib/export/csv";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  const d = (await getPlan(id))!;
  const cats = new Map((await listCategories()).map((c) => [c.slug, c.name]));
  const file = `${d.plan.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") || "planning"}.csv`;
  return new Response(planToCsv(d, (s) => cats.get(s) ?? s), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${file}"` },
  });
});
