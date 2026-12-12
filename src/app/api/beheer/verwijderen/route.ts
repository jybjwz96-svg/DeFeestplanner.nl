import { goTo, isAdmin } from "@/lib/admin";
import { deletePlan } from "@/lib/db/plans";
import { deletePlanMedia } from "@/lib/photoStore";

/** Verwijder een planning vanaf de beheerpagina (bijvoorbeeld op verzoek van de bezoeker). */
export async function POST(req: Request) {
  if (!(await isAdmin())) return goTo("/beheer");
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(id)) {
    await deletePlanMedia(id).catch((e) => console.error("[fotomuur] weghalen", e));
    await deletePlan(id);
  }
  return goTo("/beheer?verwijderd=1");
}
