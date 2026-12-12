import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, Gift, ListChecks, Mail, Sparkles } from "lucide-react";
import { GUIDES, GUIDES_UPDATED, guideBySlug } from "@/data/guides";
import { GUIDE_MORE, guideHero, guideParty, guidePhotoUrl, readingMinutes } from "@/data/guideMore";
import { JsonLd, articleLd, breadcrumbLd } from "@/components/JsonLd";
import { PinButton } from "@/components/PinButton";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import { Faq } from "@/components/Faq";
import { GearBlock } from "@/components/ShopButtons";
import { GameCard } from "@/components/ideas/GameCard";
import { SnackCard } from "@/components/ideas/SnackCard";
import { MusicLinks } from "@/components/ideas/MusicLinks";
import { SWIPE_ITEM, SWIPE_ROW } from "@/components/ideas/PartyExtras";
import { GAMES, gamesForParty } from "@/data/games";
import { SNACKS, snacksForParty } from "@/data/snacks";
import { drinksForParty } from "@/data/cocktails";
import { TREATS } from "@/data/treats";
import { PARTY_TYPES } from "@/data/partyTypes";
import { ARTICLES } from "@/data/articles";
import { GIFTS_FOR } from "@/data/partyGifts";
import { GIFT_GUIDES, THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { unsplash, unsplashSrcSet } from "@/data/styles";
import { abs } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/gidsen/${g.slug}` }, openGraph: { title: g.title, description: g.description, type: "article", siteName: "De Feestplanners", locale: "nl_NL" } };
}

/** Kopje boven een blok, met een "meer"-knop rechts. */
function Head({ eyebrow, title, intro, more }: { eyebrow: string; title: string; intro?: string; more?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{title}</h2>
        {intro && <p className="mt-1 text-ink-soft">{intro}</p>}
      </div>
      {more && (
        <Link href={more.href} className="btn btn-secondary btn-sm shrink-0 self-start sm:self-auto">
          {more.label}
        </Link>
      )}
    </div>
  );
}

const cleanName = (n: string) => n.replace(/\s*\([^)]*\)\s*/g, " ").trim();

export default async function GidsPage({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const more = GUIDE_MORE[g.slug] ?? {};
  const partySlug = guideParty(g);
  const party = partySlug ? PARTY_TYPES.find((p) => p.slug === partySlug) ?? null : null;
  const hero = guideHero(g);
  const i = GUIDES.findIndex((x) => x.slug === g.slug);
  const others = [1, 2, 3].map((n) => GUIDES[(i + n) % GUIDES.length]);

  const games = more.games ? GAMES.filter((x) => more.games!.includes(x.id)) : partySlug ? gamesForParty(partySlug, 3) : [];
  const snacks = more.snacks ? SNACKS.filter((x) => more.snacks!.includes(x.id)) : partySlug ? snacksForParty(partySlug, 3) : [];
  const drinks = partySlug ? drinksForParty(partySlug) : { mocktails: [], cocktails: [] };
  const drinkList = [...drinks.mocktails, ...drinks.cocktails];
  const treats = more.treats ? TREATS.filter((t) => t.photo).slice(0, 4) : [];
  const themes = (more.themes ?? []).map((s) => THEME_GUIDES.find((t) => t.slug === s)).filter((t): t is (typeof THEME_GUIDES)[number] => !!t);
  const gifts = (more.gifts ?? (partySlug ? GIFTS_FOR[partySlug] : undefined) ?? []).map((s) => GIFT_GUIDES.find((x) => x.slug === s)).filter((x): x is (typeof GIFT_GUIDES)[number] => !!x);
  const checklist = party
    ? party.items
        .filter((it) => it.priority === "essentieel" && !it.when)
        .map((it) => ARTICLES.find((a) => a.slug === it.article))
        .filter((a): a is (typeof ARTICLES)[number] => !!a)
        .slice(0, 10)
    : [];
  const faq = [...g.faq, ...(more.faq ?? [])];
  const tips = [...(g.extra ?? []), ...(more.more ?? [])];

  const toc = [
    { href: "#stappenplan", label: "Stappenplan" },
    more.gallery?.length && { href: "#inspiratie", label: "Inspiratie" },
    more.schedule?.length && { href: "#programma", label: "Voorbeeldprogramma" },
    more.timeline?.length && { href: "#planning", label: "Wat doe je wanneer" },
    (g.extra?.length || more.more?.length) && { href: "#uitleg", label: "Tips en uitleg" },
    themes.length > 0 && { href: "#themas", label: "Thema's" },
    snacks.length + drinkList.length > 0 && { href: "#hapjes", label: "Hapjes en drankjes" },
    games.length > 0 && { href: "#spelletjes", label: "Spelletjes" },
    treats.length > 0 && { href: "#traktaties", label: "Traktaties" },
    more.invite && { href: "#uitnodiging", label: "Uitnodiging" },
    (gifts.length > 0 || more.wishlist) && { href: "#cadeaus", label: "Cadeaus en wenslijst" },
    { href: "#checklist", label: "Checklist" },
    { href: "#vragen", label: "Vragen" },
  ].filter((x): x is { href: string; label: string } => !!x);

  const minutes = readingMinutes([
    g.intro,
    ...g.steps.map((s) => s.text),
    ...(g.extra ?? []).map((x) => x.text),
    ...(more.more ?? []).map((x) => x.text),
    ...faq.map((f) => f.a),
    ...(more.schedule ?? []).map((s) => s.what),
    ...(more.examples ?? []).map((e) => e.text),
    ...(more.timeline ?? []).flatMap((t) => t.todo),
    more.invite ?? "",
    ...snacks.map((x) => x.how),
    ...games.map((x) => x.how),
  ]);
  const images = [hero?.src, ...(more.gallery ?? []).map((p) => guidePhotoUrl(p.id, 1200))].filter(Boolean) as string[];

  return (
    <article className="pb-12">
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
            ...(hero ? { image: hero.src } : {}),
            step: g.steps.map((s, n) => ({ "@type": "HowToStep", position: n + 1, name: s.title, text: s.text, url: abs(`/gidsen/${g.slug}#stap-${n + 1}`) })),
          },
          { ...articleLd({ title: g.title, description: g.description, path: `/gidsen/${g.slug}`, published: "2026-12-04", modified: GUIDES_UPDATED }), ...(images.length ? { image: images } : {}) },
        ]}
      />

      {/* Kop met sfeerfoto */}
      <header className="relative isolate overflow-hidden">
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero.src} srcSet={unsplashSrcSet(hero.src)} sizes="100vw" alt={hero.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        ) : (
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#F6D7A7] to-[#C8693F]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
        <div className="container-page flex min-h-72 max-w-6xl flex-col justify-end pt-14 pb-7 text-white sm:min-h-[26rem] sm:pb-10">
          <nav className="text-sm text-white/85" aria-label="Kruimelpad">
            <Link href="/gidsen" className="hover:text-white">
              Gidsen
            </Link>{" "}
            › <span>{g.short}</span>
          </nav>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight drop-shadow sm:text-5xl">{g.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" /> {minutes} min lezen
            </span>
            <span>Bijgewerkt {new Date(GUIDES_UPDATED).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span>Door De Feestplanners</span>
          </p>
        </div>
      </header>

      <div className="container-page mt-6 max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-10">
        <div className="min-w-0">
          <p className="text-lg leading-relaxed text-ink-soft">{g.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Link href={g.cta.href} className="btn btn-primary">
              {g.cta.label} <ArrowRight className="h-4 w-4" />
            </Link>
            <PinButton kind="gids" slug={g.slug} />
            <FavoriteButton path={`/gidsen/${g.slug}`} title={g.title} kind="Gids" />
          </div>

          {more.facts && (
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {more.facts.map((f) => (
                <div key={f.label} className="rounded-2xl bg-accent-soft/50 p-3 sm:p-4">
                  <dt className="text-xs text-ink-muted">{f.label}</dt>
                  <dd className="mt-0.5 font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Inhoud: op telefoon een veegbare rij, op de computer rechts in de kantlijn */}
          <nav className="no-print -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" aria-label="In deze gids">
            {toc.map((t) => (
              <a key={t.href} href={t.href} className="shrink-0 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft hover:border-accent hover:text-accent">
                {t.label}
              </a>
            ))}
          </nav>

          <section id="stappenplan" className="mt-10 scroll-mt-24">
            <p className="eyebrow">Stappenplan</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">In {g.steps.length} stappen geregeld</h2>
            <ol className="mt-5 space-y-5">
              {g.steps.map((s, n) => (
                <li key={s.title} id={`stap-${n + 1}`} className="flex scroll-mt-24 gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-white font-semibold">{n + 1}</span>
                  <div>
                    <h3 className="text-xl font-semibold">{s.title}</h3>
                    <p className="mt-1 leading-relaxed text-ink-soft">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {more.gallery && more.gallery.length > 0 && (
            <section id="inspiratie" className="mt-12 scroll-mt-24">
              <Head eyebrow="Inspiratie" title="Zo ziet het eruit" />
              <div className={`${SWIPE_ROW} ${more.gallery.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {more.gallery.map((p) => (
                  <figure key={p.id} className={`overflow-hidden rounded-2xl bg-sand-50 ${SWIPE_ITEM}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={guidePhotoUrl(p.id, 700, 460)} alt={p.alt} className="h-44 w-full object-cover sm:h-52" loading="lazy" />
                    {p.caption && <figcaption className="px-3 py-2 text-sm text-ink-soft">{p.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {more.schedule && more.schedule.length > 0 && (
            <section id="programma" className="mt-12 scroll-mt-24">
              <Head eyebrow="Voorbeeld" title={more.scheduleTitle ?? "Voorbeeldprogramma"} intro="Gebruik het als basis en schuif met de tijden zoals het jou uitkomt." />
              <ol className="card mt-5 divide-y divide-sand-100">
                {more.schedule.map((s) => (
                  <li key={s.time} className="flex gap-4 px-4 py-3 sm:px-5">
                    <span className="w-14 shrink-0 font-semibold text-accent">{s.time}</span>
                    <span className="text-ink-soft">{s.what}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {more.timeline && more.timeline.length > 0 && (
            <section id="planning" className="mt-12 scroll-mt-24">
              <Head eyebrow="Planning" title="Wat doe je wanneer?" />
              <ol className={`mt-5 grid gap-3 sm:grid-cols-2 ${more.timeline.length % 2 ? "xl:grid-cols-3" : ""}`}>
                {more.timeline.map((t) => (
                  <li key={t.when} className="card p-4">
                    <p className="font-semibold">{t.when}</p>
                    <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                      {t.todo.map((x) => (
                        <li key={x} className="flex gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" /> {x}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {tips.length > 0 && (
            <section id="uitleg" className="mt-12 scroll-mt-24 space-y-7">
              <div>
                <p className="eyebrow">Tips en uitleg</p>
                <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Goed om te weten</h2>
              </div>
              {tips.slice(0, 3).map((x) => (
                <section key={x.title}>
                  <h3 className="text-xl font-semibold">{x.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{x.text}</p>
                </section>
              ))}
              {tips.length > 3 && (
                <details className="group">
                  <summary className="btn btn-secondary btn-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Lees nog {tips.length - 3} tips</span>
                    <span className="hidden group-open:inline">Minder tips</span>
                  </summary>
                  <div className="mt-6 space-y-7">
                    {tips.slice(3).map((x) => (
                      <section key={x.title}>
                        <h3 className="text-xl font-semibold">{x.title}</h3>
                        <p className="mt-2 leading-relaxed text-ink-soft">{x.text}</p>
                      </section>
                    ))}
                  </div>
                </details>
              )}
            </section>
          )}

          {more.examples && more.examples.length > 0 && (
            <section className="mt-12">
              <Head eyebrow="Voorbeelden" title="Ideeën om te stelen" />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {more.examples.map((e) => {
                  const body = (
                    <>
                      <p className="font-display text-lg font-semibold">
                        {e.emoji} {e.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{e.text}</p>
                      {e.href && <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">Bekijk alles voor dit feest <ArrowRight className="h-3.5 w-3.5" /></span>}
                    </>
                  );
                  return e.href ? (
                    <Link key={e.title} href={e.href} className="card block p-4 transition hover:-translate-y-0.5 sm:p-5">
                      {body}
                    </Link>
                  ) : (
                    <div key={e.title} className="card p-4 sm:p-5">
                      {body}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Kantlijn op de computer: inhoud + hoofdknop, blijft in beeld */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <nav className="card p-4" aria-label="In deze gids">
              <p className="text-sm font-semibold">In deze gids</p>
              <ul className="mt-2 space-y-1 text-sm">
                {toc.map((t) => (
                  <li key={t.href}>
                    <a href={t.href} className="text-ink-soft hover:text-accent">
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="rounded-2xl bg-accent-soft/60 p-4">
              <p className="font-semibold">Alles in je eigen checklist</p>
              <p className="mt-1 text-sm text-ink-soft">Gratis, zonder account.</p>
              <Link href={g.cta.href} className="btn btn-primary btn-sm mt-3 w-full justify-center">
                Begin nu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Brede blokken: alles wat bij dit feest hoort */}
      <div className="container-page max-w-6xl">
        {themes.length > 0 && (
          <section id="themas" className="mt-14 scroll-mt-24">
            <Head eyebrow="Thema's" title="Populaire thema's" intro="Met versiering, spelletjes, verkleden en uitdeelcadeautjes per thema." more={{ href: "/kinderfeest-thema", label: "Alle thema's" }} />
            <div className={`${SWIPE_ROW} sm:grid-cols-3 lg:grid-cols-4`}>
              {themes.map((t) => {
                const ph = shopGuidePhoto(t.slug, 500, 320);
                return (
                  <Link key={t.slug} href={shopGuidePath(t)} className={`card group overflow-hidden transition hover:-translate-y-0.5 ${SWIPE_ITEM}`}>
                    {ph ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ph.src} alt={ph.alt} className="h-32 w-full object-cover" loading="lazy" />
                    ) : (
                      <span className="grid h-32 place-items-center bg-sand-100 text-5xl">{t.emoji}</span>
                    )}
                    <p className="p-3 font-semibold">
                      {t.emoji} {t.short}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {snacks.length + drinkList.length > 0 && (
          <section id="hapjes" className="mt-14 scroll-mt-24">
            <Head eyebrow="Eten en drinken" title="Bijpassende hapjes en drankjes" intro="Met boodschappenlijstje en recepten." more={{ href: partySlug ? `/hapjes?feest=${partySlug}` : "/hapjes", label: "Meer hapjes" }} />
            {snacks.length > 0 && (
              <div className={`${SWIPE_ROW} md:grid-cols-3`}>
                {snacks.map((s) => (
                  <div key={s.id} className={SWIPE_ITEM}>
                    <SnackCard s={s} compact />
                  </div>
                ))}
              </div>
            )}
            {drinkList.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {drinkList.map((c) => (
                  <Link key={c.id} href={`/cocktails?feest=${partySlug}#${c.id}`} className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
                    <span className="h-10 w-10 shrink-0 rounded-full" style={{ background: `linear-gradient(135deg, ${c.colors[0]}, ${c.colors[1]})` }} aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-xs text-ink-muted">{c.alcoholFree ? "Mocktail · alcoholvrij" : "Cocktail · 18+"}</span>
                      <span className="block truncate font-semibold">{c.name}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {games.length > 0 && (
          <section id="spelletjes" className="mt-14 scroll-mt-24">
            <Head eyebrow="Spelletjes" title="Leuk om te doen" intro="Met uitleg en wat je nodig hebt." more={{ href: "/spelletjes", label: "Alle spelletjes" }} />
            <div className={`${SWIPE_ROW} md:grid-cols-3`}>
              {games.map((x) => (
                <div key={x.id} className={SWIPE_ITEM}>
                  <GameCard g={x} compact />
                </div>
              ))}
            </div>
          </section>
        )}

        {treats.length > 0 && (
          <section id="traktaties" className="mt-14 scroll-mt-24">
            <Head eyebrow="Traktaties" title="Uitdelen op school of het feest" more={{ href: "/traktaties", label: "Alle traktaties" }} />
            <div className={`${SWIPE_ROW} sm:grid-cols-2 lg:grid-cols-4`}>
              {treats.map((t) => (
                <Link key={t.id} href={`/traktaties#${t.id}`} className={`card overflow-hidden transition hover:-translate-y-0.5 ${SWIPE_ITEM}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={unsplash(t.photo!.id, 600, 360)} alt={t.photo!.alt} className="h-32 w-full object-cover" loading="lazy" />
                  <p className="p-3 font-semibold">
                    {t.emoji} {t.name}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {more.invite && (
          <section id="uitnodiging" className="mt-14 scroll-mt-24 grid gap-5 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow">Uitnodiging</p>
              <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Voorbeeldtekst voor je uitnodiging</h2>
              <p className="mt-2 text-ink-soft">Neem de tekst over en pas naam, datum en adres aan. Of maak in een minuut een mooie uitnodiging die je via WhatsApp deelt, met aanmelden erbij.</p>
              <Link href={`/uitnodiging${partySlug ? `?feest=${partySlug}` : ""}`} className="btn btn-primary mt-4">
                <Mail className="h-4 w-4" /> Maak gratis je uitnodiging
              </Link>
            </div>
            <blockquote className="whitespace-pre-line rounded-3xl border border-sand-200 bg-white p-5 font-display text-lg leading-relaxed shadow-sm sm:p-7">{more.invite}</blockquote>
          </section>
        )}

        {(gifts.length > 0 || more.wishlist) && (
          <section id="cadeaus" className="mt-14 scroll-mt-24">
            <Head eyebrow="Cadeaus" title="Cadeau-ideeën en wenslijst" intro="Zelf iets zoeken, of een wenslijst maken zodat niemand hetzelfde geeft." />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {more.wishlist && (
                <Link href="/wenslijst" className="card flex items-center gap-4 bg-accent-soft/40 p-4 transition hover:-translate-y-0.5">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-accent">
                    <Gift className="h-7 w-7" />
                  </span>
                  <span>
                    <span className="block font-semibold">Maak een wenslijst</span>
                    <span className="block text-sm text-ink-soft">Met cadeau-ideeën op leeftijd. Gasten strepen af wat ze geven.</span>
                  </span>
                </Link>
              )}
              {gifts.map((x) => {
                const ph = shopGuidePhoto(x.slug, 300, 300);
                return (
                  <Link key={x.slug} href={shopGuidePath(x)} className="card flex items-center gap-4 p-3 transition hover:-translate-y-0.5">
                    {ph ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ph.src} alt={ph.alt} className="h-16 w-16 shrink-0 rounded-xl object-cover" loading="lazy" />
                    ) : (
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-sand-100 text-2xl">{x.emoji}</span>
                    )}
                    <span>
                      <span className="block font-semibold">{x.short}</span>
                      <span className="line-clamp-2 block text-sm text-ink-soft">{x.description}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section id="checklist" className="mt-14 scroll-mt-24 rounded-3xl bg-accent-soft/50 p-5 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <p className="eyebrow">Checklist</p>
              <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Alles op een rij in je eigen checklist</h2>
              <p className="mt-2 text-ink-soft">Gratis en zonder account. De planner rekent uit hoeveel je nodig hebt voor jouw aantal gasten, met een takenlijst, draaiboek en budget.</p>
              <Link href={g.cta.href} className="btn btn-primary mt-4">
                <ListChecks className="h-4 w-4" /> {g.cta.label}
              </Link>
            </div>
            {checklist.length > 0 && (
              <ul className="grid gap-2 sm:grid-cols-2">
                {checklist.map((a) => (
                  <li key={a.slug} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {cleanName(a.name)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="max-w-3xl">
          <GearBlock items={g.shop ?? []} title="Dit heb je nodig" intro="Handig om op tijd in huis te halen. Vergelijk bij bol en Amazon." />
        </div>

        {partySlug && party && (
          <section className="mt-10">
            <MusicLinks slug={partySlug} name={party.name} />
          </section>
        )}

        <div id="vragen" className="max-w-3xl scroll-mt-24">
          <Faq items={faq} className="mt-12" />
        </div>

        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Sparkles className="h-5 w-5 text-accent" /> Handig voor je feest
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.related.map((l) => (
              <Link key={l.href} href={l.href} className="btn btn-secondary btn-sm">
                {l.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Meer gidsen</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {others.map((o) => {
              const ph = guideHero(o, 600);
              return (
                <li key={o.slug}>
                  <Link href={`/gidsen/${o.slug}`} className="card block overflow-hidden transition hover:-translate-y-0.5">
                    {ph ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ph.src.replace(/&q=\d+/, "&h=300&q=50")} alt="" className="h-28 w-full object-cover" loading="lazy" />
                    ) : (
                      <span className="grid h-28 place-items-center bg-accent-soft/60 text-4xl" aria-hidden>
                        {o.emoji}
                      </span>
                    )}
                    <span className="block p-3 text-sm font-semibold">
                      {o.emoji} {o.short}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </article>
  );
}
