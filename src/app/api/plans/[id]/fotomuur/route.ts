import { z } from "zod";
import { handle, json, parseBody, requireAccess } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { createWall, getWall, renewWallToken, setWallOpen } from "@/lib/db/account";
import { deleteWall } from "@/lib/photoStore";

type Ctx = { params: Promise<{ id: string }> };

/** Alleen de ingelogde organisator beheert de fotomuur. */
async function guard(req: Request, ctx: Ctx) {
  await requireAccountId();
  const { id } = await ctx.params;
  await requireAccess(id, req, "eigenaar");
  return id;
}

/** Fotomuur aanzetten (maakt de geheime link/QR-code). */
export const POST = handle(async (req: Request, ctx: Ctx) => {
  const id = await guard(req, ctx);
  return json({ wall: await createWall(id) }, 201);
});

const patch = z.object({ open: z.boolean().optional(), renew: z.boolean().optional() });

/** Uploaden pauzeren/hervatten of een nieuwe link maken (oude QR-code werkt dan niet meer). */
export const PATCH = handle(async (req: Request, ctx: Ctx) => {
  const id = await guard(req, ctx);
  const p = await parseBody(req, patch);
  if (p.open !== undefined) await setWallOpen(id, p.open);
  if (p.renew) await renewWallToken(id);
  return json({ wall: await getWall(id) });
});

/** Fotomuur en alle foto's direct verwijderen. */
export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const id = await guard(req, ctx);
  await deleteWall(id);
  return json({ ok: true });
});
