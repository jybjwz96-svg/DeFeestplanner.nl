import { isOwner } from "@/lib/api";
import { getAccountId } from "@/lib/auth";
import { getPhoto } from "@/lib/db/account";
import { readLocalPhoto } from "@/lib/photoStore";

type Ctx = { params: Promise<{ photoId: string }> };

/**
 * Een foto bekijken bij lokaal ontwikkelen (zonder Supabase). In productie gebruikt de site
 * tijdelijke, privé links van Supabase Storage. Alleen voor de ingelogde organisator.
 */
export async function GET(req: Request, ctx: Ctx) {
  const { photoId } = await ctx.params;
  const photo = await getPhoto(photoId);
  if (!photo || !(await getAccountId()) || !(await isOwner(photo.planId))) return new Response("Niet gevonden", { status: 404 });
  const bytes = await readLocalPhoto(photo.path);
  if (!bytes) return new Response("Niet gevonden", { status: 404 });
  const download = new URL(req.url).searchParams.has("download");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "private, no-store",
      ...(download ? { "content-disposition": `attachment; filename="foto-${photo.id.slice(0, 8)}.jpg"` } : {}),
    },
  });
}
