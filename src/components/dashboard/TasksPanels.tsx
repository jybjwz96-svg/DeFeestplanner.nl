"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CalendarDays, CalendarPlus, Check, Download, Pencil, Plus, Printer, Trash2, UserRound, X } from "lucide-react";
import type { PlanTask, TaskPhase } from "@/lib/types";
import { TASK_PHASES } from "@/lib/types";
import { MILESTONES, addDays, buildTimeline, formatDate, todayIso } from "@/lib/planner/tasks";
import { planToIcs } from "@/lib/export/ics";
import { Icon } from "@/components/Icon";
import { useDashboard } from "./context";

const HELPER_NAME_KEY = "fp:helpernaam";

function useTaskActions() {
  const { detail, setDetail, call, toast } = useDashboard();
  const patch = async (task: PlanTask, p: Partial<PlanTask>) => {
    setDetail((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, ...p } : t)) }));
    const r = await call<PlanTask>(`/api/plans/${detail.plan.id}/tasks/${task.id}`, "PATCH", p);
    if (!r) setDetail((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === task.id ? task : t)) }));
    return !!r;
  };
  const remove = async (task: PlanTask) => {
    setDetail((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== task.id) }));
    const r = await call(`/api/plans/${detail.plan.id}/tasks/${task.id}`, "DELETE");
    if (!r) setDetail((d) => ({ ...d, tasks: [...d.tasks, task] }));
    else toast("Taak verwijderd");
  };
  return { patch, remove };
}

