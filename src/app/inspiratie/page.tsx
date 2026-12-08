import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, ChevronDown, Lightbulb, PartyPopper } from "lucide-react";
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
        <p className="mt-2 max-w-2xl text-ink-soft">Tik op een stijl voor sfeerbeelden, versiering, hapjes, cocktails en kleding die erbij passen.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {STYLES.map((s, n) => (
            <li key={s.id} id={s.id} className="scroll-mt-24">
              <Link href={`/inspiratie/${s.id}`} className="group block h-full overflow-hidden rounded-[var(--radius-card)] border border-sand-200 transition hover:-translate-y-0.5" style={{ background: s.palette[0] }}>
                {s.photos[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={unsplash(s.photos[0].id, 500, 340)} alt={s.photos[0].alt} className="h-28 w-full object-cover sm:h-36" loading={n < 4 ? "eager" : "lazy"} />
                ) : (
                  <StyleSwatch style={s} className="h-28 w-full sm:h-36" />
                )}
                <span className="block p-3">
                  <span className="flex items-center justify-between gap-2 font-semibold" style={{ color: s.palette[3] }}>
                    {s.name} <ArrowRight className="h-4 w-4 shrink-0 opacity-60 transition group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs" style={{ color: s.palette[3], opacity: 0.75 }}>
                    {s.tagline}
                  </span>
                  <span className="mt-2 flex gap-1" aria-hidden>
                    {s.palette.map((c) => (
                      <span key={c} className="h-3.5 w-3.5 rounded-full ring-1 ring-white" style={{ background: c }} />
                    ))}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-muted">Foto&apos;s: Unsplash</p>
      </section>

      <details className="group/s card mt-10 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-sand-50 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <h2 className="flex items-center gap-3 text-xl font-semibold sm:text-2xl"><span aria-hidden>💡</span> Gouden regels van een goede organisator</h2>
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition group-open/s:rotate-180" />
        </summary>
        <div className="p-4 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {GENERAL_TIPS.map((t) => (
            <article key={t.t} className="card p-6">
              <Lightbulb className="h-6 w-6 text-gold" strokeWidth={1.6} />
              <h3 className="mt-3 text-lg font-semibold">{t.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.d}</p>
            </article>
          ))}
        </div>
        </div>
      </details>

      <details className="group/s card mt-4 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-sand-50 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <h2 className="flex items-center gap-3 text-xl font-semibold sm:text-2xl"><span aria-hidden>🎉</span> Thema&apos;s en activiteiten</h2>
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition group-open/s:rotate-180" />
        </summary>
        <div className="p-4 sm:p-6">
        <p className="mt-2 text-ink-soft">Noem een van deze thema&apos;s bij &lsquo;Eigen feest maken&rsquo; en de assistent zoekt er de juiste benodigdheden bij.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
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
        </div>
      </details>

      <details className="group/s card mt-4 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-sand-50 px-5 py-4 [&::-webkit-details-marker]:hidden">
          <h2 className="flex items-center gap-3 text-xl font-semibold sm:text-2xl"><span aria-hidden>🎈</span> Ideeën per feest</h2>
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-muted transition group-open/s:rotate-180" />
        </summary>
        <div className="p-4 sm:p-6">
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
        </div>
      </details>
    </div>
  );
}
