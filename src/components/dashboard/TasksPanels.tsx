"use client";

import { useState } from "react";
import { AlertCircle, CalendarDays, Check, Plus, Trash2 } from "lucide-react";
import type { PlanTask, TaskPhase } from "@/lib/types";
import { TASK_PHASES } from "@/lib/types";
import { MILESTONES, addDays, buildTimeline, formatDate, todayIso } from "@/lib/planner/tasks";
import { Icon } from "@/components/Icon";
import { useDashboard } from "./context";

function useTaskActions() {
  const { detail, setDetail, call, toast } = useDashboard();
  const toggle = async (task: PlanTask) => {
    const done = !task.done;
    setDetail((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, done } : t)) }));
    const r = await call<PlanTask>(`/api/plans/${detail.plan.id}/tasks/${task.id}`, "PATCH", { done });
    if (!r) setDetail((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === task.id ? task : t)) }));
  };
  const remove = async (task: PlanTask) => {
    setDetail((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== task.id) }));
    const r = await call(`/api/plans/${detail.plan.id}/tasks/${task.id}`, "DELETE");
    if (!r) setDetail((d) => ({ ...d, tasks: [...d.tasks, task] }));
    else toast("Taak verwijderd");
  };
  return { toggle, remove };
}

export function TaskCheckbox({ task, readOnly }: { task: PlanTask; readOnly: boolean }) {
  const { toggle } = useTaskActions();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={task.done}
      aria-label={`${task.title} ${task.done ? "niet meer afvinken" : "afvinken"}`}
      disabled={readOnly}
      onClick={() => toggle(task)}
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${task.done ? "border-sage bg-sage text-white" : "border-sand-400 bg-white hover:border-sage"} disabled:cursor-default`}
    >
      {task.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </button>
  );
}

export function ChecklistPanel() {
  const { detail, readOnly } = useDashboard();
  const { remove } = useTaskActions();
  const { plan, tasks } = detail;
  const today = todayIso();
  const done = tasks.filter((t) => t.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Mijn checklist</h2>
          <p className="text-sm text-ink-soft">
            {done} van {tasks.length} taken afgerond
          </p>
        </div>
        <a href={`${readOnly ? `/gedeeld/${plan.shareToken}` : `/planning/${plan.id}`}/print?deel=checklist`} target="_blank" className="btn btn-secondary btn-sm no-print" rel="noreferrer">
          Printbare checklist
        </a>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-sand-100">
        <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {TASK_PHASES.map((ph) => {
          const list = tasks.filter((t) => t.phase === ph.id).sort((a, b) => a.offsetDays - b.offsetDays);
          if (!list.length) return null;
          return (
            <section key={ph.id} className="card p-5">
              <h3 className="flex items-center justify-between font-sans text-base font-semibold tracking-normal">
                <span className="flex items-center gap-2">
                  <Icon name={ph.icon} className="h-4 w-4 text-accent" /> {ph.label}
                </span>
                <span className="text-xs font-normal text-ink-muted">
                  {list.filter((t) => t.done).length}/{list.length}
                </span>
              </h3>
              <ul className="mt-3 space-y-1">
                {list.map((t) => {
                  const due = plan.date ? addDays(plan.date, t.offsetDays) : null;
                  const overdue = !!due && !t.done && due < today;
                  return (
                    <li key={t.id} className="group flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-sand-50">
                      <span className="mt-0.5">
                        <TaskCheckbox task={t} readOnly={readOnly} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm ${t.done ? "text-ink-muted line-through" : "text-ink"}`}>{t.title}</p>
                        {t.description && <p className="text-xs text-ink-muted">{t.description}</p>}
                        <p className={`mt-0.5 flex items-center gap-1 text-xs ${overdue ? "font-medium text-danger" : "text-ink-muted"}`}>
                          {overdue && <AlertCircle className="h-3 w-3" />}
                          {due ? `${overdue ? "Had al moeten gebeuren · " : ""}${formatDate(due)}` : relLabel(t.offsetDays)}
                        </p>
                      </div>
                      {!readOnly && (
                        <button type="button" onClick={() => remove(t)} className="rounded-full p-1 text-ink-muted opacity-0 transition hover:text-danger focus:opacity-100 group-hover:opacity-100" aria-label={`Taak ${t.title} verwijderen`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      {!readOnly && <AddTask />}
    </div>
  );
}

function relLabel(offset: number) {
  if (offset === 0) return "Op de feestdag";
  if (offset === -1) return "De dag ervoor";
  if (offset < 0) return offset <= -7 ? `${Math.round(-offset / 7)} weken vooraf` : `${-offset} dagen vooraf`;
  return `${offset} dag${offset === 1 ? "" : "en"} na het feest`;
}

function AddTask() {
  const { detail, setDetail, call, toast } = useDashboard();
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<TaskPhase>("voorbereiding");
  const [offset, setOffset] = useState(-7);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    const t = await call<PlanTask>(`/api/plans/${detail.plan.id}/tasks`, "POST", { title: title.trim(), phase, offsetDays: offset });
    if (!t) return;
    setDetail((d) => ({ ...d, tasks: [...d.tasks, t] }));
    setTitle("");
    toast("Taak toegevoegd");
  };
  return (
    <form onSubmit={submit} className="card grid gap-3 p-5 sm:grid-cols-[1fr_auto_auto_auto]">
      <input className="input" placeholder="Nieuwe taak, bijvoorbeeld 'Oppas regelen'" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} aria-label="Nieuwe taak" />
      <select className="input" value={phase} onChange={(e) => setPhase(e.target.value as TaskPhase)} aria-label="Categorie van de taak">
        {TASK_PHASES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
      <select className="input" value={offset} onChange={(e) => setOffset(Number(e.target.value))} aria-label="Wanneer">
        {MILESTONES.map((m) => (
          <option key={m.id} value={m.offset}>
            {m.label}
          </option>
        ))}
      </select>
      <button className="btn btn-primary" disabled={title.trim().length < 2}>
        <Plus className="h-4 w-4" /> Toevoegen
      </button>
    </form>
  );
}

