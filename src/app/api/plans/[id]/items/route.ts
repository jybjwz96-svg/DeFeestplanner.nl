import { z } from "zod";
import { planLineSchema } from "@/lib/validation";
import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { addArticleToPlan, addCustomItem } from "@/lib/planService";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.union([
  z.object({ articleSlug: z.string().min(1).max(80), qty: z.number().min(0).max(100000).optional() }),
  z.object({ line: planLineSchema.extend({ articleSlug: z.null() }) }),
]);

/** Voeg een catalogusartikel ({articleSlug}) of een eigen artikel ({line}) toe. Alleen de organisator. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const body = await parseBody(req, bodySchema);
  if ("line" in body) return json(await addCustomItem(id, body.line), 201);
  return json(await addArticleToPlan(id, body.articleSlug, body.qty), 201);
});
