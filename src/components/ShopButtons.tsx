import { ShoppingBag } from "lucide-react";
import { PROVIDER_COLORS, PROVIDERS, affiliateUrl } from "@/lib/affiliate";
import type { Gear } from "@/lib/gear";

const REL = "noopener noreferrer nofollow sponsored";

/** Kleine knoppen "Bol.com" en "Amazon" met onze partnerlink (klikken worden geteld). */
export function ShopButtons({ query }: { query: string }) {
  return (
    <span className="inline-flex shrink-0 flex-wrap gap-1">
      {PROVIDERS.map((p) => (
        <a
          key={p.id}
          href={affiliateUrl(p.search(query), p.id)}
          data-klik={query}
          target="_blank"
          rel={REL}
          className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-accent hover:text-accent"
          title={`Zoek "${query}" bij ${p.name} (opent in nieuw tabblad)`}
        >
          <span className="h-2 w-2 rounded-full" style={{ background: PROVIDER_COLORS[p.id] }} aria-hidden /> {p.name}
        </a>
      ))}
    </span>
  );
}

/** Lijstje "Handig om te hebben" met knoppen naar bol en Amazon. */
export function GearList({ items, title = "Handig om te hebben", className = "" }: { items: Gear[]; title?: string; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={className}>
      {title && (
        <h4 className="flex items-center gap-1.5 text-sm font-semibold">
          <ShoppingBag className="h-4 w-4 text-accent" /> {title}
        </h4>
      )}
      <ul className="mt-1 divide-y divide-sand-100 text-sm">
        {items.map((g) => (
          <li key={g.search} className="flex flex-wrap items-center justify-between gap-x-2 py-1.5">
            <span>{g.name}</span>
            <ShopButtons query={g.search} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Blok voor onderaan een pagina of gids, met de korte uitleg over partnerlinks. */
export function GearBlock({ items, title, intro }: { items: Gear[]; title: string; intro?: string }) {
  if (!items.length) return null;
  return (
    <section className="card mt-10 p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {intro && <p className="mt-1 text-sm text-ink-soft">{intro}</p>}
      <GearList items={items} title="" className="mt-2" />
      <p className="mt-3 text-xs text-ink-muted">Dit zijn partnerlinks: koop je iets, dan krijgen wij soms een kleine vergoeding. Jij betaalt niets extra.</p>
    </section>
  );
}
