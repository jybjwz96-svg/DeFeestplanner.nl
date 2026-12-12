import { goTo, isAdmin } from "@/lib/admin";
import { clearErrors } from "@/lib/db/errors";

/** Foutmelder op /beheer: één melding of alles wissen ("opgelost"). */
export async function POST(req: Request) {
  if (!(await isAdmin())) return goTo("/beheer");
  const form = await req.formData().catch(() => null);
  const key = String(form?.get("key") ?? "");
  await clearErrors(key && /^[a-z0-9-]{1,40}$/.test(key) ? key : undefined).catch((e) => console.error("[foutmelder] wissen", e));
  return goTo("/beheer#fouten");
}
