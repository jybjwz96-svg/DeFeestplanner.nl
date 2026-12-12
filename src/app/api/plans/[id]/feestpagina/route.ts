import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { deletePartyPage, savePartyPage } from "@/lib/db/accountExtra";
import { partyPageSchema } from "@/lib/accountValidation";
import { removeFiles } from "@/lib/photoStore";

type Ctx = { params: Promise<{ id: string }> };

/** Persoonlijke feestpagina bewaren (alleen ingelogde organisator). */
export const PUT = handle(async (req: Request, ctx: Ctx) => {
  await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const { data, published } = await parseBody(req, partyPageSchema);
  return json({ page: await savePartyPage(id, data, published) });
});

/** Feestpagina verwijderen (de link werkt daarna niet meer). */
export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  const cover = await deletePartyPage(id);
  if (cover) await removeFiles([cover]);
  return json({ ok: true });
});
