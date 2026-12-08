import Link from "@/components/SmartLink";
import { ArrowRight } from "lucide-react";
import { ShopButtons, ThumbName } from "@/components/ShopButtons";
import { seasonShopFor } from "@/data/seasonShop";

/** "Nu nodig": vier dingen die bij het seizoen horen, met knoppen naar bol en Amazon. */
export function SeasonShopBlock({ today = new Date() }: { today?: Date }) {
  const s = seasonShopFor(today);
  return (
    <section className="container-page pt-12" aria-labelledby="nu-nodig">
      <div className="flex items-end justify-between gap-4">
        <h2 id="nu-nodig" className="text-2xl font-semibold sm:text-3xl">
          {s.emoji} Nu nodig: {s.title.toLowerCase()}
        </h2>
        <Link href={s.href} className="shrink-0 text-sm font-semibold text-accent hover:underline">
          Plan het <ArrowRight className="inline h-3.5 w-3.5" />
        </Link>
      </div>
      <ul className="card mt-4 divide-y divide-sand-100">
        {s.items.map((g) => (
          <li key={g.search} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 sm:px-5">
            <ThumbName name={g.name} query={g.search} className="font-medium" />
            <ShopButtons query={g.search} />
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">Partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
    </section>
  );
}
