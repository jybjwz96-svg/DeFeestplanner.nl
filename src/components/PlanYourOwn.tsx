import Link from "@/components/SmartLink";
import { Sparkles } from "lucide-react";

/**
 * Vriendelijke regel voor gasten en meekijkers: zelf ook een feest? Zo wordt elke gedeelde
 * planning, uitnodiging of lijst een manier om nieuwe bezoekers te vinden.
 */
export function PlanYourOwn({ source, made = "Dit is gemaakt met De Feestplanners." }: { source: string; made?: string }) {
  return (
    <div className="no-print mt-10 rounded-3xl bg-sand-50 p-6 text-center">
      <p className="text-sm text-ink-soft">{made} Zelf ook iets te vieren? Plan het gratis, met checklist, uitnodiging en boodschappenlijst.</p>
      <Link href={`/feesten?utm_source=${encodeURIComponent(source)}&utm_medium=delen`} className="btn btn-primary mt-3">
        <Sparkles className="h-4 w-4" /> Plan zelf je feest
      </Link>
    </div>
  );
}
