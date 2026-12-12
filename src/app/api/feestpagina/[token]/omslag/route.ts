import { getPartyPageByToken } from "@/lib/db/accountExtra";
import { readLocalPhoto, signedUrl } from "@/lib/photoStore";

type Ctx = { params: Promise<{ token: string }> };

/**
 * Omslagfoto van een feestpagina. Iedereen met de (geheime) link van de pagina mag hem zien,
 * net als de pagina zelf. Productie: doorsturen naar een tijdelijke Supabase-link.
 */
export async function GET(_req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const page = await getPartyPageByToken(token).catch(() => null);
  if (!page?.coverPath || !page.published) return new Response("Niet gevonden", { status: 404 });
  const url = await signedUrl(page.coverPath, 3600).catch(() => null);
  if (url) return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, max-age=1800" } });
  const bytes = await readLocalPhoto(page.coverPath);
  if (!bytes) return new Response("Niet gevonden", { status: 404 });
  return new Response(new Uint8Array(bytes), { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=600" } });
}
