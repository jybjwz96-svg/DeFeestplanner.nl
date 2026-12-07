import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, Users } from "lucide-react";
import { getOwnerId, isOwner } from "@/lib/api";
import { getPlan } from "@/lib/db/plans";
import { listWishlists } from "@/lib/db/wishlists";
import { isBringList } from "@/lib/wishlist";
import { WishlistCreate } from "@/components/wishlist/WishlistCreate";

export const metadata: Metadata = {
  title: "Wie neemt wat mee? Gratis meeneemlijst voor je feest",
  description: "Maak gratis een meeneemlijst voor je feest, BBQ of potluck. Gasten kiezen zelf wat ze meenemen, zodat er niets dubbel komt. Zonder account.",
  alternates: { canonical: "/wie-neemt-wat-mee" },
};

export const dynamic = "force-dynamic";

const STEPS = [
  ["1", "Maak een lijst", "Zet erop wat er mee moet komen: salades, toetjes, drinken of extra stoelen."],
  ["2", "Deel de link", "Stuur de link via WhatsApp naar je gasten. Ze hebben geen account nodig."],
  ["3", "Gasten kiezen", "Iedereen tikt aan wat hij meeneemt. Zo zie je meteen wat er nog open staat."],
];

export default async function WieNeemtWatMeePage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const { plan } = await searchParams;
  const owner = await getOwnerId();
  const lists = owner ? (await listWishlists(owner)).filter((l) => isBringList(l)) : [];
  const planId = typeof plan === "string" && /^[0-9a-f-]{36}$/i.test(plan) && (await isOwner(plan)) ? plan : null;
  const planName = planId ? (await getPlan(planId))?.plan.name : null;

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Wie neemt wat mee?</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Laat gasten kiezen wat ze meenemen</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Handig bij een BBQ, potluck, buurtfeest of verjaardag waar iedereen iets meebrengt. Gasten kiezen zelf wat ze meenemen, zodat je niet drie keer pastasalade krijgt en niemand het toetje.
      </p>

      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {STEPS.map(([n, t, d]) => (
          <li key={n} className="card flex gap-3 p-4">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent">{n}</span>
            <span>
              <span className="block font-semibold">{t}</span>
              <span className="block text-sm text-ink-soft">{d}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <section className={`space-y-3 ${lists.length === 0 ? "hidden lg:block" : ""}`}>
          <h2 className="text-2xl font-semibold">Mijn meeneemlijsten</h2>
          {lists.length === 0 ? (
            <p className="card p-6 text-ink-soft">Je hebt nog geen meeneemlijst. Maak er hiernaast een aan; hij verschijnt dan hier.</p>
          ) : (
            <ul className="space-y-3">
              {lists.map((l) => (
                <li key={l.id}>
                  <Link href={`/wenslijst/${l.id}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                      <Users className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{l.title}</span>
                      <span className="block text-sm text-ink-muted">
                        {l.itemCount} {l.itemCount === 1 ? "ding" : "dingen"} op de lijst
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <WishlistCreate bring planId={planId} defaultTitle={planName ? `${planName}: wie neemt wat mee?` : ""} />
      </div>
    </div>
  );
}
