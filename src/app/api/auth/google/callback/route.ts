import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getOwnerId, setOwnerId } from "@/lib/api";
import { OAUTH_COOKIE, callbackUrl, exchangeGoogleCode, googleEnabled, safeBack, setAccountCookie, type OAuthState } from "@/lib/auth";
import { createAccount, findAccountBySub, getAccount, touchAccount } from "@/lib/db/account";
import { transferOwner } from "@/lib/db/owner";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });

/** Google stuurt de bezoeker hier terug na het kiezen van een account. */
export async function GET(req: Request) {
  if (!googleEnabled()) return go("/inloggen?fout=uit");
  const jar = await cookies();
  const raw = jar.get(OAUTH_COOKIE)?.value;
  jar.delete({ name: OAUTH_COOKIE, path: "/api/auth" });
  const url = new URL(req.url);
  if (url.searchParams.get("error")) return go("/inloggen?fout=geannuleerd");
  let s: OAuthState | null = null;
  try {
    s = raw ? (JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as OAuthState) : null;
  } catch {
    s = null;
  }
  const code = url.searchParams.get("code");
  if (!s || !code || url.searchParams.get("state") !== s.state) return go("/inloggen?fout=verlopen");

  try {
    const user = await exchangeGoogleCode(code, s.verifier, callbackUrl(req));
    if (!user) return go("/inloggen?fout=google");

    const current = await getOwnerId();
    let account = await findAccountBySub(user.sub);
    let isNew = false;
    if (account) {
      // Bestaand account: wat dit apparaat al had (zonder account gemaakt) gaat mee naar het account.
      if (current && current !== account.id && !(await getAccount(current))) await transferOwner(current, account.id);
      await touchAccount(account.id, { email: user.email, name: user.name, newsletterOptIn: s.newsletter });
    } else {
      // Nieuw account: hergebruik de eigenaar-sleutel van dit apparaat, zodat bestaande feesten erbij horen.
      const id = current && !(await getAccount(current)) ? current : crypto.randomUUID();
      account = await createAccount({ id, sub: user.sub, email: user.email, name: user.name, newsletter: s.newsletter });
      isNew = true;
    }
    await setOwnerId(account.id);
    await setAccountCookie(account.id);
    const back = safeBack(s.back);
    return go(isNew ? `/account?welkom=1${back !== "/account" ? `&terug=${encodeURIComponent(back)}` : ""}` : back);
  } catch (e) {
    console.error("[inloggen]", e);
    return go("/inloggen?fout=opslag");
  }
}
