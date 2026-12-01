import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Lightbulb, Users } from "lucide-react";
import { getPartyType, listArticles, listCategories, listPartyTypes } from "@/lib/db/catalog";
import { generateProposal, lineTotal } from "@/lib/planner/generate";
import { euro } from "@/lib/planner/quantity";
import { priorityLabel } from "@/data/partyTypes";
import { unitLabel } from "@/lib/types";
import { PartyVisual } from "@/components/Visuals";
import { Icon } from "@/components/Icon";
import { PriceNote } from "@/components/PriceTag";

export async function generateStaticParams() {
  return (await listPartyTypes()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = (await getPartyType((await params).slug));
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function FeestPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const party = (await getPartyType(slug));
  if (!party) notFound();
  const articles = (await listArticles());
  const categories = (await listCategories());
  const proposal = generateProposal(
    {
      partyType: party.slug, name: party.name, description: "", date: null, guests: party.defaultGuests,
      location: party.defaultLocation, budget: 0, style: "", sourcing: "mix", wishes: "",
    },
    party,
    articles,
  );
  const art = new Map(articles.map((a) => [a.slug, a]));
  const grouped = categories
    .map((c) => ({ cat: c, lines: proposal.lines.filter((l) => l.category === c.slug) }))
    .filter((g) => g.lines.length);

  return (
    <div className="pb-10">
      <section className="relative">
        <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-56 sm:h-72" size="lg" />
      </section>
      <div className="container-page -mt-16 relative">
        <div className="card p-6 sm:p-10">
          <Link href="/feesten" className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-accent">
            <ArrowLeft className="h-4 w-4" /> Alle feesten
          </Link>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h1 className="text-4xl font-semibold sm:text-5xl">{party.name}</h1>
              <p className="mt-2 text-lg text-accent">{party.tagline}</p>
              <p className="mt-5 leading-relaxed text-ink-soft">{party.description}</p>
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {party.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-sm">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-sage-soft text-sage">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <aside className="rounded-2xl bg-sand-100 p-6">
              <p className="text-sm font-semibold text-ink">Startpunt voor dit feest</p>
              <dl className="mt-4 space-y-3 text-sm">
                <Row k="Gasten" v={`${party.defaultGuests} personen`} />
                <Row k="Locatie" v={{ binnen: "Binnen", buiten: "Buiten", beide: "Binnen en buiten" }[party.defaultLocation]} />
                <Row k="Indicatie budget" v={`${euro(party.budgetPerGuest)} p.p. · ca. ${euro(party.budgetPerGuest * party.defaultGuests)}`} />
                <Row k="Stijlen" v={party.styles.join(", ")} />
              </dl>
              <Link href={`/feesten/${party.slug}/plannen`} className="btn btn-primary mt-6 w-full py-3">
                Plan dit feest <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 text-center text-xs text-ink-muted">Je past alles aan op jouw aantal gasten, budget en wensen.</p>
            </aside>
          </div>
        </div>
      </div>

      <section className="container-page mt-14">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Benodigdheden</p>
            <h2 className="mt-2 text-3xl font-semibold">Wat heb je nodig voor {party.defaultGuests} gasten?</h2>
          </div>
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <Users className="h-4 w-4" /> Totaal ca. <strong className="text-ink">{euro(Math.round(proposal.total))}</strong>
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {grouped.map(({ cat, lines }) => (
            <div key={cat.slug} className="card p-5">
              <h3 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
                <Icon name={cat.icon} className="h-5 w-5 text-accent" /> {cat.name}
              </h3>
              <ul className="mt-3 divide-y divide-sand-100">
                {lines.map((l) => (
                  <li key={l.articleSlug} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                    <span className="flex items-start gap-2.5">
                      <Icon name={art.get(l.articleSlug!)?.icon ?? "CircleHelp"} className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                      <span>
                        <span className="text-ink">{l.name}</span>
                        <span className="block text-xs text-ink-muted">
                          {l.qty} {unitLabel(l.unit, l.qty)} · {l.acquisition} · {priorityLabel(l.priority)}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ink-soft">{lineTotal(l) > 0 ? euro(lineTotal(l)) : "—"}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <PriceNote className="mt-6" />
      </section>

      <section className="container-page mt-16">
        <p className="eyebrow">Inspiratie</p>
        <h2 className="mt-2 text-3xl font-semibold">Ideeën voor jouw {party.name.toLowerCase()}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {party.inspiration.map((i) => (
            <article key={i.title} className="card p-6">
              <Lightbulb className="h-6 w-6 text-gold" strokeWidth={1.6} />
              <h3 className="mt-3 text-lg font-semibold">{i.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{i.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href={`/feesten/${party.slug}/plannen`} className="btn btn-primary px-6 py-3 text-base">
            Start met plannen <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-muted">{k}</dt>
      <dd className="text-right font-medium text-ink">{v}</dd>
    </div>
  );
}
