import Link from "@/components/SmartLink";
import { ArrowRight, Gift, Lightbulb } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { ShopButtons } from "@/components/ShopButtons";
import { BolThumb } from "@/components/BolTopPicks";
import { IdeaGroup } from "@/components/ideas/IdeaGroup";
import { SHOP_GUIDES, shopGuidePath, type ShopGuide } from "@/data/shopGuides";
import { abs } from "@/lib/site";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { unsplashSrcSet } from "@/data/styles";

function Thumb({ slug, className, sizes, eager = false }: { slug: string; className: string; sizes: string; eager?: boolean }) {
  const ph = shopGuidePhoto(slug);
  if (!ph) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ph.src} srcSet={unsplashSrcSet(ph.src, [320, 640, 1000, 1400])} sizes={sizes} alt={ph.alt} className={className} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />;
}

/** Activiteiten waarvoor je niets hoeft te kopen: geen productfoto en geen winkelknoppen. */
const NO_BUY = new Set(["Niets nodig", "Muziek", "Even bellen"]);

const SECTION = { cadeau: ["Cadeau-ideeën", "/cadeau-ideeen"], thema: ["Kinderfeest-thema's", "/kinderfeest-thema"], feestdag: ["Feestdagen thuis vieren", "/feestdagen-thuis"] } as const;

