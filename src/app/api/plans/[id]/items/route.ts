import { z } from "zod";
import { planLineSchema } from "@/lib/validation";
import { handle, json, parseBody, requireOwner } from "@/lib/api";
import { addItem } from "@/lib/db/plans";
import { addArticleToPlan } from "@/lib/planService";

type Ctx = { params: Promise<{ id: string }> };

const bodySchema = z.union([
  z.object({ articleSlug: z.string().min(1).max(80), qty: z.number().min(0).max(100000).optional(), acquisition: z.enum(["kopen", "huren"]).optional() }),
  z.object({ line: planLineSchema.extend({ articleSlug: z.null() }) }),
]);

/** Voeg een catalogusartikel ({articleSlug}) of een eigen artikel ({line}) toe. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireOwner(id);
  const body = await parseBody(req, bodySchema);
  if ("line" in body) {
    return json((await addItem(id, { ...body.line, source: "handmatig" })), 201);
  }
  return json((await addArticleToPlan(id, body.articleSlug, body.qty, body.acquisition)), 201);
});
