import { planPatchSchema } from "@/lib/validation";
import { ApiError, handle, json, parseBody, requireAccess } from "@/lib/api";
import { deletePlan, getPlan, updatePlan } from "@/lib/db/plans";
import { deletePlanMedia } from "@/lib/photoStore";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  const level = await requireAccess(id, req, "helper");
  const detail = await getPlan(id);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  // Helpers krijgen de helperlink zelf niet terug
  return json(level === "eigenaar" ? detail : { ...detail, plan: { ...detail.plan, editToken: null } });
});

export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const patch = await parseBody(req, planPatchSchema);
  await updatePlan(id, patch);
  const detail = await getPlan(id);
  if (!detail) throw new ApiError(404, "Planning niet gevonden.");
  return json(detail.plan);
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  // Foto's van de fotomuur gaan mee weg (bestaat er geen fotomuur, dan gebeurt er niets).
  await deletePlanMedia(id).catch((e) => console.error("[fotomuur] weghalen bij verwijderen planning", e));
  await deletePlan(id);
  return json({ ok: true });
});
