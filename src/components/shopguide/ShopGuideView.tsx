import Link from "@/components/SmartLink";
import { ArrowRight, Gift, Lightbulb } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { ShopButtons } from "@/components/ShopButtons";
import { SHOP_GUIDES, shopGuidePath, type ShopGuide } from "@/data/shopGuides";
import { abs } from "@/lib/site";

const SECTION = { cadeau: ["Cadeau-ideeën", "/cadeau-ideeen"], thema: ["Kinderfeest-thema's", "/kinderfeest-thema"] } as const;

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
        {g.emoji} {g.kind === "cadeau" ? "Cadeau-ideeën" : "Kinderfeest-thema"}
      </p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">{g.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{g.intro}</p>

      <div className="mt-8 space-y-6">
        {g.sections.map((s) => (
          <section key={s.title} className="card overflow-hidden">
            <h2 className="border-b border-sand-100 bg-sand-50 px-5 py-3 text-xl font-semibold">{s.title}</h2>
            <ul className="divide-y divide-sand-100">
              {s.ideas.map((x) => (
                <li key={x.name} className="px-5 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <h3 className="font-semibold">{x.name}</h3>
                    <ShopButtons query={x.search} />
                  </div>
                  <p className="mt-0.5 text-sm text-ink-soft">{x.why}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-3 text-xs text-ink-muted">Dit zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>

      {g.tips && g.tips.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Spelletjes en ideeën</h2>
          <ul className="mt-3 space-y-2">
            {g.tips.map((t) => (
              <li key={t} className="flex gap-2 text-ink-soft">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-gold" /> {t}
              </li>
            ))}
          </ul>
          {g.costume && (
            <Link href={`/verkleden#${g.costume}`} className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
              Meer verkleedideeën in dit thema →
            </Link>
          )}
        </section>
      )}

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link href={g.cta.href} className="card flex items-center justify-between gap-3 bg-accent-soft/60 p-5 font-semibold transition hover:-translate-y-0.5">
          {g.cta.label} <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
        <Link href="/wenslijst" className="card flex items-center justify-between gap-3 p-5 font-semibold transition hover:-translate-y-0.5">
          <span className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-accent" /> {g.kind === "cadeau" ? "Zelf jarig? Maak een wenslijst" : "Maak een wenslijst voor de jarige"}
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
              <Link href={shopGuidePath(o)} className="card block p-4 transition hover:-translate-y-0.5">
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

/** Overzichtspagina met tegels. */
export function ShopGuideIndex({ kind, title, intro }: { kind: ShopGuide["kind"]; title: string; intro: string }) {
  const [sectionName, sectionPath] = SECTION[kind];
  const list = SHOP_GUIDES.filter((g) => g.kind === kind);
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([[sectionName, sectionPath]])} />
      <p className="eyebrow">{sectionName}</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">{intro}</p>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {list.map((g) => (
          <li key={g.slug}>
            <Link href={shopGuidePath(g)} className="card flex h-full items-start gap-3 p-3 transition hover:-translate-y-0.5 sm:p-4">
              <span className="text-2xl" aria-hidden>
                {g.emoji}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold sm:text-base">{g.short}</span>
                <span className="mt-0.5 hidden text-sm text-ink-soft sm:line-clamp-2">{g.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
