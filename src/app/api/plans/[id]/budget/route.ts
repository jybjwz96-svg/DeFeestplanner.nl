import { budgetSchema } from "@/lib/validation";
import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { getBudget, setBudget } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

/** Budget van een planning. { supported: false } = database nog niet bijgewerkt: de site bewaart het dan in de browser. */
export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const level = await requireAccess(id, req, "helper");
  const data = await getBudget(id);
  if (data === undefined) return json({ supported: false, canEdit: level === "eigenaar", budget: null });
  const parsed = data ? budgetSchema.safeParse(data) : null;
  return json({ supported: true, canEdit: level === "eigenaar", budget: parsed?.success ? parsed.data : null });
});

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const body = await parseBody(req, budgetSchema);
  const ok = await setBudget(id, body);
  return json({ supported: ok });
});
