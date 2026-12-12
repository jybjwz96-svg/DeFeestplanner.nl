import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { GUIDES, GUIDES_UPDATED, guideBySlug } from "@/data/guides";
import { JsonLd, articleLd, breadcrumbLd } from "@/components/JsonLd";
import { PinButton } from "@/components/PinButton";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import { Faq } from "@/components/Faq";
import { GearBlock } from "@/components/ShopButtons";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/gidsen/${g.slug}` }, openGraph: { title: g.title, description: g.description, type: "article", siteName: "De Feestplanners", locale: "nl_NL" } };
}

export default async function GidsPage({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const i = GUIDES.findIndex((x) => x.slug === g.slug);
  const others = [1, 2, 3].map((n) => GUIDES[(i + n) % GUIDES.length]);

  return (
    <article className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={[
          breadcrumbLd([
            ["Gidsen", "/gidsen"],
            [g.short, `/gidsen/${g.slug}`],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: g.title,
            description: g.description,
            inLanguage: "nl-NL",
            step: g.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
          },
          articleLd({ title: g.title, description: g.description, path: `/gidsen/${g.slug}`, published: "2026-12-04", modified: GUIDES_UPDATED }),
        ]}
      />
      <Link href="/gidsen" className="text-sm text-ink-muted hover:text-ink">
        ← Alle gidsen
      </Link>
      <p className="eyebrow mt-4">
        {g.emoji} Gids
      </p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{g.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{g.intro}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <PinButton kind="gids" slug={g.slug} />
        <FavoriteButton path={`/gidsen/${g.slug}`} title={g.title} kind="Gids" />
      </div>

      <ol className="mt-8 space-y-6">
        {g.steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent">{i + 1}</span>
            <div>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-1 leading-relaxed text-ink-soft">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>

      {g.extra && g.extra.length > 0 && (
        <div className="mt-10 space-y-6">
          {g.extra.map((x) => (
            <section key={x.title}>
              <h2 className="text-2xl font-semibold">{x.title}</h2>
              <p className="mt-2 leading-relaxed text-ink-soft">{x.text}</p>
            </section>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-3xl bg-accent-soft/60 p-6">
        <p className="font-display text-xl font-semibold">Alles op een rij in je eigen checklist</p>
        <p className="mt-1 text-sm text-ink-soft">Gratis en zonder account. De planner rekent uit hoeveel je nodig hebt voor jouw aantal gasten.</p>
        <Link href={g.cta.href} className="btn btn-primary mt-4">
          {g.cta.label} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <GearBlock items={g.shop ?? []} title="Dit heb je nodig" intro="Handig om op tijd in huis te halen." />

      <Faq items={g.faq} className="mt-10" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Handig voor je feest</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {g.related.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-secondary btn-sm">
              {l.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Meer gidsen</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/gidsen/${o.slug}`} className="card block p-4 transition hover:-translate-y-0.5">
                <span className="text-xl" aria-hidden>
                  {o.emoji}
                </span>
                <span className="mt-1 block text-sm font-semibold">{o.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
