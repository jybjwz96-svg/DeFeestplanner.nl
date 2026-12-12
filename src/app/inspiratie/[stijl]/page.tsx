import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/SmartLink";
import { ArrowRight, Lightbulb } from "lucide-react";
import { STYLES, styleById, unsplash, unsplashSrcSet } from "@/data/styles";
import { STYLE_EXTRAS } from "@/data/styleExtras";
import { ARTICLES } from "@/data/articles";
import { SNACKS } from "@/data/snacks";
import { COCKTAILS } from "@/data/cocktails";
import { COSTUME_THEMES } from "@/data/costumes";
import { PARTY_TYPES } from "@/data/partyTypes";
import { IdeaGroup, IdeaRow } from "@/components/ideas/IdeaGroup";
import { SnackDetails, EFFORT } from "@/components/ideas/SnackCard";
import { ShopButtons } from "@/components/ShopButtons";
import { BolThumb } from "@/components/BolTopPicks";
import { PinButton } from "@/components/PinButton";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return STYLES.map((s) => ({ stijl: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ stijl: string }> }): Promise<Metadata> {
  const s = styleById((await params).stijl);
  if (!s) return {};
  const title = `${s.name} feest: versiering, hapjes, cocktails en sfeer`;
  const description = `Een feest in ${s.name.toLowerCase()}-stijl? ${s.tagline}. Sfeerbeelden, versiering, hapjes, cocktails en outfits die erbij passen.`.slice(0, 170);
  return { title, description, alternates: { canonical: `/inspiratie/${s.id}` }, openGraph: { title, description, siteName: "De Feestplanners", locale: "nl_NL", images: s.photos[0] ? [{ url: unsplash(s.photos[0].id, 1200, 630), alt: s.photos[0].alt }] : undefined } };
}

