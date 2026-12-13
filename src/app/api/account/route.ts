import { z } from "zod";
import { handle, json, parseBody } from "@/lib/api";
import { clearAccountCookies, requireAccountId } from "@/lib/auth";
import { deleteAccount, setNewsletter } from "@/lib/db/account";
import { deletePlan, listPlansForOwner } from "@/lib/db/plans";
import { deleteWishlist, listWishlists } from "@/lib/db/wishlists";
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
 * Account verwijderen: account, profiel, vrienden, chatberichten, Mijn mensen, favorieten en alle fotomuren/foto's.
 * Standaard gaan ook je opgeslagen planningen en lijsten mee weg (AVG: recht op verwijdering).
 * Met ?bewaarFeesten=1 blijven die op dit apparaat staan, zoals zonder account.
 */
export const DELETE = handle(async (req: Request) => {
  const id = await requireAccountId();
  const keepPlans = new URL(req.url).searchParams.get("bewaarFeesten") === "1";
  const plans = await listPlansForOwner(id).catch(() => []);
  for (const p of plans) await deletePlanMedia(p.plan.id).catch((e) => console.error("[account] fotomuur weghalen", e));
  if (!keepPlans) {
    for (const p of plans) await deletePlan(p.plan.id);
    for (const l of await listWishlists(id).catch(() => [])) await deleteWishlist(l.id);
  }
  await deleteAccount(id);
  await clearAccountCookies();
  return json({ ok: true });
});
