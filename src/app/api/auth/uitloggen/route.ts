import { cookies } from "next/headers";
import { OWNER_COOKIE } from "@/lib/api";
import { clearAccountCookies } from "@/lib/auth";

/**
 * Uitloggen (formulier-POST). Ook de eigenaar-cookie gaat weg, zodat iemand anders op dit apparaat
 * je feesten niet meer ziet. Alles blijft veilig in je account; opnieuw inloggen = alles terug.
 */
export async function POST() {
  const jar = await cookies();
  await clearAccountCookies();
  jar.delete(OWNER_COOKIE);
  return new Response(null, { status: 303, headers: { Location: "/inloggen?uitgelogd=1" } });
}
