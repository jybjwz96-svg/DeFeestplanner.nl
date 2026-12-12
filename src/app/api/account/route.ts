import { z } from "zod";
import { handle, json, parseBody } from "@/lib/api";
import { clearAccountCookies, requireAccountId } from "@/lib/auth";
import { deleteAccount, setNewsletter } from "@/lib/db/account";
import { listPlansForOwner } from "@/lib/db/plans";
import { deletePlanMedia } from "@/lib/photoStore";

const patch = z.object({ newsletter: z.boolean() });

/** Nieuwsbrief aan/uit (vrijwillig, altijd weer uit te zetten). */
export const PATCH = handle(async (req: Request) => {
  const id = await requireAccountId();
  const { newsletter } = await parseBody(req, patch);
  await setNewsletter(id, newsletter);
  return json({ ok: true, newsletter });
});

/**
 * Account verwijderen: account, Mijn mensen, favorieten, terugblikken-koppeling en alle fotomuren/foto's.
 * Je planningen en lijsten blijven op dit apparaat staan (zoals zonder account).
 */
export const DELETE = handle(async () => {
  const id = await requireAccountId();
  const plans = await listPlansForOwner(id).catch(() => []);
  for (const p of plans) await deletePlanMedia(p.plan.id).catch((e) => console.error("[account] fotomuur weghalen", e));
  await deleteAccount(id);
  await clearAccountCookies();
  return json({ ok: true });
});
