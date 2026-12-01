import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lightbulb, PartyPopper } from "lucide-react";
import { getPartyType, listPartyTypes } from "@/lib/db/catalog";
import { THEME_RULES } from "@/data/themes";
import { PartyVisual } from "@/components/Visuals";

export const metadata: Metadata = { title: "Inspiratie", description: "Ideeën, thema's en activiteiten voor elk soort feest." };

const GENERAL_TIPS = [
  { t: "Reken in porties, niet in pakken", d: "Een richtlijn: 6–8 hapjes per persoon voor een borrel, 250–300 gram vlees per persoon bij een BBQ en ongeveer 1 liter drinken per persoon." },
  { t: "Huur wat je één keer gebruikt", d: "Tenten, statafels, glazen en terrasverwarmers zijn per feest vaak goedkoper te huren dan te kopen, en je hoeft ze niet op te slaan." },
  { t: "Houd 10% buffer aan", d: "Er komt altijd iets onverwachts bij: extra ijs, een vergeten verlengsnoer of een paar gasten meer." },
  { t: "Plan B voor het weer", d: "Organiseer je buiten? Zorg voor een overkapping of tent én een plan voor kou (dekens, heaters) of hitte (schaduw, water)." },
  { t: "Verdeel de taken", d: "Vraag vrienden om één concreet onderdeel: de bar, de muziek of het opruimen. Dat werkt beter dan 'help je even mee?'." },
  { t: "Denk aan de buren", d: "Een kaartje in de bus een paar weken vooraf voorkomt ergernis en maakt van buren soms zelfs gasten." },
];

export default function InspiratiePage() {
  const parties = listPartyTypes().map((p) => getPartyType(p.slug)!);
  const themes = THEME_RULES.filter((t) => t.activities.length >= 2);

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Inspiratie</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Ideeën voor een onvergetelijk feest</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">Praktische tips, thema&apos;s en activiteiten. Gevonden wat je zoekt? Start direct met plannen.</p>
      </header>

      <section className="mt-12">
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
                  <Link href={`/feesten/${p.slug}/plannen`} className="btn btn-secondary btn-sm">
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
