import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/SmartLink";
import { BolThumb } from "@/components/BolTopPicks";
import { ShopButtons } from "@/components/ShopButtons";
import { AffiliateNotice } from "@/components/ProductLinks";
import { ArrowRight, Clock, Lightbulb, UserCheck, Users } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { KIDS_AGES, kidsAgeBySlug } from "@/data/kidsAges";
import { KIDS_THEME_META, fitsAge } from "@/data/kidsThemeMeta";
import { THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { unsplash, unsplashSrcSet } from "@/data/styles";

export function generateStaticParams() {
  return KIDS_AGES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = kidsAgeBySlug((await params).slug);
  if (!a) return {};
  return { title: a.title, description: a.description, alternates: { canonical: `/kinderfeestjes/${a.slug}` }, openGraph: { title: a.title, description: a.description, type: "article", images: [{ url: unsplash(a.photo.id, 1200), alt: a.photo.alt }] } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = kidsAgeBySlug((await params).slug);
  if (!a) notFound();
  // Thema's die bij deze leeftijd passen; de meest gerichte (kleinste leeftijdsbereik) eerst.
  const themes = THEME_GUIDES.filter((g) => KIDS_THEME_META[g.slug] && fitsAge(KIDS_THEME_META[g.slug], a)).sort((x, y) => {
    const mx = KIDS_THEME_META[x.slug].age, my = KIDS_THEME_META[y.slug].age;
    return mx[1] - mx[0] - (my[1] - my[0]);
  });
  const shown = themes.slice(0, 12);
  const photo = unsplash(a.photo.id, 1200);
  return (
    <article className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={breadcrumbLd([
          ["Kinderfeestjes", "/kinderfeestjes"],
          [`${a.min}-${a.max} jaar`, `/kinderfeestjes/${a.slug}`],
        ])}
      />
      <Link href="/kinderfeestjes#leeftijd" className="text-sm text-ink-muted hover:text-ink">
        ← Alle kinderfeestjes
      </Link>
      <p className="eyebrow mt-4">🎂 Kinderfeestje per leeftijd</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{a.h1}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{a.intro}</p>
      <ul className="mt-4 flex flex-wrap gap-2 text-sm">
        <li className="chip border-sand-200 bg-white text-ink-soft">
          <Clock className="h-3.5 w-3.5" /> {a.facts.duration}
        </li>
        <li className="chip border-sand-200 bg-white text-ink-soft">
          <Users className="h-3.5 w-3.5" /> {a.facts.kids}
        </li>
        <li className="chip border-sand-200 bg-white text-ink-soft">
          <UserCheck className="h-3.5 w-3.5" /> {a.facts.helpers}
        </li>
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} srcSet={unsplashSrcSet(photo, [320, 640, 1000, 1400])} sizes="(min-width: 768px) 768px, 100vw" alt={a.photo.alt} className="mt-6 h-44 w-full rounded-3xl object-cover sm:h-72" fetchPriority="high" />

      <section className="mt-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Voorbeeldprogramma</h2>
        <ol className="card mt-4 divide-y divide-sand-100">
          {a.program.map((p) => (
            <li key={p.time} className="flex gap-4 px-5 py-3">
              <span className="w-12 shrink-0 font-semibold text-accent">{p.time}</span>
              <span className="text-ink-soft">{p.what}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Spelletjes die werken</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {a.games.map((g) => (
            <li key={g.name} className="card p-4">
              <h3 className="font-semibold">{g.name}</h3>
              <p className="mt-1 text-sm text-ink-soft">{g.how}</p>
              {g.search && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <BolThumb query={g.search} />
                  <ShopButtons query={g.search} />
                </div>
              )}
            </li>
          ))}
        </ul>
        <AffiliateNotice always className="mt-3" />
        <Link href="/spelletjes" className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
          Meer spelletjes voor kinderfeestjes →
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Thema&apos;s voor {a.min} tot {a.max} jaar</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((g) => {
            const ph = shopGuidePhoto(g.slug, 400, 240);
            return (
              <li key={g.slug}>
                <Link href={shopGuidePath(g)} className="card block overflow-hidden transition hover:-translate-y-0.5">
                  {ph && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ph.src} alt={ph.alt} className="h-24 w-full object-cover" loading="lazy" />
                  )}
                  <span className="block p-3 text-sm font-semibold">
                    {g.emoji} {g.short}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {themes.length > shown.length && (
          <Link href="/kinderfeestjes#themas" className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
            Alle {themes.length} thema&apos;s voor deze leeftijd →
          </Link>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">Tips</h2>
        <ul className="card mt-4 space-y-2 p-5">
          {a.tips.map((t) => (
            <li key={t} className="flex gap-2 text-sm text-ink-soft">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {t}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link href="/feesten/kinderfeest#checklist" className="card flex items-center justify-between gap-3 bg-accent-soft/60 p-5 font-semibold transition hover:-translate-y-0.5">
          Maak je kinderfeest-checklist <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/kinderfeestjes#verkleden" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          Verkleden voor kinderen <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      <Faq items={a.faq} className="mt-10" />

      <nav aria-label="Andere leeftijden" className="mt-10">
        <h2 className="text-xl font-semibold">Andere leeftijden</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {KIDS_AGES.filter((x) => x.slug !== a.slug).map((x) => (
            <li key={x.slug}>
              <Link href={`/kinderfeestjes/${x.slug}`} className="chip border-sand-200 bg-white text-ink-soft hover:border-accent hover:text-accent">
                {x.min}-{x.max} jaar
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
