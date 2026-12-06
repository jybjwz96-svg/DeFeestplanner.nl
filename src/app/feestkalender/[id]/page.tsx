import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Check } from "lucide-react";
import { OCCASIONS, daysAwayLabel, upcomingOccasions } from "@/data/seasons";
import { HOLIDAY_GUIDES, guideById } from "@/data/holidayGuides";
import { longDate, todayInNL } from "@/lib/today";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";

export const revalidate = 86400;

export function generateStaticParams() {
  return HOLIDAY_GUIDES.map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const g = guideById((await params).id);
  if (!g) return {};
  return { title: g.seoTitle, description: g.description, alternates: { canonical: `/feestkalender/${g.id}` } };
}

export default async function FeestdagPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = guideById(id);
  const o = OCCASIONS.find((x) => x.id === id);
  if (!g || !o) notFound();
  const next = upcomingOccasions(todayInNL(), OCCASIONS.length).find((u) => u.occasion.id === id)!;
  const others = upcomingOccasions(todayInNL(), 4).filter((u) => u.occasion.id !== id).slice(0, 3);

  return (
    <article className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={[
          breadcrumbLd([
            ["Feestkalender", "/feestkalender"],
            [o.name, `/feestkalender/${o.id}`],
          ]),
          { "@context": "https://schema.org", "@type": "Article", headline: g.seoTitle, description: g.description, inLanguage: "nl-NL" },
        ]}
      />
      <Link href="/feestkalender" className="text-sm text-ink-muted hover:text-ink">
        ← Feestkalender
      </Link>
      <p className="eyebrow mt-4">
        {o.emoji} {o.name}
      </p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{g.seoTitle.split(":")[0]}</h1>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-ink-soft">
        <CalendarDays className="h-4 w-4" /> {longDate(next.date)}
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-dark">{daysAwayLabel(next.daysAway)}</span>
      </p>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{g.intro}</p>

      <Link href={o.href} className="btn btn-primary mt-6">
        Maak je checklist <ArrowRight className="h-4 w-4" />
      </Link>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Zo pak je het aan</h2>
        <ol className="mt-4 space-y-3">
          {g.planning.map((p, i) => (
            <li key={p.when} className="card flex gap-4 p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent">{i + 1}</span>
              <span>
                <span className="block font-semibold">{p.when}</span>
                <span className="block text-ink-soft">{p.what}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Handige tips</h2>
        <ul className="mt-4 space-y-2">
          {g.tips.map((t) => (
            <li key={t} className="flex gap-2 text-ink-soft">
              <Check className="mt-1 h-4 w-4 shrink-0 text-sage" /> {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 rounded-3xl bg-sand-50 p-6">
        <h2 className="text-xl font-semibold">Direct aan de slag</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {g.links.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-secondary btn-sm">
              {l.label}
            </Link>
          ))}
        </div>
      </section>

      {others.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Ook binnenkort</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {others.map((u) => (
              <li key={u.occasion.id}>
                <Link href={`/feestkalender/${u.occasion.id}`} className="card block p-4 transition hover:-translate-y-0.5">
                  <span className="text-xl" aria-hidden>
                    {u.occasion.emoji}
                  </span>
                  <span className="mt-1 block font-semibold">{u.occasion.name}</span>
                  <span className="block text-xs text-ink-muted">{daysAwayLabel(u.daysAway)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
