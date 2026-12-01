import { handle, json, requireAccess } from "@/lib/api";
import { resetEditToken } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

/** Nieuwe helperlink maken; de oude link werkt daarna niet meer. */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  return json({ editToken: await resetEditToken(id) });
});
