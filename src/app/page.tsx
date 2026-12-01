import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Calculator,
  ClipboardCheck,
  ListChecks,
  MessageSquareText,
  PiggyBank,
  Printer,
  Share2,
  ShoppingBasket,
  Sparkles,
  Users,
  Wand2,
} from "lucide-react";
import { getPartyType, listArticles, listPartyTypes } from "@/lib/db/catalog";
import { generateProposal } from "@/lib/planner/generate";
import { euro } from "@/lib/planner/quantity";
import { PartyCard } from "@/components/PartyCard";
import { HeroScene, PartyVisual } from "@/components/Visuals";

export default async function HomePage() {
  const parties = (await listPartyTypes());
  const popular = ["zomerfeest", "verjaardagsfeest", "kinderfeest", "bruiloft", "buurtfeest", "kerstfeest"]
    .map((s) => parties.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => !!p);
  // Live voorbeeld uit de planner: zomerfeest, 50 gasten, tuin, € 1.000
  const voorbeeld = generateProposal(
    { partyType: "zomerfeest", name: "Zomerfeest", description: "", date: null, guests: 50, location: "buiten", budget: 1000, style: "", sourcing: "mix", wishes: "" },
    (await getPartyType("zomerfeest")),
    (await listArticles()),
  );
  const pct = Math.min(100, Math.round((voorbeeld.total / 1000) * 100));
  const inspiration = parties.slice(0, 6).map((p) => ({ party: p, idea: p.inspiration[0] })).filter((x) => x.idea);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 -top-40 h-[34rem] bg-[radial-gradient(60%_60%_at_70%_30%,#f6e1d4_0%,transparent_70%)]" />
        <div className="container-page relative grid items-center gap-10 pb-16 pt-8 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-14">
          <div className="animate-fade-up space-y-6">
            <p className="eyebrow">Jouw persoonlijke feestplanner</p>
            <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Jouw feest.
              <br />
              <span className="italic text-accent">Onze planning.</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
              Van een gezellig tuinfeest tot een compleet themafeest. Wij helpen je alles te regelen.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/feesten" className="btn btn-primary px-6 py-3 text-base">
                Kies een standaardfeest <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/eigen-feest" className="btn btn-secondary px-6 py-3 text-base">
                <Wand2 className="h-4 w-4" /> Stel je eigen feest samen
              </Link>
            </div>
            <dl className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm text-ink-soft">
              <div className="flex items-center gap-2"><dt className="sr-only">Feesttypes</dt><dd><strong className="text-ink">10</strong> uitgewerkte feesten</dd></div>
              <div className="flex items-center gap-2"><dt className="sr-only">Artikelen</dt><dd><strong className="text-ink">100+</strong> artikelen met richtprijs</dd></div>
              <div className="flex items-center gap-2"><dt className="sr-only">Prijs</dt><dd><strong className="text-ink">Gratis</strong>, zonder account</dd></div>
            </dl>
          </div>
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="overflow-hidden rounded-[2rem] shadow-[var(--shadow-lift)] ring-1 ring-sand-200">
              <HeroScene className="block h-auto w-full" />
            </div>
            <div className="card absolute -bottom-6 left-4 hidden w-64 p-4 sm:block lg:-left-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Voorbeeld · zomerfeest · 50 gasten</p>
              <div className="mt-2 flex items-end justify-between">
                <span className="font-display text-2xl font-semibold">{euro(Math.round(voorbeeld.total))}</span>
                <span className={`chip ${voorbeeld.total <= 1000 ? "bg-sage-soft text-sage" : "bg-danger-soft text-danger"}`}>
                  {voorbeeld.total <= 1000 ? "binnen budget" : "boven budget"}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand-100">
                <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {voorbeeld.lines.length} artikelen · {voorbeeld.tasks.length} taken · budget {euro(1000)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAIR */}
      <section className="container-page py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Populaire feesttypes</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Begin met een compleet uitgewerkt feest</h2>
          </div>
          <Link href="/feesten" className="btn btn-secondary self-start sm:self-auto">
            Alle {parties.length} feesten <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <PartyCard key={p.slug} party={p} />
          ))}
        </div>
      </section>

      {/* HOE WERKT HET */}
      <section id="hoe-werkt-het" className="scroll-mt-20 bg-sand-100/70 py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Hoe werkt DeFeestplanner?</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">In vier stappen van idee naar draaiboek</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Sparkles, t: "Kies je feest", d: "Start met één van de tien standaardfeesten of beschrijf je eigen idee in gewone woorden." },
              { icon: MessageSquareText, t: "Beantwoord een paar vragen", d: "Aantal gasten, locatie, budget, sfeer en wensen. Het voorstel past zich direct aan." },
              { icon: Calculator, t: "Krijg een compleet voorstel", d: "Artikelen met aantallen en richtprijzen, een budgetoverzicht en een slimme checklist." },
              { icon: CalendarClock, t: "Plan, vink af en deel", d: "Je eigen dashboard met tijdlijn, boodschappenlijst en een deelbare link voor helpers." },
            ].map((s, i) => (
              <li key={s.t} className="card relative p-6">
                <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-sand-200">{i + 1}</span>
                <s.icon className="h-7 w-7 text-accent" strokeWidth={1.6} />
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* INSPIRATIE */}
      <section className="container-page py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Inspiratie en voorbeelden</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Kleine ideeën met groot effect</h2>
          </div>
          <Link href="/inspiratie" className="btn btn-secondary self-start sm:self-auto">
            Meer inspiratie <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {inspiration.slice(0, 3).map(({ party, idea }) => (
            <article key={party.slug} className="card overflow-hidden">
              <PartyVisual theme={party.theme} icon={party.icon} imageUrl={party.imageUrl} name={party.name} className="h-28" size="sm" />
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{party.name}</p>
                <h3 className="mt-1 text-lg font-semibold">{idea.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{idea.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* VOORDELEN */}
      <section className="bg-ink py-20 text-sand-50">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F2B796]">Waarom DeFeestplanner</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Alles wat je nodig hebt, niets wat je vergeet</h2>
          </div>
          <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users, t: "Hoeveelheden per gast", d: "Hoeveel vlees, glazen, stoelen of heaters? Automatisch berekend op je aantal gasten." },
              { icon: PiggyBank, t: "Slimme budgetbewaking", d: "Zie direct waar je geld heen gaat en krijg goedkopere alternatieven als het te duur wordt." },
              { icon: ListChecks, t: "Checklist per fase", d: "Van voorbereiding tot opruimen, gekoppeld aan je feestdatum." },
              { icon: ShoppingBasket, t: "Boodschappenlijst", d: "Alles wat je nog moet kopen of huren, netjes gegroepeerd." },
              { icon: Printer, t: "Printen en PDF", d: "Druk je checklist af of bewaar je hele planning als PDF." },
              { icon: Share2, t: "Delen met helpers", d: "Stuur een link naar vrienden en familie, zodat iedereen weet wat er moet gebeuren." },
            ].map((b) => (
              <li key={b.t} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10">
                  <b.icon className="h-5 w-5 text-[#F2B796]" strokeWidth={1.7} />
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal">{b.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-sand-300">{b.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="card relative overflow-hidden bg-[linear-gradient(120deg,#f6e1d4,#fcfaf6_55%,#e3eadb)] px-6 py-14 text-center sm:px-12">
          <ClipboardCheck className="mx-auto h-10 w-10 text-accent" strokeWidth={1.5} />
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold sm:text-4xl">Klaar om je feest te plannen?</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">Binnen twee minuten heb je een compleet voorstel met artikelen, budget en checklist. Gratis en zonder account.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/feesten" className="btn btn-primary px-6 py-3 text-base">
              Start met plannen <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/eigen-feest" className="btn btn-secondary px-6 py-3 text-base">
              Eigen feest beschrijven
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