export function TimelinePanel() {
  const { detail, readOnly } = useDashboard();
  const { plan, tasks } = detail;
  const timeline = buildTimeline(plan.date, tasks);
  const byId = new Map(tasks.map((t) => [t.id, t]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Tijdsplanning</h2>
        <p className="text-sm text-ink-soft">
          {plan.date ? (
            <>
              Teruggerekend vanaf <strong>{formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</strong>. Verander je de datum, dan schuift alles mee.
            </>
          ) : (
            "Vul een feestdatum in bij Instellingen; dan krijgt elke stap een concrete datum."
          )}
        </p>
      </div>
      <ol className="relative space-y-6 border-l-2 border-sand-200 pl-6 sm:pl-8">
        {timeline.map((e) => {
          const open = e.tasks.filter((t) => !t.done).length;
          return (
            <li key={e.milestone.id} className="relative">
              <span
                className={`absolute -left-[33px] top-1 grid h-5 w-5 place-items-center rounded-full border-2 sm:-left-[41px] ${
                  e.status === "nu" ? "border-accent bg-accent" : e.status === "verleden" ? "border-sage bg-sage" : "border-sand-300 bg-white"
                }`}
              >
                {e.status === "verleden" && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                {e.status === "nu" && <span className="h-2 w-2 animate-ping rounded-full bg-white" />}
              </span>
              <div className={`card p-5 ${e.status === "nu" ? "ring-2 ring-accent/30" : ""}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-sans text-base font-semibold tracking-normal">
                    {e.milestone.label}
                    {e.status === "nu" && <span className="ml-2 chip border-accent/30 bg-accent-soft text-accent">Nu</span>}
                  </h3>
                  {e.date && (
                    <span className="flex items-center gap-1 text-sm text-ink-muted">
                      <CalendarDays className="h-4 w-4" /> {formatDate(e.date, { weekday: "short", day: "numeric", month: "long" })}
                    </span>
                  )}
                </div>
                {e.tasks.length ? (
                  <ul className="mt-3 space-y-1.5">
                    {e.tasks.map((t) => (
                      <li key={t.id} className="flex items-start gap-3 text-sm">
                        <span className="mt-0.5">
                          <TaskCheckbox task={byId.get(t.id)!} readOnly={readOnly} />
                        </span>
                        <span className={t.done ? "text-ink-muted line-through" : t.overdue ? "text-danger" : ""}>
                          {t.title}
                          {t.overdue && <span className="ml-1 text-xs">(achterstallig)</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-ink-muted">Geen taken in deze fase.</p>
                )}
                {e.tasks.length > 0 && <p className="mt-3 text-xs text-ink-muted">{open === 0 ? "Alles afgerond 🎉" : `${open} open`}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
