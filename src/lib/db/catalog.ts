import { ARTICLES } from "@/data/articles";
import { CATEGORIES } from "@/data/categories";
import { PARTY_TYPES } from "@/data/partyTypes";
import type { Article, Category, PartyType, ProductLink } from "@/lib/types";
import { sqliteCatalog, supabaseCatalog, usingSupabase } from "./backend";

/**
 * Catalogus (categorieën, artikelen, feesttypes) en productlinks uit de actieve database.
 *
 * Is de database tijdelijk onbereikbaar, dan vallen catalogus-leesacties terug op
 * dezelfde gegevens uit src/data, zodat feestpagina's en de assistent blijven werken.
 * Productlinks bestaan alleen in de database; bij een storing tonen we er dan geen.
 */
const repo = () => (usingSupabase() ? supabaseCatalog() : sqliteCatalog());

async function withFallback<T>(what: string, fn: () => Promise<T> | T, fallback: () => T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error(`[catalogus] ${what} uit de database mislukt, terugval op src/data:`, e instanceof Error ? e.message : e);
    return fallback();
  }
}

const codeParty = (p: PartyType, details: boolean): PartyType => (details ? p : { ...p, items: [], tasks: [] });

export async function listCategories(): Promise<Category[]> {
  return withFallback("categorieën", async () => (await repo()).listCategories(), () => CATEGORIES);
}
export async function listArticles(): Promise<Article[]> {
  return withFallback("artikelen", async () => (await repo()).listArticles(), () => ARTICLES);
}
export async function getArticle(slug: string): Promise<Article | null> {
  return withFallback("artikel", async () => (await repo()).getArticle(slug), () => ARTICLES.find((a) => a.slug === slug) ?? null);
}
export async function listPartyTypes(): Promise<PartyType[]> {
  return withFallback("feesttypes", async () => (await repo()).listPartyTypes(), () => PARTY_TYPES.map((p) => codeParty(p, false)));
}
export async function getPartyType(slug: string): Promise<PartyType | null> {
  return withFallback("feesttype", async () => (await repo()).getPartyType(slug), () => PARTY_TYPES.find((p) => p.slug === slug) ?? null);
}
/** Alle feesttypes inclusief artikelen en taken. */
export async function listPartyTypesDetailed(): Promise<PartyType[]> {
  const list = await listPartyTypes();
  return (await Promise.all(list.map((p) => getPartyType(p.slug)))).filter((p): p is PartyType => !!p);
}

export async function listProductLinks(): Promise<ProductLink[]> {
  return withFallback("productlinks", async () => (await repo()).listProductLinks(), () => []);
}

/** Productlinks gegroepeerd per artikel (voor in de UI). */
export async function productLinksByArticle(): Promise<Record<string, ProductLink[]>> {
  const out: Record<string, ProductLink[]> = {};
  for (const l of await listProductLinks()) (out[l.articleSlug] ??= []).push(l);
  return out;
}

/** Productlink toevoegen (alleen vanaf /beheer). */
export async function addProductLink(l: { articleSlug: string; provider: string; label: string; url: string; imageUrl: string | null }): Promise<void> {
  await (await repo()).addProductLink(l);
}

/** Productlink verbergen; de gegevens blijven in de database staan. */
export async function hideProductLink(id: number): Promise<void> {
  await (await repo()).hideProductLink(id);
}
