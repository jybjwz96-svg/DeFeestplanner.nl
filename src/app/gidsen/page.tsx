import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GUIDES } from "@/data/guides";

export const metadata: Metadata = {
  title: "Gidsen: zo organiseer je een feest",
  description: "Praktische stappenplannen voor je feest: een kinderfeestje, verjaardag, tuinfeest of babyshower organiseren, en hoeveel eten en drinken je nodig hebt.",
  alternates: { canonical: "/gidsen" },
};

export default function GidsenPage() {
  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Gidsen</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Zo organiseer je een feest</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">Praktische stappenplannen, kort en duidelijk. Klaar met lezen? Maak er met één klik je eigen checklist van.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/gidsen/${g.slug}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5">
              <span className="text-3xl" aria-hidden>
                {g.emoji}
              </span>
              <span className="mt-2 block font-display text-xl font-semibold">{g.title}</span>
              <span className="mt-1 block flex-1 text-sm text-ink-soft">{g.description}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent group-hover:underline">
                Lees de gids <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
