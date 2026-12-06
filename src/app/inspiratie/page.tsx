import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, Lightbulb, PartyPopper } from "lucide-react";
import { listPartyTypesDetailed } from "@/lib/db/catalog";
import { THEME_RULES } from "@/data/themes";
import { STYLES, unsplash } from "@/data/styles";
import { PartyVisual } from "@/components/Visuals";
import { StyleSwatch } from "@/components/StyleSwatch";

export const metadata: Metadata = { title: "Feestinspiratie: stijlen, thema's en decoratie", description: "Ideeën voor je feest: stijlen, thema's, decoratie en activiteiten voor elk soort feest, met één klik naar je eigen checklist.", alternates: { canonical: "/inspiratie" } };

const GENERAL_TIPS = [
  { t: "Reken in porties, niet in pakken", d: "Een richtlijn: 6–8 hapjes per persoon voor een borrel, 250–300 gram vlees per persoon bij een BBQ en ongeveer 1 liter drinken per persoon." },
  { t: "Huur wat je één keer gebruikt", d: "Tenten, statafels, glazen en terrasverwarmers huur je per feest, en je hoeft ze daarna niet op te slaan." },
  { t: "Reken op een paar gasten extra", d: "Er komt altijd iets onverwachts bij: extra ijs, een vergeten verlengsnoer of een paar gasten meer." },
  { t: "Plan B voor het weer", d: "Organiseer je buiten? Zorg voor een overkapping of tent én een plan voor kou (dekens, heaters) of hitte (schaduw, water)." },
  { t: "Verdeel de taken", d: "Vraag vrienden om één concreet onderdeel: de bar, de muziek of het opruimen. Dat werkt beter dan 'help je even mee?'." },
  { t: "Denk aan de buren", d: "Een kaartje in de bus een paar weken vooraf voorkomt ergernis en maakt van buren soms zelfs gasten." },
];

export default async function InspiratiePage() {
  const parties = await listPartyTypesDetailed();
  const themes = THEME_RULES.filter((t) => t.activities.length >= 2);

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <header className="max-w-2xl">
        <p className="eyebrow">Inspiratie</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Ideeën voor een onvergetelijk feest</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">Praktische tips, thema&apos;s en activiteiten. Gevonden wat je zoekt? Start direct met plannen.</p>
      </header>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Feeststijlen</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">Kies je stijl op een feestpagina of bij &lsquo;Eigen feest maken&rsquo;: we passen dan de decoratie-aanbevelingen, kleuren en zoekopdrachten voor producten daarop aan.</p>
        <div className="mt-6 space-y-8">
          {STYLES.map((s) => (
            <article key={s.id} id={s.id} className="scroll-mt-24 overflow-hidden rounded-[var(--radius-card)] border border-sand-200" style={{ background: s.palette[0] }}>
              {s.photos.length ? (
                <div className="grid grid-cols-3 gap-1">
                  {s.photos.map((p) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.id} src={unsplash(p.id, 700, 480)} alt={p.alt} className="h-36 w-full object-cover sm:h-56" loading="lazy" />
                  ))}
                </div>
              ) : (
                <StyleSwatch style={s} className="h-28 w-full sm:h-40" />
              )}
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <h3 className="text-2xl font-semibold" style={{ color: s.palette[3] }}>
                    {s.name} <span className="font-sans text-base font-normal opacity-70">· {s.tagline}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: s.palette[3] }}>
                    {s.description}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {s.palette.map((c) => (
                    <span key={c} className="h-9 w-9 rounded-full ring-2 ring-white" style={{ background: c }} title={c} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-muted">Foto&apos;s: Unsplash</p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">Gouden regels van een goede organisator</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GENERAL_TIPS.map((t) => (
            <article key={t.t} className="card p-6">
              <Lightbulb className="h-6 w-6 text-gold" strokeWidth={1.6} />
              <h3 className="mt-3 text-lg font-semibold">{t.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">Thema&apos;s en activiteiten</h2>
        <p className="mt-2 text-ink-soft">Noem een van deze thema&apos;s bij &lsquo;Eigen feest maken&rsquo; en de assistent zoekt er de juiste benodigdheden bij.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((t) => (
            <article key={t.id} className="card p-5">
              <h3 className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
                <PartyPopper className="h-4 w-4 text-accent" /> {t.label}
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                {t.activities.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <Link href="/eigen-feest" className="btn btn-primary mt-6">
          Eigen feest beschrijven <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">Per feesttype</h2>
        <div className="mt-6 space-y-5">
          {parties.map((p) => (
            <article key={p.slug} className="card grid overflow-hidden md:grid-cols-[220px_1fr]">
              <PartyVisual theme={p.theme} icon={p.icon} imageUrl={p.imageUrl} name={p.name} className="h-32 md:h-full" size="sm" />
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <Link href={`/feesten/${p.slug}`} className="btn btn-secondary btn-sm">
                    Plan dit feest <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {p.inspiration.map((i) => (
                    <div key={i.title}>
                      <p className="text-sm font-semibold">{i.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{i.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
