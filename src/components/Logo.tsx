import { LOGO_ROUND_SVG } from "@/lib/logoArt";

const MARK = LOGO_ROUND_SVG.replace("<svg ", '<svg class="h-full w-full" aria-hidden="true" ');

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="block h-8 w-8 shrink-0" aria-hidden dangerouslySetInnerHTML={{ __html: MARK }} />
      <span className="font-display text-lg font-semibold tracking-tight text-ink">
        De <span className="text-accent">Feestplanners</span>
      </span>
    </span>
  );
}
