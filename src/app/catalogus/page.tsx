import type { Metadata } from "next";
import { listArticles, listCategories } from "@/lib/db/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { PriceNote } from "@/components/PriceTag";

export const metadata: Metadata = { title: "Artikelencatalogus", description: "Alle feestartikelen en benodigdheden met richtprijzen om te kopen of te huren." };

export default async function CatalogusPage() {
  const articles = (await listArticles());
  const categories = (await listCategories());
  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Catalogus</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Artikelen en benodigdheden</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">
          {articles.length} artikelen in {categories.length} categorieën, met hoeveel je ervan nodig hebt en een richtprijs om te kopen of te huren.
        </p>
        <PriceNote className="mt-4" />
      </header>
      <CatalogBrowser articles={articles} categories={categories} />
    </div>
  );
}