/** Pagina met ideeën en knoppen naar bol en Amazon (partnerlinks). */
export function ShopGuideView({ g }: { g: ShopGuide }) {
  const [sectionName, sectionPath] = SECTION[g.kind];
  const siblings = SHOP_GUIDES.filter((x) => x.kind === g.kind && x.slug !== g.slug).slice(0, 6);
  const ideas = g.sections.flatMap((s) => s.ideas);
  return (
    <article className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <JsonLd
        data={[
          breadcrumbLd([
            [sectionName, sectionPath],
            [g.short, shopGuidePath(g)],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: g.title,
            url: abs(shopGuidePath(g)),
            numberOfItems: ideas.length,
            itemListElement: ideas.map((x, n) => ({ "@type": "ListItem", position: n + 1, name: x.name })),
          },
        ]}
      />
      <Link href={sectionPath} className="text-sm text-ink-muted hover:text-ink">
        ← Alle {sectionName.toLowerCase()}
      </Link>
      <p className="eyebrow mt-4">
        {g.emoji} {g.kind === "cadeau" ? "Cadeau-ideeën" : g.kind === "thema" ? "Kinderfeest-thema" : "Feestdagen thuis"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{g.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{g.intro}</p>
      <Thumb slug={g.slug} eager sizes="(min-width: 768px) 768px, 100vw" className="mt-6 h-44 w-full rounded-3xl object-cover sm:h-72" />

      <div className="mt-8 space-y-3">
        <IdeaGroup id="alles" title="Alles in één lijst" emoji="🛒" count={ideas.length}>
          <ul className="px-5 py-2">
            {ideas.map((x, n) => (
              <li key={x.name} className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-100 py-2 last:border-0">
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <input id={`alles-${n}`} type="checkbox" className="h-4 w-4 shrink-0 accent-[var(--color-accent)]" />
                  <BolThumb query={x.search} />
                  <label htmlFor={`alles-${n}`} className="leading-tight">{x.name}</label>
                </span>
                <ShopButtons query={x.search} />
              </li>
            ))}
          </ul>
        </IdeaGroup>
        {g.sections.map((sec, n) => (
          <IdeaGroup key={sec.title} id={`deel-${n + 1}`} title={sec.title} emoji={sec.emoji ?? g.emoji} count={sec.ideas.length} open={n === 0}>
            {sec.ideas.map((x) => (
              <div key={x.name} className="px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <BolThumb query={x.search} />
                    <h3 className="font-semibold">{x.name}</h3>
                  </span>
                  <ShopButtons query={x.search} />
                </div>
                <p className="mt-0.5 text-sm text-ink-soft">{x.why}</p>
              </div>
            ))}
          </IdeaGroup>
        ))}
        {g.activities && g.activities.length > 0 && (
          <IdeaGroup id="zelf-doen" title="Zelf doen: spelletjes en knutselen" emoji="🎨" count={g.activities.length}>
            {g.activities.map((x) => {
              const buy = !NO_BUY.has(x.needs);
              return (
                <div key={x.name} className="px-5 py-3">
                  <div className="flex gap-2.5">
                    {buy ? (
                      <BolThumb query={x.search} className="mt-0.5" />
                    ) : (
                      <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sand-100 text-xl" aria-hidden>
                        {x.emoji}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        {buy && <span aria-hidden>{x.emoji} </span>}
                        {x.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-ink-soft">{x.how}</p>
                    </div>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-xs text-ink-muted">Nodig: {x.needs}</span>
                    {buy && <ShopButtons query={x.search} />}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-x-4 gap-y-1 px-5 pb-4 pt-1">
              <Link href="/spelletjes" className="text-sm font-semibold text-accent hover:underline">
                Meer spelletjes voor kinderfeestjes →
              </Link>
              {g.costume && (
                <Link href={`/verkleden#${g.costume}`} className="text-sm font-semibold text-accent hover:underline">
                  Verkleedideeën in dit thema →
                </Link>
              )}
            </div>
          </IdeaGroup>
        )}
        {g.tips && g.tips.length > 0 && (
          <IdeaGroup id="spelletjes" title={g.kind === "thema" ? "Spelletjes en ideeën" : "Tips"} emoji="💡" count={g.tips.length}>
            <ul className="space-y-2 px-5 py-4">
              {g.tips.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-ink-soft">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {t}
                </li>
              ))}
            </ul>
            {g.costume && (
              <div className="px-5 pb-4">
                <Link href={`/verkleden#${g.costume}`} className="text-sm font-semibold text-accent hover:underline">
                  Meer verkleedideeën in dit thema →
                </Link>
              </div>
            )}
          </IdeaGroup>
        )}
      </div>
      <p className="mt-3 text-xs text-ink-muted">Dit zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
      {g.note && <p className="mt-1 text-xs text-ink-muted">{g.note}</p>}

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link href={g.cta.href} className="card flex items-center justify-between gap-3 bg-accent-soft/60 p-5 font-semibold transition hover:-translate-y-0.5">
          {g.cta.label} <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/wenslijst" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          <span className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-accent" /> {g.kind === "thema" ? "Maak een wenslijst voor de jarige" : "Zelf iets vieren? Maak een wenslijst"}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      <Faq items={g.faq} className="mt-10" />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Meer {sectionName.toLowerCase()}</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {siblings.map((o) => (
            <li key={o.slug}>
              <Link href={shopGuidePath(o)} className="card block overflow-hidden transition hover:-translate-y-0.5">
                <Thumb slug={o.slug} sizes="(min-width: 640px) 240px, 50vw" className="h-24 w-full object-cover" />
                <span className="block p-3 text-sm font-semibold">
                  {o.emoji} {o.short}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

/** Overzichtspagina: groepen om open te klikken, met tegels erin. */
export function ShopGuideIndex({ kind, title, intro }: { kind: ShopGuide["kind"]; title: string; intro: string }) {
  const [sectionName, sectionPath] = SECTION[kind];
  const list = SHOP_GUIDES.filter((g) => g.kind === kind);
  const groups = [...new Set(list.map((g) => g.group))];
  return (
    <div className="container-page max-w-4xl pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([[sectionName, sectionPath]])} />
      <p className="eyebrow">{sectionName}</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{intro}</p>
      <div className="mt-8 space-y-3">
        {groups.map((grp, n) => {
          const items = list.filter((g) => g.group === grp);
          return (
            <IdeaGroup key={grp} id={`groep-${n + 1}`} title={grp} emoji={items[0].emoji} count={items.length} open={n === 0}>
              <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3">
                {items.map((g) => (
                  <li key={g.slug}>
                    <Link href={shopGuidePath(g)} className="block h-full overflow-hidden rounded-2xl bg-sand-50 text-sm font-semibold transition hover:bg-accent-soft hover:text-accent">
                      <Thumb slug={g.slug} sizes="(min-width: 640px) 260px, 45vw" className="h-24 w-full object-cover sm:h-28" />
                      <span className="flex items-center gap-1.5 px-3 py-2 leading-tight">
                        <span aria-hidden>{g.emoji}</span> {g.short}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </IdeaGroup>
          );
        })}
      </div>
    </div>
  );
}
