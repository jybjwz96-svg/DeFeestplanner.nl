import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Home, Search } from "lucide-react";
import { COSTUME_THEMES } from "@/data/costumes";
import { unsplash } from "@/data/styles";
import { affiliateUrl, providerById } from "@/lib/affiliate";

export const metadata: Metadata = {
  title: "Verkleedideeën en outfits voor een themafeest",
  description: "Makkelijke verkleedideeën voor jaren 80, disco, Halloween, Oranje, carnaval, Hawaii, Gatsby en meer. Met wat je thuis al hebt en wat je nog mist.",
  alternates: { canonical: "/verkleden" },
};

const REL = "noopener noreferrer nofollow sponsored";

export default function VerkledenPage() {
  const bol = providerById("bol");
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Themafeest</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Verkleedideeën</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Per thema drie makkelijke outfits. Kijk eerst wat je thuis al hebt; voor wat je mist staat er een zoekknop bij.
      </p>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Thema's">
        {COSTUME_THEMES.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft transition hover:border-sand-400">
            {t.emoji} {t.name}
          </a>
        ))}
      </nav>

      {COSTUME_THEMES.map((t) => (
        <section key={t.id} id={t.id} className="mt-12 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={unsplash(t.photo.id, 900, 420)} alt={t.photo.alt} className="h-40 w-full rounded-2xl object-cover sm:h-32 sm:w-64" loading="lazy" />
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">
                {t.emoji} {t.name}
              </h2>
              <p className="mt-1 max-w-2xl text-ink-soft">{t.intro}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            {t.outfits.map((o) => (
              <article key={o.name} className="card p-5">
                <h3 className="text-lg font-semibold">{o.name}</h3>
                {o.fromHome.length > 0 && (
                  <>
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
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
                        <li key={b.name} className="flex items-center justify-between gap-2">
                          <span>{b.name}</span>
                          <a href={affiliateUrl(bol.search(b.search), "bol")} target="_blank" rel={REL} className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink">
                            <Search className="h-3 w-3" /> {bol.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {o.tip && <p className="mt-3 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {o.tip}</p>}
              </article>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <Link href="/feesten/themafeest" className="btn btn-secondary mt-6">
        Plan je themafeest
      </Link>
    </div>
  );
}
