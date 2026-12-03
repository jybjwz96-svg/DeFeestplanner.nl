import { goTo, adminEnabled, checkPassword, setAdminCookie } from "@/lib/admin";

/** Inloggen op /beheer (formulier-POST). Bij een fout wachtwoord even wachten tegen raden. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const pw = String(form?.get("wachtwoord") ?? "");
  if (!adminEnabled() || !checkPassword(pw)) {
    await new Promise((r) => setTimeout(r, 1500));
    return goTo("/beheer?fout=1");
  }
  await setAdminCookie();
  return goTo("/beheer");
}
