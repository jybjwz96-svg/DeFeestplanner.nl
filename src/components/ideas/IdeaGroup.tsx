import { ChevronDown } from "lucide-react";

/** Inklapbare groep (bijv. "Warme hapjes") met een teller, zodat je niet langs alles hoeft te scrollen. */
export function IdeaGroup({ id, title, emoji, count, open = false, children }: { id: string; title: string; emoji: string; count: number; open?: boolean; children: React.ReactNode }) {
  return (
    <details id={id} open={open} className="group/g card scroll-mt-24 overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-sand-50 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden>
            {emoji}
          </span>
          <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        </span>
        <span className="flex items-center gap-2 text-sm text-ink-muted">
          {count}
          <ChevronDown className="h-5 w-5 transition group-open/g:rotate-180" />
        </span>
      </summary>
      <div className="divide-y divide-sand-100">{children}</div>
    </details>
  );
}

/** Eén idee als inklapbare regel: titel en korte info zichtbaar, de rest na een tik. */
export function IdeaRow({ id, emoji, title, sub, badge, children }: { id: string; emoji: React.ReactNode; title: string; sub?: string; badge?: string; children: React.ReactNode }) {
  return (
    <details id={id} className="group/r scroll-mt-24">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 transition hover:bg-sand-50 [&::-webkit-details-marker]:hidden">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sand-100 text-xl" aria-hidden>
          {emoji}
        </span>
        <span className="min-w-0 flex-1">
          <h3 className="font-semibold leading-tight">{title}</h3>
          {sub && <span className="block truncate text-xs text-ink-muted">{sub}</span>}
        </span>
        {badge && <span className="chip shrink-0 text-xs">{badge}</span>}
        <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition group-open/r:rotate-180" />
      </summary>
      <div className="px-5 pb-5 sm:pl-[4.25rem]">{children}</div>
    </details>
  );
}
