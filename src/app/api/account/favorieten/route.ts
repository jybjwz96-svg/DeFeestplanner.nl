import { ApiError, handle, json, parseBody } from "@/lib/api";
import { requireAccountId } from "@/lib/auth";
import { MAX_FAVORITES, listFavorites, setFavorite } from "@/lib/db/account";
import { favoriteSchema } from "@/lib/accountValidation";

/** Welke pagina's staan in je favorieten? (null = niet ingelogd, dan toont het hartje "log in") */
export const GET = handle(async () => {
  const { getAccountId } = await import("@/lib/auth");
  const id = await getAccountId();
  if (!id) return json({ loggedIn: false, paths: [] });
  const favs = await listFavorites(id).catch(() => []);
  return json({ loggedIn: true, paths: favs.map((f) => f.path) });
});

export const POST = handle(async (req: Request) => {
  const id = await requireAccountId();
  const f = await parseBody(req, favoriteSchema);
  if (f.on && (await listFavorites(id)).length >= MAX_FAVORITES) throw new ApiError(422, `Je kunt maximaal ${MAX_FAVORITES} favorieten bewaren.`);
  const on = await setFavorite(id, { path: f.path, title: f.title, kind: f.kind }, f.on);
  return json({ on });
});
