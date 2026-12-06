import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, Heart, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Over ons",
  description: "DeFeestplanners.nl is een gratis Nederlandse feestplanner: checklists, takenlijsten en ideeën voor elk feest, zonder account en zonder gedoe.",
  alternates: { canonical: "/over-ons" },
};

const POINTS = [
  { icon: Sparkles, title: "Gratis en zonder account", text: "Je kunt alles gebruiken zonder je aan te melden. We vragen nooit om je e-mailadres." },
  { icon: ShieldCheck, title: "Zuinig met je gegevens", text: "Wat je invult blijft zoveel mogelijk in je eigen browser. We gebruiken geen cookies om je te volgen." },
  { icon: Heart, title: "Gemaakt in Nederland", text: "Met Nederlandse feesten, gewoontes en feestdagen, van Sinterklaas tot Koningsdag." },
];

export default function OverOnsPage() {
  return (
    <div className="container-page max-w-3xl pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Over ons</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Feesten geven zonder stress</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
        <p>
          Een feest organiseren is leuk, maar er komt veel bij kijken. Hoeveel drinken heb je nodig? Wanneer stuur je de uitnodigingen? Wie neemt wat mee? DeFeestplanners.nl helpt je daarbij, van het
          eerste idee tot het opruimen.
        </p>
        <p>
          Kies een feest of beschrijf je eigen idee, en je krijgt direct een checklist die is afgestemd op je aantal gasten, een takenlijst met een tijdsplanning en ideeën voor spelletjes, hapjes en
          muziek. Samen organiseren kan ook: deel je planning met een linkje.
        </p>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {POINTS.map((p) => (
          <li key={p.title} className="card p-5">
            <p.icon className="h-6 w-6 text-accent" />
            <p className="mt-2 font-semibold">{p.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{p.text}</p>
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Hoe verdienen we geld?</h2>
        <p className="mt-2 leading-relaxed text-ink-soft">
          De site is gratis. Bij sommige artikelen staat een link naar een webshop. Koop je daar iets, dan krijgen wij soms een kleine vergoeding van die winkel. Jij betaalt daar niets extra voor, en
          het heeft geen invloed op welke artikelen we aanraden. We verkopen zelf niets.
        </p>
      </section>
      <Link href="/" className="btn btn-primary mt-8">
        Begin met plannen <ArrowRight className="h-4 w-4" />
      </Link>
      <p className="mt-6 text-sm text-ink-muted">
        Lees ook onze <Link href="/privacy" className="underline">privacyverklaring</Link> en <Link href="/voorwaarden" className="underline">gebruiksvoorwaarden</Link>.
      </p>
    </div>
  );
}
