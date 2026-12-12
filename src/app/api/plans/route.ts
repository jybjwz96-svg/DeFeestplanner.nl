import { createPlanSchema } from "@/lib/validation";
import { ensureOwnerId, handle, json, parseBody } from "@/lib/api";
import { createPlanFromRequest } from "@/lib/planService";
import { limit } from "@/lib/rateLimit";

export const POST = handle(async (req: Request) => {
  limit(req, "planMaken");
  const body = await parseBody(req, createPlanSchema);
  const owner = await ensureOwnerId();
  const plan = await createPlanFromRequest(owner, body.input, body.lines, body.customCategories, body.activities);
  return json({ id: plan.id }, 201);
});
