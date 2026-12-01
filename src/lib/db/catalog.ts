import type { Article, Category, PartyType } from "@/lib/types";
import { sqliteCatalog, supabaseCatalog, usingSupabase } from "./backend";

/** Catalogus (categorieën, artikelen, feesttypes) uit de actieve database. */
const repo = () => (usingSupabase() ? supabaseCatalog() : sqliteCatalog());

export async function listCategories(): Promise<Category[]> {
  return (await repo()).listCategories();
}
export async function listArticles(): Promise<Article[]> {
  return (await repo()).listArticles();
}
export async function getArticle(slug: string): Promise<Article | null> {
  return (await repo()).getArticle(slug);
}
export async function listPartyTypes(): Promise<PartyType[]> {
  return (await repo()).listPartyTypes();
}
export async function getPartyType(slug: string): Promise<PartyType | null> {
  return (await repo()).getPartyType(slug);
}
/** Alle feesttypes inclusief artikelen en taken. */
export async function listPartyTypesDetailed(): Promise<PartyType[]> {
  const list = await listPartyTypes();
  return (await Promise.all(list.map((p) => getPartyType(p.slug)))).filter((p): p is PartyType => !!p);
}