export function TaskCheckbox({ task }: { task: PlanTask }) {
  const { readOnly } = useDashboard();
  const { patch } = useTaskActions();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={task.done}
      aria-label={`${task.title} ${task.done ? "niet meer afvinken" : "afvinken"}`}
      disabled={readOnly}
      onClick={() => patch(task, { done: !task.done })}
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition ${task.done ? "border-sage bg-sage text-white" : "border-sand-400 bg-white hover:border-sage"} disabled:cursor-default`}
    >
      {task.done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </button>
  );
}

/** Naam van deze helper (in de browser bewaard), voor "Ik doe dit". */
function useHelperName() {
  const [name, setName] = useState("");
  useEffect(() => {
    try {
      setName(window.localStorage.getItem(HELPER_NAME_KEY) ?? "");
    } catch {
      /* geen opslag */
    }
  }, []);
  const save = (n: string) => {
    setName(n);
    try {
      window.localStorage.setItem(HELPER_NAME_KEY, n);
    } catch {
      /* geen opslag */
    }
  };
  return [name, save] as const;
}

function Assignee({ task }: { task: PlanTask }) {
  const { access } = useDashboard();
  const { patch } = useTaskActions();
  const [helperName, setHelperName] = useHelperName();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(task.assignee);
  if (access === "kijker") return task.assignee ? <span className="chip"><UserRound className="h-3 w-3" /> {task.assignee}</span> : null;

  if (editing) {
    return (
      <form
        className="flex items-center gap-1"
        onSubmit={async (e) => {
          e.preventDefault();
          const v = value.trim().slice(0, 60);
          if (access === "helper" && v) setHelperName(v);
          if (await patch(task, { assignee: v })) setEditing(false);
        }}
      >
        <input autoFocus className="input w-32 py-1 text-xs" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Naam" aria-label="Wie doet dit?" maxLength={60} />
        <button className="rounded-full p-1 text-sage hover:bg-sage-soft" aria-label="Opslaan">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button type="button" className="rounded-full p-1 text-ink-muted hover:bg-sand-100" onClick={() => setEditing(false)} aria-label="Annuleren">
          <X className="h-3.5 w-3.5" />
        </button>
      </form>
    );
  }
  if (task.assignee) {
    return (
      <button type="button" className="chip hover:border-accent" onClick={() => { setValue(task.assignee); setEditing(true); }} title="Wijzig wie dit doet">
        <UserRound className="h-3 w-3" /> {task.assignee}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs text-ink-muted hover:bg-sand-100 hover:text-ink"
      onClick={() => {
        if (access === "helper" && helperName) patch(task, { assignee: helperName });
        else {
          setValue(access === "helper" ? helperName : "");
          setEditing(true);
        }
      }}
    >
      <UserRound className="h-3 w-3" /> {access === "helper" ? (helperName ? `Ik (${helperName}) doe dit` : "Ik doe dit") : "Toewijzen"}
    </button>
  );
}

function TaskRow({ task }: { task: PlanTask }) {
  const { detail, access } = useDashboard();
  const { patch, remove } = useTaskActions();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [offset, setOffset] = useState(task.offsetDays);
  const owner = access === "eigenaar";
  const due = detail.plan.date ? addDays(detail.plan.date, task.offsetDays) : null;
  const overdue = !!due && !task.done && due < todayIso();

  if (editing) {
    return (
      <li className="rounded-xl bg-sand-50 p-3">
        <form
          className="grid gap-2 sm:grid-cols-[1fr_auto_auto]"
          onSubmit={async (e) => {
            e.preventDefault();
            if (title.trim().length < 2) return;
            if (await patch(task, { title: title.trim(), offsetDays: offset })) setEditing(false);
          }}
        >
          <input className="input py-1.5 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} aria-label="Taak" autoFocus />
          <select className="input py-1.5 text-sm" value={offset} onChange={(e) => setOffset(Number(e.target.value))} aria-label="Wanneer">
            {[...new Set([...MILESTONES.map((m) => m.offset), task.offsetDays])].sort((a, b) => a - b).map((o) => (
              <option key={o} value={o}>
                {MILESTONES.find((m) => m.offset === o)?.label ?? relLabel(o)}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            <button className="btn btn-primary btn-sm">Opslaan</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
              Annuleren
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-sand-50">
      <span className="mt-0.5">
        <TaskCheckbox task={task} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${task.done ? "text-ink-muted line-through" : "text-ink"}`}>{task.title}</p>
        {task.description && <p className="text-xs text-ink-muted">{task.description}</p>}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className={`flex items-center gap-1 text-xs ${overdue ? "font-medium text-danger" : "text-ink-muted"}`}>
            {overdue && <AlertCircle className="h-3 w-3" />}
            {due ? `${overdue ? "Had al moeten gebeuren · " : ""}${formatDate(due)}` : relLabel(task.offsetDays)}
          </span>
          <Assignee task={task} />
        </div>
      </div>
      {owner && (
        <span className="flex opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button type="button" onClick={() => setEditing(true)} className="rounded-full p-1.5 text-ink-muted hover:bg-white hover:text-ink" aria-label={`Taak ${task.title} bewerken`}>
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => remove(task)} className="rounded-full p-1.5 text-ink-muted hover:bg-white hover:text-danger" aria-label={`Taak ${task.title} verwijderen`}>
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </span>
      )}
    </li>
  );
}

