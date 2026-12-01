import type { Metadata } from "next";
import { listArticles, listCategories, productLinksByArticle } from "@/lib/db/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { AffiliateNotice } from "@/components/ProductLinks";

export const metadata: Metadata = { title: "Artikelencatalogus", description: "Alle feestartikelen en benodigdheden: wat je nodig hebt, hoeveel, en waar je het vindt." };
export const revalidate = 300;

export default async function CatalogusPage() {
  const [articles, categories, links] = await Promise.all([listArticles(), listCategories(), productLinksByArticle()]);
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Catalogus</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Artikelen en benodigdheden</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          {articles.length} artikelen in {categories.length} categorieën. Vul je aantal gasten in en zie direct hoeveel je nodig hebt en hoe dat is berekend.
        </p>
        <AffiliateNotice always className="mt-4" />
      </header>
      <CatalogBrowser articles={articles} categories={categories} links={links} />
    </div>
  );
}
