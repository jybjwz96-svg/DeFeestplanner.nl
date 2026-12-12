import { PinButton } from "@/components/PinButton";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import Link from "@/components/SmartLink";
import { ArrowRight, Cake, Gift, Lightbulb, Mail, Ruler, Shirt } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { ShopButtons } from "@/components/ShopButtons";
import { BolThumb } from "@/components/BolTopPicks";
import { IdeaGroup } from "@/components/ideas/IdeaGroup";
import { SHOP_GUIDES, shopGuidePath, type ShopGuide } from "@/data/shopGuides";
import { abs } from "@/lib/site";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";
import { unsplashSrcSet } from "@/data/styles";
import { PackList } from "./PackList";
import { KIDS_TAGS, ageLabel, bandsFor, kidsMeta } from "@/data/kidsThemeMeta";
import { SIZE_TIP } from "@/data/kidsCostumes";

function Thumb({ slug, className, sizes, eager = false }: { slug: string; className: string; sizes: string; eager?: boolean }) {
  const ph = shopGuidePhoto(slug);
  if (!ph) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ph.src} srcSet={unsplashSrcSet(ph.src, [320, 640, 1000, 1400])} sizes={sizes} alt={ph.alt} className={className} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} />;
}

/** Activiteiten waarvoor je niets hoeft te kopen: geen productfoto en geen winkelknoppen. */
const NO_BUY = new Set(["Niets nodig", "Muziek", "Even bellen"]);

const SECTION = { cadeau: ["Cadeau-ideeën", "/cadeau-ideeen"], thema: ["Kinderfeest-thema's", "/kinderfeest-thema"], feestdag: ["Feestdagen thuis vieren", "/feestdagen-thuis"], verkleden: ["Verkleden", "/verkleden"] } as const;
const EYEBROW = { cadeau: "Cadeau-ideeën", thema: "Kinderfeest-thema", feestdag: "Feestdagen thuis", verkleden: "Verkleden voor kinderen" } as const;

const bySlug = (kind: ShopGuide["kind"], slug: string) => SHOP_GUIDES.find((x) => x.kind === kind && x.slug === slug);

/** Kinderfeest-thema: link naar de checklist, met het thema erbij zodat de themaspullen er meteen in staan. */
/** Kinderfeest-checklist met de themaspullen en de passende feeststijl van het thema. */
export const themeChecklistHref = (slug: string) => {
  const style = kidsMeta(slug)?.invite;
  return `/feesten/kinderfeest?thema=${slug}${style ? `&stijl=${style}` : ""}#checklist`;
};

