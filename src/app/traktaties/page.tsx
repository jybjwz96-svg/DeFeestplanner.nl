import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { Info, Search } from "lucide-react";
import { TREATS, TREAT_KINDS } from "@/data/treats";
import { shopById, shopSearchUrl } from "@/lib/shops";
import { unsplash } from "@/data/styles";
import { TREAT_GEAR, isGear } from "@/lib/gear";
import { GearBlock, ShopButtons, ThumbName } from "@/components/ShopButtons";

export const metadata: Metadata = {
  title: "Traktatie-ideeën voor school",
  description: "Makkelijke en gezonde traktaties voor op school of de opvang, van fruitspiesjes tot cakepops. Met wat je nodig hebt en hoe je het maakt.",
  alternates: { canonical: "/traktaties" },
};

const REL = "noopener noreferrer nofollow sponsored";
const EFFORT = ["", "Supermakkelijk", "Beetje werk", "Wat meer werk"];

export default function TraktatiesPage() {
  const ah = shopById("ah");
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Kinderfeest</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Traktatie-ideeën</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Trakteren op school of de opvang? Hier vind je makkelijke ideeën, van gezond tot feestelijk. Bij elk ingrediënt zie je waar je het kunt halen.
      </p>
      <p className="mt-4 flex max-w-2xl items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent-dark">
        <Info className="mt-0.5 h-4 w-4 shrink-0" /> Vraag even aan de juf of meester of er kinderen met een allergie in de klas zitten, en of de school regels heeft voor traktaties.
      </p>

      {TREAT_KINDS.map((k) => {
        const list = TREATS.filter((t) => t.kind === k.id);
        return (
          <section key={k.id} className="mt-10">
            <h2 className="text-2xl font-semibold">{k.label}</h2>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {list.map((t) => (
                <article key={t.id} id={t.id} className="card scroll-mt-24 overflow-hidden">
                  {t.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={unsplash(t.photo.id, 800, 360)} alt={t.photo.alt} loading="lazy" className="h-44 w-full bg-sand-100 object-cover" />
                  )}
                  <div className="p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sand-100 text-2xl" aria-hidden>
                      {t.emoji}
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold">{t.name}</h3>
                      <p className="text-xs text-ink-muted">{EFFORT[t.effort]}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft">{t.how}</p>
                  <h4 className="mt-4 text-sm font-semibold">Wat heb je nodig?</h4>
                  <ul className="mt-1 divide-y divide-sand-100 text-sm">
                    {t.needs.map((n) => (
                      <li key={n.name} className="flex items-center justify-between gap-2 py-1.5">
                        {isGear(n.search) ? <ThumbName name={n.name} query={n.search} /> : <span>{n.name}</span>}
                        {isGear(n.search) ? (
                          <ShopButtons query={n.search} />
                        ) : (
                          ah && (
                            <a href={shopSearchUrl(ah, n.search)} target="_blank" rel={REL} className="-my-1 inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-ink-muted transition hover:bg-sand-100 hover:text-ink">
                              <Search className="h-3 w-3" /> {ah.name}
                            </a>
                          )
                        )}
                      </li>
                    ))}
                  </ul>
                  {t.tip && <p className="mt-4 rounded-xl bg-sand-50 px-3 py-2 text-sm text-ink-soft">Tip: {t.tip}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <GearBlock items={TREAT_GEAR} title="Handig om in huis te hebben" intro="Voor het inpakken en uitdelen van je traktatie." />

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-ink-muted">
        Zoekknoppen openen een zoekopdracht binnen de website van de winkel, in een nieuw tabblad. Deze website kan affiliate-links bevatten; als je via zo&apos;n link iets koopt, ontvangen wij mogelijk een kleine commissie. Dit kost jou niets extra.
      </p>
      <Link href="/feesten/kinderfeest" className="btn btn-secondary mt-6">
        Plan het kinderfeest
      </Link>
    </div>
  );
}
