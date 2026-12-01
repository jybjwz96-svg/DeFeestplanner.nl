import { Info } from "lucide-react";
import type { PriceStatus } from "@/lib/types";

/** Label dat duidelijk maakt of een prijs indicatief of geverifieerd is. */
export function PriceStatusBadge({ status, className = "" }: { status: PriceStatus; className?: string }) {
  return status === "geverifieerd" ? (
    <span className={`chip border-sage/30 bg-sage-soft text-sage ${className}`}>Geverifieerde prijs</span>
  ) : (
    <span className={`chip ${className}`} title="Geschatte gangbare marktprijs, geen actuele winkelprijs">
      <Info className="h-3 w-3" /> Richtprijs
    </span>
  );
}

export function PriceNote({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2 text-xs leading-relaxed text-ink-muted ${className}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      Alle bedragen zijn indicatieve richtprijzen (incl. btw) op basis van gangbare marktprijzen, geen actuele winkelprijzen. Werkelijke prijzen verschillen per leverancier, regio en seizoen.
    </p>
  );
}
