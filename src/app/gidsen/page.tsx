import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { GUIDES, type Guide } from "@/data/guides";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Feest organiseren: gidsen en stappenplannen",
  description:
    "Praktische stappenplannen voor elk feest: kinderfeestje, verjaardag, Abraham of Sarah, babyshower, bruiloft en meer. Plus tips over budget, uitnodigen en hoeveel eten en drinken je nodig hebt.",
  alternates: { canonical: "/gidsen" },
};

export default function GidsenPage() {
  const perFeest = GUIDES.filter((g) => g.cta.href.startsWith("/feesten/"));
  const handig = GUIDES.filter((g) => !g.cta.href.startsWith("/feesten/"));
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <JsonLd data={breadcrumbLd([["Gidsen", "/gidsen"]])} />
      <p className="eyebrow">Gidsen</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Zo organiseer je een feest</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">Korte stappenplannen. Klaar met lezen? Maak er met één klik je eigen checklist van.</p>
      <GuideGroup title="Handig om te weten" guides={handig} />
      <GuideGroup title="Per feest" guides={perFeest} />
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/kinderfeest-thema" className="card p-4 font-semibold transition hover:-translate-y-0.5">🦖 Kinderfeest-thema&apos;s: dino, eenhoorn, piraten en meer</Link>
        <Link href="/cadeau-ideeen" className="card p-4 font-semibold transition hover:-translate-y-0.5">🎀 Cadeau-ideeën: 30, 40, Abraham, kraamcadeau en meer</Link>
        <Link href="/feestdagen-thuis" className="card p-4 font-semibold transition hover:-translate-y-0.5">🥂 Oud en nieuw, kerst en Valentijn thuis vieren</Link>
      </div>
    </div>
  );
}

/** Compacte tegels: op de telefoon twee naast elkaar, zodat je weinig hoeft te scrollen. */
function GuideGroup({ title, guides }: { title: string; guides: Guide[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-4">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/gidsen/${g.slug}`} className="card flex h-full items-start gap-3 p-3 transition hover:-translate-y-0.5 sm:p-4">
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
    </section>
  );
}
