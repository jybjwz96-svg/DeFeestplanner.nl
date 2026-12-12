import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ChevronDown, Home } from "lucide-react";
import { OpenFromHash } from "@/components/ideas/OpenFromHash";
import { SWIPE_ITEM } from "@/components/ideas/PartyExtras";
import { COSTUME_THEMES } from "@/data/costumes";
import { unsplash } from "@/data/styles";
import { providerById } from "@/lib/affiliate";
import { ShopButtons, ThumbName } from "@/components/ShopButtons";
import { SHOP_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { shopGuidePhoto } from "@/data/shopGuidePhotos";

export const metadata: Metadata = {
  title: "Verkleedideeën en verkleedkleding voor kinderen en volwassenen",
  description: "Verkleedkleding voor kinderen (superhelden, prinsessen, dieren) en makkelijke outfits voor jaren 80, disco, Halloween, carnaval, Gatsby en meer.",
  alternates: { canonical: "/verkleden" },
};


export default function VerkledenPage() {
  const bol = providerById("bol");
  const kids = SHOP_GUIDES.filter((g) => g.kind === "verkleden");
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Themafeest</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Verkleedideeën</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Per thema drie makkelijke outfits. Kijk eerst wat je thuis al hebt; voor wat je mist staat er een zoekknop bij.
      </p>
      <section aria-labelledby="kinderen" className="mt-6">
        <h2 id="kinderen" className="text-xl font-semibold sm:text-2xl">Verkleden voor kinderen</h2>
        <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
          {kids.map((g) => {
            const ph = shopGuidePhoto(g.slug, 360, 220);
            return (
              <li key={g.slug} className="w-32 shrink-0 snap-start sm:w-auto">
                <Link href={shopGuidePath(g)} className="card block h-full overflow-hidden transition hover:-translate-y-0.5">
                  {ph && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ph.src} alt={ph.alt} className="h-20 w-full object-cover" loading="lazy" />
                  )}
                  <span className="block p-2.5 text-sm font-semibold leading-tight">
                    {g.emoji} {g.short}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <h2 className="mt-8 text-xl font-semibold sm:text-2xl">Verkleden voor een themafeest</h2>
      <nav className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Thema's">
        {COSTUME_THEMES.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="shrink-0 whitespace-nowrap rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft transition hover:border-sand-400">
            {t.emoji} {t.name}
          </a>
        ))}
      </nav>

      <OpenFromHash />
      <div className="mt-8 space-y-3">
        {COSTUME_THEMES.map((t, n) => (
          <details key={t.id} id={t.id} open={n === 0} className="group/t card scroll-mt-24 overflow-hidden">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-3 pr-4 [&::-webkit-details-marker]:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={unsplash(t.photo.id, 240, 160)} alt={t.photo.alt} className="h-14 w-20 shrink-0 rounded-xl object-cover sm:h-16 sm:w-24" loading={n < 4 ? "eager" : "lazy"} />
              <span className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold sm:text-xl">
                  {t.emoji} {t.name}
                </h2>
                <span className="line-clamp-1 text-sm text-ink-soft">{t.intro}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition group-open/t:rotate-180" />
            </summary>
            <div className="-mt-1 flex snap-x gap-3 overflow-x-auto px-3 pb-4 sm:grid sm:grid-cols-3 sm:overflow-visible">
              {t.outfits.map((o) => (
                <article key={o.name} className={`${SWIPE_ITEM} overflow-hidden rounded-2xl border border-sand-100 bg-white`}>
                  {o.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={unsplash(o.photo.id, 520, 320)} alt={o.photo.alt} className="h-36 w-full object-cover" loading="lazy" />
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold">{o.name}</h3>
                    {o.fromHome.length > 0 && (
                      <>
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                          <Home className="h-3.5 w-3.5" /> Heb je thuis
                        </p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-ink-soft">
                          {o.fromHome.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    {o.buy.length > 0 && bol && (
                      <>
                        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">Nog nodig?</p>
                        <ul className="mt-1 space-y-1 text-sm">
                          {o.buy.map((b) => (
                            <li key={b.name} className="flex flex-wrap items-center justify-between gap-2">
                              <ThumbName name={b.name} query={b.search} />
                              <ShopButtons query={b.search} />
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    {o.tip && <p className="mt-3 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {o.tip}</p>}
                  </div>
                </article>
              ))}
            </div>
            {t.note && <p className="px-4 pb-4 text-xs text-ink-muted">{t.note}</p>}
          </details>
        ))}
      </div>

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <Link href="/feesten/themafeest" className="btn btn-secondary mt-6">
        Plan je themafeest
      </Link>
    </div>
  );
}
