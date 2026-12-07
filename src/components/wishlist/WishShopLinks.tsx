import { ExternalLink, Search, ShoppingBag } from "lucide-react";
import { PROVIDERS, affiliateUrl, partnerOwnLink } from "@/lib/affiliate";
import { linkLabel } from "@/lib/wishlist";

const REL_SHOP = "noopener noreferrer nofollow sponsored";
/** Links die de maker zelf plakt naar een andere winkel: niet van ons, dus zonder "sponsored". */
const REL_OWN = "noopener noreferrer nofollow";

/**
 * Bij een wens met eigen link: die link. Zonder link: zoekknoppen naar webshops uit de
 * centrale lijst (src/lib/affiliate.ts). Geen verzonnen producten, geen prijzen.
 */
export function WishShopLinks({ name, url }: { name: string; url: string | null }) {
  if (url) {
    // Gewone bol- of Amazon-link? Dan met onze partnercode (zelfde product, kost de gast niets extra).
    const own = partnerOwnLink(url);
    return (
      <a
        href={own.url}
        data-klik={own.partner ? "wenslijst-link" : undefined}
        target="_blank"
        rel={own.partner ? REL_SHOP : REL_OWN}
        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-sm font-semibold text-accent-dark transition hover:bg-accent hover:text-white"
        title={`Open dit cadeau bij ${linkLabel(url)} (nieuw tabblad)`}
      >
        <ShoppingBag className="h-4 w-4" /> Bekijk bij {linkLabel(url)} <ExternalLink className="h-3.5 w-3.5" />
      </a>
    );
  }
  return (
    <span className="flex flex-wrap gap-1">
      {PROVIDERS.map((p) => (
        <a
          key={p.id}
          href={affiliateUrl(p.search(name), p.id)}
          data-klik="wenslijst"
          target="_blank"
          rel={REL_SHOP}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:bg-sand-100 hover:text-ink"
          title={`Zoek "${name}" bij ${p.name} (opent in nieuw tabblad)`}
        >
          <Search className="h-3 w-3" /> Zoek bij {p.name}
        </a>
      ))}
    </span>
  );
}
