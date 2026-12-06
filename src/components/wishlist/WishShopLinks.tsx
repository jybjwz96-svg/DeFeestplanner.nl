import { ExternalLink, Search } from "lucide-react";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";
import { linkLabel } from "@/lib/wishlist";

const REL_SHOP = "noopener noreferrer nofollow sponsored";
/** Links die de maker zelf plakt: niet van ons, dus zonder "sponsored". */
const REL_OWN = "noopener noreferrer nofollow";

/**
 * Bij een wens met eigen link: die link. Zonder link: zoekknoppen naar webshops uit de
 * centrale lijst (src/lib/affiliate.ts). Geen verzonnen producten, geen prijzen.
 */
export function WishShopLinks({ name, url }: { name: string; url: string | null }) {
  if (url) {
    return (
      <a href={url} target="_blank" rel={REL_OWN} className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:text-ink">
        <ExternalLink className="h-3 w-3" /> Bekijk op {linkLabel(url)}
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
