import { ExternalLink, Palette } from "lucide-react";
import type { PartyDesign } from "@/lib/assistant";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";

const REL = "sponsored nofollow noopener noreferrer";
const bol = PROVIDERS.find((p) => p.id === "bol")!;

/** Feestontwerp van de AI-feestontwerper: sfeer, kleuren, decoratie, verlichting, hapjes en drankjes. */
export function PartyDesignCard({ design }: { design: PartyDesign }) {
  const shop = (items: string[]) => (
    <ul className="mt-1.5 space-y-1">
      {items.map((x) => (
        <li key={x} className="flex items-start justify-between gap-2">
          <span>{x}</span>
          <a href={affiliateUrl(bol.search(x), "bol")} data-klik={`ontwerp: ${x}`} target="_blank" rel={REL} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent hover:underline">
            Bekijk <ExternalLink className="h-3 w-3" />
          </a>
        </li>
      ))}
    </ul>
  );
  const plain = (items: string[]) => (
    <ul className="mt-1.5 list-disc space-y-1 pl-4">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
  const blocks: [string, string[], boolean][] = [
    ["Decoratie", design.decoratie, true],
    ["Verlichting", design.verlichting, true],
    ["Hapjes", design.hapjes, false],
    ["Drankjes", design.drankjes, false],
  ];
  return (
    <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Palette className="h-4 w-4 text-accent" /> Jouw feestontwerp
      </p>
      {design.sfeer && <p className="mt-1.5 text-sm text-ink-soft">{design.sfeer}</p>}
      {design.kleuren.length > 0 && (
        <div className="mt-3 flex gap-1.5" aria-label="Kleurenpalet">
          {design.kleuren.map((c) => (
            <span key={c} className="h-8 w-8 rounded-full border border-white shadow-sm" style={{ background: c }} title={c} />
          ))}
        </div>
      )}
      <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
        {blocks.map(
          ([title, items, withShop]) =>
            items.length > 0 && (
              <div key={title}>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{title}</p>
                {withShop ? shop(items) : plain(items)}
              </div>
            ),
        )}
      </div>
      {design.tips.length > 0 && (
        <div className="mt-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Tips</p>
          {plain(design.tips)}
        </div>
      )}
    </div>
  );
}
