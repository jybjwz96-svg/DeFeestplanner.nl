import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { getPartyType, listArticles, listPartyTypes, productLinksByArticle } from "@/lib/db/catalog";
import { shopArticlesFor } from "@/lib/shopping";
import { Icon } from "@/components/Icon";
import { AffiliateNotice, ProductLinks } from "@/components/ProductLinks";
import { upcomingOccasions } from "@/data/seasons";

export const metadata: Metadata = {
  title: "Feestartikelen shoppen per feest",
  description: "Kies je feest en zie meteen de spullen die erbij passen: decoratie, verlichting, servies en spelletjes, met één klik naar de webshop.",
  alternates: { canonical: "/aanbiedingen" },
};

export default async function AanbiedingenPage({ searchParams }: { searchParams: Promise<{ feest?: string | string[] }> }) {
  const { feest } = await searchParams;
  const [parties, articles, links] = await Promise.all([listPartyTypes(), listArticles(), productLinksByArticle()]);
  const soon = upcomingOccasions(new Date(), 4)
    .map((o) => o.occasion.href.match(/^\/feesten\/([\w-]+)/)?.[1])
    .filter((s): s is string => !!s && parties.some((p) => p.slug === s));
  const slug = typeof feest === "string" && parties.some((p) => p.slug === feest) ? feest : (soon[0] ?? parties[0]?.slug);
  const party = (await getPartyType(slug)) ?? parties.find((p) => p.slug === slug)!;
  const list = shopArticlesFor(party, articles);

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Shoppen</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Shoppen voor je feest</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Kies je feest en zie meteen de spullen die erbij passen. Met één klik zoek je ze op bij de webshop, zodat je de actuele prijzen en aanbiedingen ziet.
      </p>

      <nav className="no-print mt-6 flex flex-wrap gap-2" aria-label="Kies een feest">
        {parties.map((p) => (
          <Link
            key={p.slug}
            href={`/aanbiedingen?feest=${p.slug}`}
            scroll={false}
            aria-current={p.slug === slug ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition ${
              p.slug === slug ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"
            }`}
          >
            <Icon name={p.icon} className="h-3.5 w-3.5" /> {p.name}
            {soon.includes(p.slug) && p.slug !== slug && <span className="rounded-full bg-accent-soft px-1.5 text-[10px] font-semibold text-accent-dark">binnenkort</span>}
          </Link>
        ))}
      </nav>

      <h2 className="mt-10 text-2xl font-semibold">Past bij: {party.name}</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {list.map(({ article, priority }) => (
          <li key={article.slug} className="card flex flex-col p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <Icon name={article.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold leading-snug">{article.name}</h2>
                {priority === "essentieel" && <span className="chip mt-1 border-accent/30 bg-accent-soft text-accent-dark">onmisbaar</span>}
              </div>
            </div>
            {article.description && <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{article.description}</p>}
            <div className="mt-4">
              <ProductLinks article={article} links={links[article.slug] ?? []} compact />
            </div>
          </li>
        ))}
      </ul>

      <AffiliateNotice className="mt-6" />

      <section className="card mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-3">
          <ShoppingBag className="mt-1 h-6 w-6 shrink-0 text-accent" />
          <div>
            <h2 className="text-xl font-semibold">Weet je nog niet hoeveel je nodig hebt?</h2>
            <p className="mt-1 text-ink-soft">De planner rekent het uit voor jouw aantal gasten en houdt bij wat je al hebt.</p>
          </div>
        </div>
        <Link href={`/feesten/${party.slug}`} className="btn btn-primary shrink-0">
          Naar de planner <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
