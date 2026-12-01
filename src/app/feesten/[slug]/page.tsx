import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Lightbulb, Mail } from "lucide-react";
import { getPartyType, listArticles, listCategories, listPartyTypes, productLinksByArticle } from "@/lib/db/catalog";
import { PartyVisual } from "@/components/Visuals";
import { PartyPlanner } from "@/components/checklist/PartyPlanner";

/** Productlinks worden in de database beheerd; elke 5 minuten opnieuw ophalen. */
export const revalidate = 300;

export async function generateStaticParams() {
  return (await listPartyTypes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPartyType((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function FeestPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const party = await getPartyType(slug);
  if (!party) notFound();
  const [articles, categories, links] = await Promise.all([listArticles(), listCategories(), productLinksByArticle()]);

  return (
    <div className="pb-10">
      <section className="relative">
        <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-64 sm:h-96" size="lg" iconAlign="end" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="container-page absolute inset-x-0 bottom-0 pb-8 text-white">
          <Link href="/feesten" className="inline-flex items-center gap-1 text-sm text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Alle feesten
          </Link>
          <h1 className="mt-2 text-4xl font-semibold drop-shadow sm:text-6xl">{party.name}</h1>
          <p className="mt-2 max-w-2xl text-lg text-white/90">{party.tagline}</p>
          <Link href={`/uitnodiging?feest=${party.slug}`} className="btn mt-4 bg-white/90 text-ink hover:bg-white">
            <Mail className="h-4 w-4" /> Maak een uitnodiging
          </Link>
        </div>
      </section>

      <div className="container-page mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <p className="text-lg leading-relaxed text-ink-soft">{party.description}</p>
        <ul className="grid grid-cols-2 gap-2 self-start">
          {party.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {h}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-page mt-10">
        <PartyPlanner party={party} articles={articles} categories={categories} links={links} />
      </div>

      <section className="container-page mt-16">
        <p className="eyebrow">Inspiratie</p>
        <h2 className="mt-2 text-3xl font-semibold">Ideeën voor jouw {party.name.toLowerCase()}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {party.inspiration.map((i) => (
            <article key={i.title} className="card p-6">
              <Lightbulb className="h-6 w-6 text-gold" strokeWidth={1.6} />
              <h3 className="mt-3 text-lg font-semibold">{i.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{i.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
