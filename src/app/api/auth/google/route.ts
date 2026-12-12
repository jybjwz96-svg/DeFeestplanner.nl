import { cookies } from "next/headers";
import { OAUTH_COOKIE, callbackUrl, googleAuthUrl, googleEnabled, newOAuthState } from "@/lib/auth";

/** Start inloggen met Google. ?terug=/pad  ?nieuwsbrief=1 (vrijwillig vinkje op /inloggen). */
export async function GET(req: Request) {
  if (!googleEnabled()) return new Response(null, { status: 303, headers: { Location: "/inloggen?fout=uit" } });
  const url = new URL(req.url);
  const s = newOAuthState(url.searchParams.get("terug") ?? "/account", url.searchParams.get("nieuwsbrief") === "1");
  (await cookies()).set(OAUTH_COOKIE, Buffer.from(JSON.stringify(s)).toString("base64url"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth",
    maxAge: 600,
  });
  return new Response(null, { status: 303, headers: { Location: googleAuthUrl(s, callbackUrl(req)), "Cache-Control": "no-store" } });
}
