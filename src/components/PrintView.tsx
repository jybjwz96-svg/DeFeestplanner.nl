import type { Category, PlanDetail } from "@/lib/types";
import { TASK_PHASES, unitLabel } from "@/lib/types";
import { lineTotal, sumLines } from "@/lib/planner/generate";
import { shoppingList } from "@/lib/planner/insights";
import { addDays, buildTimeline, formatDate } from "@/lib/planner/tasks";
import { euro } from "@/lib/planner/quantity";
import { Logo } from "./Logo";
import { PrintButton } from "./PrintButton";

export type PrintPart = "alles" | "checklist" | "boodschappen";

/** Printvriendelijke weergave; via de printdialoog van de browser ook op te slaan als PDF. */
export function PrintView({ detail, categories, part, backHref }: { detail: PlanDetail; categories: Category[]; part: PrintPart; backHref: string }) {
  const { plan, items, tasks } = detail;
  const cat = new Map(categories.map((c) => [c.slug, c.name]));
  const catName = (s: string) => cat.get(s) ?? s;
  const box = <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-[3px] border border-ink/50 align-middle" />;
  const title = { alles: "Feestplanning", checklist: "Checklist", boodschappen: "Boodschappenlijst" }[part];
  const shop = shoppingList(items);
  const timeline = buildTimeline(plan.date, tasks);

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
            {plan.budget > 0 && <> · budget {euro(plan.budget)}</>}
          </p>
        </div>
        <Logo className="scale-90" />
      </header>

      {(part === "alles" || part === "checklist") && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-semibold">{part === "alles" ? "Tijdsplanning en checklist" : "Taken per moment"}</h2>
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
                        {t.done ? <span className="inline-grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px] bg-ink text-[9px] text-white">✓</span> : box}
                        <span className={t.done ? "text-ink-muted line-through" : ""}>{t.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
          {part === "checklist" && (
            <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-ink-muted">
              {TASK_PHASES.map((p) => {
                const n = tasks.filter((t) => t.phase === p.id).length;
                return n ? (
                  <span key={p.id}>
                    {p.label}: {tasks.filter((t) => t.phase === p.id && t.done).length}/{n} klaar
                  </span>
                ) : null;
              })}
            </div>
          )}
        </section>
      )}

      {(part === "alles" || part === "boodschappen") && (
        <section className="mt-8 break-before-auto">
          <h2 className="mb-3 text-xl font-semibold">{part === "alles" ? "Artikelen" : "Nog te kopen en te huren"}</h2>
          {part === "alles" ? (
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-sand-300 text-left text-xs uppercase tracking-wider text-ink-muted">
                  <th className="py-1.5 pr-2 font-medium" />
                  <th className="py-1.5 pr-2 font-medium">Artikel</th>
                  <th className="py-1.5 pr-2 font-medium">Aantal</th>
                  <th className="py-1.5 pr-2 font-medium">Kopen/huren</th>
                  <th className="py-1.5 text-right font-medium">Richtprijs</th>
                </tr>
              </thead>
              {[...new Set(items.map((i) => i.category))].map((c) => (
                <tbody key={c} className="break-inside-avoid">
                  <tr>
                    <td colSpan={5} className="pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-accent">
                      {catName(c)}
                    </td>
                  </tr>
                  {items
                    .filter((i) => i.category === c)
                    .map((i) => (
                      <tr key={i.id} className="border-b border-sand-100">
                        <td className="py-1 pr-2">{i.checked ? "✓" : box}</td>
                        <td className="py-1 pr-2">{i.name}</td>
                        <td className="py-1 pr-2 tabular-nums">
                          {i.qty} {unitLabel(i.unit, i.qty)}
                        </td>
                        <td className="py-1 pr-2">{i.acquisition}</td>
                        <td className="py-1 text-right tabular-nums">{lineTotal(i) > 0 ? euro(lineTotal(i)) : "—"}</td>
                      </tr>
                    ))}
                </tbody>
              ))}
              <tfoot>
                <tr>
                  <td colSpan={4} className="pt-3 text-right font-semibold">
                    Geschat totaal
                  </td>
                  <td className="pt-3 text-right font-semibold tabular-nums">{euro(sumLines(items))}</td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 print:grid-cols-2">
              {(
                [
                  ["Kopen", shop.kopen],
                  ["Huren / reserveren", shop.huren],
                  ["Zelf regelen", shop.regelen],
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
                              {box}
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
            </div>
          )}
        </section>
      )}

      <footer className="mt-10 border-t border-sand-200 pt-3 text-[11px] text-ink-muted">
        Gemaakt met DeFeestplanner.nl{plan.date ? ` · feestdatum ${addDays(plan.date, 0)}` : ""}. Bedragen zijn indicatieve richtprijzen, geen actuele winkelprijzen.
      </footer>
    </div>
  );
}
