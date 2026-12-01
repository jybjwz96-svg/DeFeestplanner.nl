import { z } from "zod";
import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { addCategory } from "@/lib/db/plans";

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle(async (req: Request, ctx: Ctx) => {
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const { name } = await parseBody(req, z.object({ name: z.string().trim().min(2, "Geef de categorie een naam").max(60) }));
  await addCategory(id, name);
  return json({ ok: true, name }, 201);
});