export function ChecklistPanel({ exportBase }: { exportBase: string }) {
  const { detail, access, linkToken } = useDashboard();
  const { plan, tasks } = detail;
  const [who, setWho] = useState("");
  const done = tasks.filter((t) => t.done).length;
  const people = [...new Set(tasks.map((t) => t.assignee).filter(Boolean))].sort();
  const visible = who === "__geen__" ? tasks.filter((t) => !t.assignee) : who ? tasks.filter((t) => t.assignee === who) : tasks;
  const csvUrl = `/api/plans/${plan.id}/csv?type=taken${linkToken ? `&token=${encodeURIComponent(linkToken)}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Taken</h2>
          <p className="text-sm text-ink-soft">
            {done} van {tasks.length} taken afgerond{access !== "kijker" && " · wijs taken toe aan helpers"}
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          {people.length > 0 && (
            <select className="input w-auto py-1.5 text-sm" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Toon taken van">
              <option value="">Iedereen</option>
              {people.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="__geen__">Nog niet toegewezen</option>
            </select>
          )}
          <a href={`${exportBase}/print?deel=checklist`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
            <Printer className="h-3.5 w-3.5" /> Printen
          </a>
          <a href={csvUrl} className="btn btn-secondary btn-sm">
            <Download className="h-3.5 w-3.5" /> Exporteren
          </a>
          <CalendarButton />
        </div>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-sand-100">
        <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {TASK_PHASES.map((ph) => {
          const list = visible.filter((t) => t.phase === ph.id).sort((a, b) => a.offsetDays - b.offsetDays);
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
              <ul className="mt-3 space-y-0.5">
                {list.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {access === "eigenaar" && <AddTask />}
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
  const [assignee, setAssignee] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    const t = await call<PlanTask>(`/api/plans/${detail.plan.id}/tasks`, "POST", { title: title.trim(), phase, offsetDays: offset, assignee: assignee.trim() });
    if (!t) return;
    setDetail((d) => ({ ...d, tasks: [...d.tasks, t] }));
    setTitle("");
    toast("Taak toegevoegd");
  };
  return (
    <form onSubmit={submit} className="card no-print grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
      <input className="input sm:col-span-2 lg:col-span-1" placeholder="Nieuwe taak, bijvoorbeeld 'Oppas regelen'" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} aria-label="Nieuwe taak" />
      <select className="input" value={phase} onChange={(e) => setPhase(e.target.value as TaskPhase)} aria-label="Soort taak">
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
      <input className="input" placeholder="Wie (optioneel)" value={assignee} onChange={(e) => setAssignee(e.target.value)} maxLength={60} aria-label="Toewijzen aan" />
      <button className="btn btn-primary" disabled={title.trim().length < 2}>
        <Plus className="h-4 w-4" /> Toevoegen
      </button>
    </form>
  );
}

export function TimelinePanel() {
  const { detail } = useDashboard();
  const { plan, tasks } = detail;
  const timeline = buildTimeline(plan.date, tasks);
  const byId = new Map(tasks.map((t) => [t.id, t]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Tijdlijn</h2>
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
                    {e.status === "nu" && <span className="chip ml-2 border-accent/30 bg-accent-soft text-accent">Nu</span>}
                  </h3>
                  {e.date && (
                    <span className="flex items-center gap-1 text-sm text-ink-muted">
                      <CalendarDays className="h-4 w-4" /> {formatDate(e.date, { weekday: "short", day: "numeric", month: "long" })}
                    </span>
                  )}
                </div>
                {e.tasks.length ? (
                  <ul className="mt-3 space-y-1.5">
                    {e.tasks.map((t) => {
                      const task = byId.get(t.id)!;
                      return (
                        <li key={t.id} className="flex items-start gap-3 text-sm">
                          <span className="mt-0.5">
                            <TaskCheckbox task={task} />
                          </span>
                          <span className={t.done ? "text-ink-muted line-through" : t.overdue ? "text-danger" : ""}>
                            {t.title}
                            {t.overdue && <span className="ml-1 text-xs">(achterstallig)</span>}
                            {task.assignee && <span className="ml-2 text-xs text-ink-muted">· {task.assignee}</span>}
                          </span>
                        </li>
                      );
                    })}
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

/** Zet de openstaande taken in je eigen agenda (download een .ics-bestand). */
export function CalendarButton() {
  const { detail, toast } = useDashboard();
  const { plan, tasks, items } = detail;
  if (!plan.date) return null;
  const download = () => {
    const ics = planToIcs(plan, tasks, todayIso(), window.location.href.split("?")[0], items);
    if (!ics) return;
    try {
      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${plan.name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase() || "feest"}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Agendabestand gedownload. Open het: de belangrijkste momenten komen in je agenda, met een melding om 9 uur op de dag zelf.");
    } catch {
      toast("Downloaden lukte niet. Probeer het in een andere browser.", "fout");
    }
  };
  return (
    <button type="button" onClick={download} className="btn btn-secondary btn-sm" title="Zet de belangrijkste momenten in je agenda">
      <CalendarPlus className="h-3.5 w-3.5" /> In mijn agenda
    </button>
  );
}
