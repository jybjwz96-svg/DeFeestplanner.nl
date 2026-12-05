import type { Category, PlanDetail } from "@/lib/types";
import { ITEM_STATUSES, TASK_PHASES, unitLabel } from "@/lib/types";
import { planStats, shoppingList } from "@/lib/planner/insights";
import { buildTimeline, formatDate } from "@/lib/planner/tasks";
import { Logo } from "./Logo";
import { PrintButton } from "./PrintButton";

export type PrintPart = "alles" | "checklist" | "boodschappen";

const STATUS = Object.fromEntries(ITEM_STATUSES.map((s) => [s.id, s.label])) as Record<string, string>;

/** Printvriendelijke weergave; via de printdialoog ook op te slaan als PDF. Alleen wat nodig is. */
export function PrintView({ detail, categories, part, backHref }: { detail: PlanDetail; categories: Category[]; part: PrintPart; backHref: string }) {
  const { plan, items, tasks } = detail;
  const cat = new Map(categories.map((c) => [c.slug, c.name]));
  const catName = (s: string) => cat.get(s) ?? s;
  const needed = items.filter((i) => i.status !== "niet_nodig");
  const stats = planStats(items);
  const box = (checked = false) =>
    checked ? (
      <span className="inline-grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px] bg-ink text-[9px] text-white">✓</span>
    ) : (
      <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-ink/50" />
    );
  const title = { alles: "Feestplanning", checklist: "Checklist", boodschappen: "Boodschappenlijst" }[part];
  const shop = shoppingList(items);
  const timeline = buildTimeline(plan.date, tasks);
  const byId = new Map(tasks.map((t) => [t.id, t]));

  return (
    <div className="mx-auto max-w-3xl bg-white px-6 py-8 text-[13px] leading-snug text-ink print:max-w-none print:p-0">
      <div className="no-print mb-6 flex items-center justify-between gap-3 rounded-2xl bg-sand-100 p-4">
        <p className="text-sm text-ink-soft">Tip: kies in het printvenster &lsquo;Opslaan als PDF&rsquo; om een PDF te maken.</p>
        <div className="flex gap-2">
          <a href={backHref} className="btn btn-ghost btn-sm">
            Terug
          </a>
          <PrintButton />
        </div>
      </div>

      <header className="flex items-start justify-between gap-4 border-b border-sand-300 pb-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-ink-muted">{title}</p>
          <h1 className="text-3xl font-semibold">{plan.name}</h1>
          <p className="mt-1 text-ink-soft">
            {plan.date ? formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Datum nog niet bekend"} · {plan.guests} gasten ·{" "}
            {{ binnen: "binnen", buiten: "buiten", beide: "binnen en buiten" }[plan.location]}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {stats.settled} van {stats.needed} artikelen geregeld · {tasks.filter((t) => t.done).length} van {tasks.length} taken klaar
          </p>
        </div>
        <Logo className="hidden scale-90 sm:inline-flex print:inline-flex" />
      </header>

      {(part === "alles" || part === "checklist") && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-semibold">Takenlijst</h2>
          <div className="space-y-4">
            {timeline
              .filter((e) => e.tasks.length)
              .map((e) => (
                <div key={e.milestone.id} className="break-inside-avoid">
                  <h3 className="font-sans text-sm font-semibold tracking-normal">
                    {e.milestone.label}
                    {e.date && <span className="font-normal text-ink-muted"> · {formatDate(e.date)}</span>}
                  </h3>
                  <ul className="mt-1.5 space-y-1">
                    {e.tasks.map((t) => (
                      <li key={t.id} className="flex items-start gap-2">
                        {box(t.done)}
                        <span className={t.done ? "text-ink-muted line-through" : ""}>
                          {t.title}
                          {byId.get(t.id)?.assignee && <span className="text-ink-muted"> · {byId.get(t.id)!.assignee}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
          {part === "checklist" && (
            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
              {TASK_PHASES.map((p) => {
                const n = tasks.filter((t) => t.phase === p.id).length;
                return n ? (
                  <span key={p.id}>
                    {p.label}: {tasks.filter((t) => t.phase === p.id && t.done).length}/{n}
                  </span>
                ) : null;
              })}
            </p>
          )}
        </section>
      )}

      {(part === "alles" || part === "checklist") && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">Artikelen</h2>
          {[...new Set(needed.map((i) => i.category))].map((c) => (
            <div key={c} className="mb-3 break-inside-avoid">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">{catName(c)}</p>
              <ul className="mt-1 space-y-1">
                {needed
                  .filter((i) => i.category === c)
                  .map((i) => (
                    <li key={i.id} className="flex items-start gap-2">
                      {box(i.done || i.status === "in_bezit")}
                      <span className="w-24 shrink-0 font-semibold tabular-nums">
                        {i.qty} {unitLabel(i.unit, i.qty)}
                      </span>
                      <span className="flex-1">{i.name}</span>
                      <span className="text-xs text-ink-muted">{STATUS[i.status]}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {part === "boodschappen" && (
        <section className="mt-6 grid gap-6 sm:grid-cols-2 print:grid-cols-2">
          {(
            [
              ["Kopen", shop.kopen],
              ["Huren / reserveren", shop.huren],
              ["Nog regelen", shop.regelen],
            ] as const
          ).map(([label, groups]) =>
            groups.length ? (
              <div key={label}>
                <h3 className="font-sans text-sm font-semibold uppercase tracking-wider">{label}</h3>
                {groups.map((g) => (
                  <div key={g.category} className="mt-2 break-inside-avoid">
                    <p className="text-xs text-ink-muted">{catName(g.category)}</p>
                    <ul className="mt-1 space-y-1">
                      {g.items.map((i) => (
                        <li key={i.id} className="flex items-start gap-2">
                          {box()}
                          <span>
                            <strong>
                              {i.qty} {unitLabel(i.unit, i.qty)}
                            </strong>{" "}
                            {i.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null,
          )}
        </section>
      )}

      <footer className="mt-10 border-t border-sand-200 pt-3 text-[11px] text-ink-muted">Gemaakt met DeFeestplanners.nl</footer>
    </div>
  );
}
