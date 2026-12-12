import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { deletePerson, updatePerson } from "@/lib/db/account";
import { personSchema } from "@/lib/accountValidation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  const p = await parseBody(req, personSchema);
  if (!(await updatePerson(acc, id, p))) throw new ApiError(404, "Deze persoon bestaat niet (meer).");
  return json({ person: { id, ...p } });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const acc = await requireAccountId();
  const { id } = await ctx.params;
  await deletePerson(acc, id);
  return json({ ok: true });
});
