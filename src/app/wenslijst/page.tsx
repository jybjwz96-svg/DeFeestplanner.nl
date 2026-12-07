import type { Metadata } from "next";
import Link from "@/components/SmartLink";
import { ArrowRight, Gift } from "lucide-react";
import { getOwnerId, isOwner } from "@/lib/api";
import { getPlan } from "@/lib/db/plans";
import { listWishlists } from "@/lib/db/wishlists";
import { isBringList, isRsvpList } from "@/lib/wishlist";
import { WishlistCreate } from "@/components/wishlist/WishlistCreate";

export const metadata: Metadata = {
  title: "Wenslijst maken voor je verjaardag of babyshower",
  description: "Maak een wenslijst voor je feest. Gasten strepen af wat ze kopen, zodat er geen dubbele cadeaus komen. Gratis en zonder account.",
  alternates: { canonical: "/wenslijst" },
};

export const dynamic = "force-dynamic";

export default async function WenslijstPage({ searchParams }: { searchParams: Promise<{ plan?: string | string[] }> }) {
  const { plan } = await searchParams;
  const owner = await getOwnerId();
  const lists = owner ? (await listWishlists(owner)).filter((l) => !isBringList(l) && !isRsvpList(l)) : [];
  const planId = typeof plan === "string" && /^[0-9a-f-]{36}$/i.test(plan) && (await isOwner(plan)) ? plan : null;
  const planName = planId ? (await getPlan(planId))?.plan.name : null;

  return (
    <div className="container-page pt-8 pb-12 sm:pt-12">
      <p className="eyebrow">Wenslijst</p>
      <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Maak een wenslijst</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
        Zet de cadeauwensen op een rij en deel de lijst met je gasten. Zij strepen af wat ze kopen, zodat er geen dubbele cadeaus komen. Met de verrassingsmodus ziet de jarige niet wat er al gekocht is.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <section className={`space-y-3 ${lists.length === 0 ? "hidden lg:block" : ""}`}>
          <h2 className="text-2xl font-semibold">Mijn wenslijsten</h2>
          {lists.length === 0 ? (
            <p className="card p-6 text-ink-soft">Je hebt nog geen wenslijst. Maak er hiernaast een aan; hij verschijnt dan hier.</p>
          ) : (
            <ul className="space-y-3">
              {lists.map((l) => (
                <li key={l.id}>
                  <Link href={`/wenslijst/${l.id}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                      <Gift className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{l.title}</span>
                      <span className="block text-sm text-ink-muted">
                        {l.itemCount} {l.itemCount === 1 ? "wens" : "wensen"}
                        {l.forName && ` · voor ${l.forName}`}
                        {l.surprise && " · verrassingsmodus"}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <WishlistCreate planId={planId} defaultTitle={planName ? `Wenslijst ${planName}` : ""} />
      </div>
    </div>
  );
}