export default async function StijlPage({ params }: { params: Promise<{ stijl: string }> }) {
  const s = styleById((await params).stijl);
  if (!s) notFound();
  const x = STYLE_EXTRAS[s.id];
  const decor = s.articles.map((slug) => ARTICLES.find((a) => a.slug === slug)).filter((a) => !!a);
  const snacks = (x?.snacks ?? []).map((id) => SNACKS.find((n) => n.id === id)).filter((n) => !!n);
  const drinks = (x?.drinks ?? []).map((id) => COCKTAILS.find((c) => c.id === id)).filter((c) => !!c);
  const costume = x?.costume ? COSTUME_THEMES.find((c) => c.id === x.costume) : undefined;
  const parties = (x?.parties ?? []).map((slug) => PARTY_TYPES.find((p) => p.slug === slug)).filter((p) => !!p);
  const others = STYLES.filter((o) => o.id !== s.id).slice(0, 8);
  const [first, ...rest] = s.photos;

  return (
    <article className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([["Inspiratie", "/inspiratie"], [s.name, `/inspiratie/${s.id}`]])} />
      <Link href="/inspiratie" className="text-sm text-ink-muted hover:text-ink">
        ← Alle stijlen
      </Link>
      <p className="eyebrow mt-4">Feeststijl</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{s.name}</h1>
      <p className="mt-2 text-lg text-ink-soft">{s.tagline}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <PinButton kind="stijl" slug={s.id} />
        <FavoriteButton path={`/inspiratie/${s.id}`} title={`Stijl ${s.name}`} kind="Feeststijl" />
      </div>

      {first && (
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={unsplash(first.id, 1200, 800)} srcSet={unsplashSrcSet(unsplash(first.id, 1200), [480, 800, 1200])} sizes="(min-width: 640px) 600px, 100vw" alt={first.alt} className="col-span-2 h-56 w-full rounded-2xl object-cover sm:row-span-2 sm:h-80" fetchPriority="high" />
          {rest.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={unsplash(p.id, 600, 400)} alt={p.alt} className="h-32 w-full rounded-2xl object-cover sm:h-[9.75rem]" loading="lazy" />
          ))}
        </div>
      )}
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl leading-relaxed text-ink-soft">{s.description}</p>
        <div className="flex shrink-0 gap-2" aria-label="Kleuren van deze stijl">
          {s.palette.map((c) => (
            <span key={c} className="h-8 w-8 rounded-full ring-2 ring-white shadow" style={{ background: c }} />
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {decor.length > 0 && (
          <IdeaGroup id="versiering" title="Versiering" emoji="🎈" count={decor.length} open>
            {decor.map((a) => (
              <div key={a.slug} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 px-5 py-3">
                <div className="flex min-w-0 gap-2.5">
                  <BolThumb query={`${a.searchQuery} ${s.searchWord}`} className="mt-0.5" />
                  <div>
                  <h3 className="font-semibold">{a.name.replace(/\s*\(.*?\)/g, "")}</h3>
                  <p className="text-sm text-ink-soft">{a.description}</p>
                  </div>
                </div>
                <ShopButtons query={`${a.searchQuery} ${s.searchWord}`} />
              </div>
            ))}
          </IdeaGroup>
        )}
        {snacks.length > 0 && (
          <IdeaGroup id="hapjes" title="Hapjes" emoji="🍢" count={snacks.length}>
            {snacks.map((n) => (
              <IdeaRow key={n.id} id={`hapje-${n.id}`} emoji={n.emoji} title={n.name} sub={EFFORT[n.effort]}>
                <SnackDetails s={n} />
              </IdeaRow>
            ))}
          </IdeaGroup>
        )}
        {drinks.length > 0 && (
          <IdeaGroup id="drankjes" title="Cocktails en drankjes" emoji="🍹" count={drinks.length}>
            {drinks.map((c) => (
              <Link key={c.id} href={`/cocktails#${c.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-sand-50">
                <span className="h-9 w-9 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }} aria-hidden />
                <span className="flex-1">
                  <span className="block font-semibold">{c.name}</span>
                  <span className="text-xs text-ink-muted">{c.alcoholFree ? "Alcoholvrij" : "Cocktail (18+)"} · recept en boodschappen</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </Link>
            ))}
          </IdeaGroup>
        )}
        {costume && (
          <IdeaGroup id="kleding" title={`Kleding: ${costume.name}`} emoji="👗" count={costume.outfits.length}>
            <div className="flex snap-x gap-3 overflow-x-auto p-3 sm:grid sm:grid-cols-3 sm:overflow-visible">
              {costume.outfits.map((o) => (
                <Link key={o.name} href={`/verkleden#${costume.id}`} className="w-56 shrink-0 snap-start overflow-hidden rounded-2xl bg-sand-50 transition hover:bg-accent-soft sm:w-auto">
                  {o.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={unsplash(o.photo.id, 480, 300)} alt={o.photo.alt} className="h-28 w-full object-cover" loading="lazy" />
                  )}
                  <span className="block p-3 text-sm font-semibold">{o.name}</span>
                </Link>
              ))}
            </div>
          </IdeaGroup>
        )}
        {x && x.tips.length > 0 && (
          <IdeaGroup id="tips" title="Sfeertips" emoji="💡" count={x.tips.length}>
            <ul className="space-y-2 px-5 py-4">
              {x.tips.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-ink-soft">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {t}
                </li>
              ))}
            </ul>
          </IdeaGroup>
        )}
      </div>
      <p className="mt-3 text-xs text-ink-muted">Winkelknoppen zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra. Foto&apos;s: Unsplash.</p>

      {parties.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Plan een feest in deze stijl</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {parties.map((p) => (
              <Link key={p.slug} href={`/feesten/${p.slug}`} className="btn btn-secondary btn-sm">
                {p.name} <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Meer stijlen</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/inspiratie/${o.id}`} className="card block overflow-hidden transition hover:-translate-y-0.5">
                {o.photos[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={unsplash(o.photos[0].id, 400, 260)} alt={o.photos[0].alt} className="h-24 w-full object-cover" loading="lazy" />
                )}
                <span className="block p-3 text-sm font-semibold">{o.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