/** Pagina met ideeën en knoppen naar bol en Amazon (partnerlinks). */
export function ShopGuideView({ g }: { g: ShopGuide }) {
  const [sectionName, sectionPath] = SECTION[g.kind];
  const meta = g.kind === "thema" ? kidsMeta(g.slug) : undefined;
  // Vergelijkbare pagina's: eerst de bewust gekozen thema's, daarna aanvullen uit dezelfde soort.
  const chosen = (meta?.related ?? []).map((s) => bySlug("thema", s)).filter((x): x is ShopGuide => !!x);
  const siblings = [...chosen, ...SHOP_GUIDES.filter((x) => x.kind === g.kind && x.slug !== g.slug && (g.kind !== "thema" || x.group === g.group) && !chosen.includes(x))].slice(0, 6);
  const fitsThemes = (g.themes ?? []).map((s) => bySlug("thema", s)).filter((x): x is ShopGuide => !!x);
  const ideas = g.sections.flatMap((s) => s.ideas);
  const bands = meta ? bandsFor(meta) : [];
  const costumePage = meta?.costumeKids ? bySlug("verkleden", meta.costumeKids) : undefined;
  const checklistHref = g.kind === "thema" ? themeChecklistHref(g.slug) : undefined;
  const faq = [...g.faq, ...(meta?.faq ?? [])].filter((f, n, all) => all.findIndex((x) => x.q.toLowerCase() === f.q.toLowerCase()) === n);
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
        {g.emoji} {EYEBROW[g.kind]}
      </p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{g.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{g.intro}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <PinButton kind="idee" slug={g.slug} />
        <FavoriteButton path={shopGuidePath(g)} title={g.title} kind={sectionName} />
      </div>
      {meta && (
        <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Kenmerken van dit thema">
          <li>
            <Link href={bands[0] ? `/kinderfeestjes/${bands[0].slug}` : "/kinderfeestjes"} className="chip border-accent/30 bg-accent-soft/60 font-semibold text-accent hover:bg-accent-soft">
              Leeftijd: {ageLabel(meta)}
            </Link>
          </li>
          {meta.tags.map((t) => (
            <li key={t} className="chip border-sand-200 bg-white text-ink-soft">
              {KIDS_TAGS.find((x) => x.id === t)?.label}
            </li>
          ))}
          {costumePage && (
            <li>
              <Link href={shopGuidePath(costumePage)} className="chip border-sand-200 bg-white text-ink-soft hover:border-accent hover:text-accent">
                <Shirt className="h-3.5 w-3.5" /> Verkleden: {costumePage.short.toLowerCase()}
              </Link>
            </li>
          )}
        </ul>
      )}
      {g.kind === "verkleden" && (
        <p className="mt-4 flex gap-2 rounded-2xl bg-sand-50 px-4 py-3 text-sm text-ink-soft">
          <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> <span><strong className="text-ink">Maattip:</strong> {SIZE_TIP}</span>
        </p>
      )}
      <p className="mt-3 text-xs text-ink-muted">De winkelknoppen zoeken bij bol en Amazon. Dit zijn partnerlinks: wij krijgen soms een kleine vergoeding, jij betaalt niets extra.</p>
      <Thumb slug={g.slug} eager sizes="(min-width: 768px) 768px, 100vw" className="mt-6 h-44 w-full rounded-3xl object-cover sm:h-72" />

      <div className="mt-8 space-y-3">
        <IdeaGroup id="alles" title={g.kind === "thema" ? `Compleet pakket: alles in één lijst` : "Alles in één lijst"} emoji="🛒" count={ideas.length}>
          <PackList storageKey={`fp:pakket:${g.slug}`} items={ideas.map((x) => ({ name: x.name, search: x.search }))} checklistHref={checklistHref} />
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
        {meta && (
          <IdeaGroup id="taart" title="Taart en traktaties" emoji="🎂" count={meta.cake.length}>
            <ul className="space-y-2 px-5 py-4">
              {meta.cake.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-ink-soft">
                  <Cake className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {t}
                </li>
              ))}
            </ul>
            <div className="px-5 pb-4">
              <Link href="/traktaties" className="text-sm font-semibold text-accent hover:underline">
                Meer traktaties voor kinderen →
              </Link>
            </div>
          </IdeaGroup>
        )}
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
              {(costumePage || g.costume) && (
                <Link href={costumePage ? shopGuidePath(costumePage) : `/verkleden#${g.costume}`} className="text-sm font-semibold text-accent hover:underline">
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
            {(costumePage || g.costume) && (
              <div className="px-5 pb-4">
                <Link href={costumePage ? shopGuidePath(costumePage) : `/verkleden#${g.costume}`} className="text-sm font-semibold text-accent hover:underline">
                  Meer verkleedideeën in dit thema →
                </Link>
              </div>
            )}
          </IdeaGroup>
        )}
      </div>
      {g.note && <p className="mt-3 text-xs text-ink-muted">{g.note}</p>}

      <div className={`mt-10 grid gap-3 ${meta ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <Link href={checklistHref ?? g.cta.href} className="card flex items-center justify-between gap-3 bg-accent-soft/60 p-5 font-semibold transition hover:-translate-y-0.5">
          {g.cta.label} <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        {meta && (
          <Link href={`/uitnodiging?feest=kinderfeest&stijl=${meta.invite}`} className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
            <span className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-accent" /> Maak een uitnodiging in dit thema
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        )}
        <Link href="/wenslijst" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          <span className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-accent" /> {g.kind === "thema" ? "Maak een wenslijst voor de jarige" : g.kind === "verkleden" ? "Zet een kostuum op een wenslijst" : "Zelf iets vieren? Maak een wenslijst"}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      <Faq items={faq} className="mt-10" />

      {fitsThemes.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Past bij deze kinderfeestjes</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {fitsThemes.map((o) => (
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
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">{g.kind === "thema" ? "Vergelijkbare thema's" : g.kind === "verkleden" ? "Meer verkleden voor kinderen" : `Meer ${sectionName.toLowerCase()}`}</h2>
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
