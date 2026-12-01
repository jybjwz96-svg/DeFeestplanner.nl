"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Copy,
  Eye,
  FileDown,
  LayoutDashboard,
  ListChecks,
  Loader2,
  MapPin,
  Package,
  PiggyBank,
  Printer,
  Settings,
  Share2,
  ShoppingBasket,
  Trash2,
  Users,
} from "lucide-react";
import type { Article, Category, PartyType, PlanDetail, PlanInput } from "@/lib/types";
import { daysBetween, formatDate, todayIso } from "@/lib/planner/tasks";
import { euro } from "@/lib/planner/quantity";
import { PartyVisual } from "@/components/Visuals";
import { BudgetBar, ChoiceGroup, Field } from "@/components/configurator/fields";
import { DashboardProvider, useDashboard } from "./context";
import { ItemsPanel } from "./ItemsPanel";
import { ChecklistPanel, TaskCheckbox, TimelinePanel } from "./TasksPanels";
import { BudgetPanel, budgetSummary } from "./BudgetPanel";
import { ShoppingPanel } from "./ShoppingPanel";

const TABS = [
  { id: "overzicht", label: "Overzicht", icon: LayoutDashboard },
  { id: "artikelen", label: "Artikelen", icon: Package },
  { id: "checklist", label: "Checklist", icon: ListChecks },
  { id: "budget", label: "Budget", icon: PiggyBank },
  { id: "tijdlijn", label: "Tijdlijn", icon: CalendarClock },
  { id: "boodschappen", label: "Boodschappen", icon: ShoppingBasket },
  { id: "delen", label: "Delen & instellingen", icon: Settings },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function Dashboard(props: { initial: PlanDetail; readOnly: boolean; articles: Article[]; categories: Category[]; party: PartyType | null; isNew?: boolean }) {
  return (
    <DashboardProvider initial={props.initial} readOnly={props.readOnly} articles={props.articles} categories={props.categories} party={props.party}>
      <DashboardInner isNew={props.isNew} />
    </DashboardProvider>
  );
}

function DashboardInner({ isNew }: { isNew?: boolean }) {
  const { detail, readOnly, party, toast } = useDashboard();
  const tabs = readOnly ? TABS.filter((t) => t.id !== "delen") : TABS;
  const [tab, setTab] = useState<TabId>("overzicht");

  useEffect(() => {
    const h = window.location.hash.replace("#", "") as TabId;
    if (tabs.some((t) => t.id === h)) setTab(h);
    if (isNew) toast("Je planning is bewaard. Je vindt hem terug onder Mijn planning.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = (t: TabId) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { plan } = detail;
  const theme = party?.theme ?? { from: "#F6E1D4", to: "#E3EADB", accent: "#C2643C" };

  return (
    <div className="container-page py-8">
      {readOnly && (
        <p className="no-print mb-5 flex items-center gap-2 rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage">
          <Eye className="h-4 w-4" /> Je bekijkt een gedeelde planning. Alleen de organisator kan wijzigingen maken.
        </p>
      )}
      <header className="card overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <PartyVisual theme={theme} icon={party?.icon ?? "Sparkles"} name={plan.name} className="h-16 w-16 shrink-0 rounded-2xl" size="sm" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{party?.name ?? "Eigen feest"}</p>
            <h1 className="truncate text-3xl font-semibold">{plan.name}</h1>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" /> {plan.date ? formatDate(plan.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Datum nog niet bekend"}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" /> {plan.guests} gasten
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" /> {{ binnen: "Binnen", buiten: "Buiten", beide: "Binnen en buiten" }[plan.location]}
              </span>
            </p>
          </div>
          <Countdown date={plan.date} />
        </div>
        <nav className="no-print flex gap-1 overflow-x-auto border-t border-sand-100 px-3 py-2" aria-label="Onderdelen van de planning">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => go(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${tab === t.id ? "bg-ink text-white" : "text-ink-soft hover:bg-sand-100"}`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <div key={tab} className="animate-fade-up mt-8">
        {tab === "overzicht" && <Overview go={go} />}
        {tab === "artikelen" && <ItemsPanel />}
        {tab === "checklist" && <ChecklistPanel />}
        {tab === "budget" && <BudgetPanel />}
        {tab === "tijdlijn" && <TimelinePanel />}
        {tab === "boodschappen" && <ShoppingPanel />}
        {tab === "delen" && !readOnly && <SettingsPanel />}
      </div>
    </div>
  );
}

function Countdown({ date }: { date: string | null }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayIso()), []);
  if (!date || !today) return null;
  const d = daysBetween(today, date);
  return (
    <div className="rounded-2xl bg-sand-100 px-5 py-3 text-center">
      <p className="font-display text-3xl font-semibold tabular-nums">{d > 0 ? d : d === 0 ? "🎉" : "✓"}</p>
      <p className="text-xs text-ink-muted">{d > 1 ? "dagen te gaan" : d === 1 ? "dag te gaan" : d === 0 ? "Vandaag is het feest!" : "Feest geweest"}</p>
    </div>
  );
}

function Overview({ go }: { go: (t: TabId) => void }) {
  const { detail, readOnly } = useDashboard();
  const { plan, items, tasks } = detail;
  const b = budgetSummary(items, plan.budget);
  const itemsDone = items.filter((i) => i.checked).length;
  const tasksDone = tasks.filter((t) => t.done).length;
  const nextTasks = tasks.filter((t) => !t.done).sort((a, c) => a.offsetDays - c.offsetDays).slice(0, 6);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <button type="button" onClick={() => go("budget")} className="card p-6 text-left transition hover:shadow-[var(--shadow-lift)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Budget</p>
        <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{euro(Math.round(b.expected))}</p>
        <p className="text-sm text-ink-soft">{plan.budget > 0 ? `van ${euro(plan.budget)} · ${b.remaining >= 0 ? `${euro(Math.round(b.remaining))} over` : `${euro(Math.round(-b.remaining))} te veel`}` : "geen budgetlimiet ingesteld"}</p>
        <div className="mt-4">
          <BudgetBar total={b.expected} budget={plan.budget} />
        </div>
      </button>
      <button type="button" onClick={() => go("artikelen")} className="card p-6 text-left transition hover:shadow-[var(--shadow-lift)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Artikelen geregeld</p>
        <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
          {itemsDone}/{items.length}
        </p>
        <Progress value={items.length ? itemsDone / items.length : 0} />
      </button>
      <button type="button" onClick={() => go("checklist")} className="card p-6 text-left transition hover:shadow-[var(--shadow-lift)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Taken afgerond</p>
        <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
          {tasksDone}/{tasks.length}
        </p>
        <Progress value={tasks.length ? tasksDone / tasks.length : 0} />
      </button>

      <section className="card p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Eerstvolgende taken</h2>
          <button type="button" onClick={() => go("tijdlijn")} className="btn btn-ghost btn-sm">
            Tijdlijn
          </button>
        </div>
        {nextTasks.length ? (
          <ul className="mt-3 space-y-2">
            {nextTasks.map((t) => (
              <li key={t.id} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5">
                  <TaskCheckbox task={t} readOnly={readOnly} />
                </span>
                <span>{t.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">Alle taken zijn afgerond. Geniet van je feest!</p>
        )}
      </section>

      <section className="card space-y-2 p-6">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Snel naar</h2>
        <button type="button" onClick={() => go("boodschappen")} className="btn btn-secondary w-full justify-start">
          <ShoppingBasket className="h-4 w-4" /> Boodschappenlijst
        </button>
        <a href={`${readOnly ? `/gedeeld/${plan.shareToken}` : `/planning/${plan.id}`}/print?deel=alles`} target="_blank" rel="noreferrer" className="btn btn-secondary w-full justify-start">
          <FileDown className="h-4 w-4" /> Exporteren naar PDF
        </a>
        {!readOnly && (
          <button type="button" onClick={() => go("delen")} className="btn btn-secondary w-full justify-start">
            <Share2 className="h-4 w-4" /> Delen met vrienden en familie
          </button>
        )}
      </section>

      {(plan.style || plan.wishes || plan.description) && (
        <section className="card p-6 lg:col-span-3">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Sfeer en wensen</h2>
          <dl className="mt-2 grid gap-3 text-sm sm:grid-cols-3">
            {plan.description && <Def k="Omschrijving" v={plan.description} />}
            {plan.style && <Def k="Stijl" v={plan.style} />}
            {plan.wishes && <Def k="Wensen" v={plan.wishes} />}
          </dl>
        </section>
      )}
    </div>
  );
}

const Def = ({ k, v }: { k: string; v: string }) => (
  <div>
    <dt className="text-xs uppercase tracking-wider text-ink-muted">{k}</dt>
    <dd className="mt-1 whitespace-pre-line text-ink-soft">{v}</dd>
  </div>
);

function Progress({ value }: { value: number }) {
  return (
    <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-sand-100">
      <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

function SettingsPanel() {
  const { detail, setDetail, call, toast } = useDashboard();
  const router = useRouter();
  const { plan } = detail;
  const [form, setForm] = useState({ name: plan.name, date: plan.date ?? "", guests: String(plan.guests), location: plan.location, style: plan.style, wishes: plan.wishes, description: plan.description });
  const [saving, setSaving] = useState(false);
  const [guestsChanged, setGuestsChanged] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => setShareUrl(`${window.location.origin}/gedeeld/${plan.shareToken}`), [plan.shareToken]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const guests = Number(form.guests);
    if (form.name.trim().length < 2) return toast("Geef je feest een naam.", "fout");
    if (!Number.isInteger(guests) || guests < 1) return toast("Vul een geldig aantal gasten in.", "fout");
    setSaving(true);
    const patch: Partial<PlanInput> = { name: form.name.trim(), date: form.date || null, guests, location: form.location, style: form.style, wishes: form.wishes, description: form.description };
    const r = await call(`/api/plans/${plan.id}`, "PATCH", patch);
    setSaving(false);
    if (!r) return;
    if (guests !== plan.guests) setGuestsChanged(true);
    setDetail((d) => ({ ...d, plan: { ...d.plan, ...patch } }));
    toast("Wijzigingen bewaard. Je tijdlijn is aangepast aan de datum.");
  };

  const recalc = async () => {
    const r = await call<{ changed: number }>(`/api/plans/${plan.id}/recalculate`, "POST");
    if (!r) return;
    setGuestsChanged(false);
    const fresh = await call<PlanDetail>(`/api/plans/${plan.id}`, "GET");
    if (fresh) setDetail(() => fresh);
    toast(`${r.changed} aantallen aangepast aan ${form.guests} gasten`);
  };

  const remove = async () => {
    const r = await call(`/api/plans/${plan.id}`, "DELETE");
    if (r) router.push("/mijn-planning");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast("Deellink gekopieerd");
    } catch {
      toast("Kopiëren lukt niet; selecteer de link en kopieer handmatig.", "fout");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <form onSubmit={save} className="card space-y-5 p-6">
        <h2 className="text-2xl font-semibold">Gegevens van je feest</h2>
        <Field label="Naam" htmlFor="s-naam">
          <input id="s-naam" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={120} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Datum" htmlFor="s-datum" hint="De tijdlijn schuift automatisch mee.">
            <input id="s-datum" type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Aantal gasten" htmlFor="s-gasten">
            <input id="s-gasten" type="number" min={1} className="input" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} />
          </Field>
        </div>
        <div>
          <p className="label">Locatie</p>
          <ChoiceGroup
            name="Locatie"
            value={form.location}
            onChange={(v) => setForm({ ...form, location: v })}
            options={[
              { value: "binnen", label: "Binnen" },
              { value: "buiten", label: "Buiten" },
              { value: "beide", label: "Beide" },
            ]}
          />
        </div>
        <Field label="Stijl of sfeer" htmlFor="s-stijl">
          <input id="s-stijl" className="input" value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })} maxLength={120} />
        </Field>
        <Field label="Omschrijving" htmlFor="s-omschr">
          <textarea id="s-omschr" rows={2} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={2000} />
        </Field>
        <Field label="Wensen" htmlFor="s-wensen">
          <textarea id="s-wensen" rows={3} className="input" value={form.wishes} onChange={(e) => setForm({ ...form, wishes: e.target.value })} maxLength={2000} />
        </Field>
        <button className="btn btn-primary" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Wijzigingen bewaren
        </button>
        {guestsChanged && (
          <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft/60 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <span>Het aantal gasten is gewijzigd. Wil je de aanbevolen aantallen opnieuw laten berekenen? Eigen artikelen blijven ongewijzigd.</span>
            <button type="button" className="btn btn-primary btn-sm shrink-0" onClick={recalc}>
              Herbereken aantallen
            </button>
          </div>
        )}
      </form>

      <div className="space-y-6">
        <section className="card space-y-3 p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold tracking-normal">
            <Share2 className="h-5 w-5 text-accent" /> Delen
          </h2>
          <p className="text-sm text-ink-soft">Iedereen met deze link kan je planning bekijken (niet wijzigen). Handig voor helpers, familie of je partner.</p>
          <div className="flex gap-2">
            <input readOnly className="input text-xs" value={shareUrl} aria-label="Deellink" onFocus={(e) => e.target.select()} />
            <button type="button" onClick={copy} className="btn btn-secondary shrink-0" aria-label="Kopieer deellink">
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <a href={`https://wa.me/?text=${encodeURIComponent(`Bekijk de planning van ${plan.name}: ${shareUrl}`)}`} target="_blank" rel="noreferrer" className="btn btn-secondary w-full">
            Delen via WhatsApp
          </a>
        </section>
        <section className="card space-y-2 p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold tracking-normal">
            <Printer className="h-5 w-5 text-accent" /> Printen en exporteren
          </h2>
          <a href={`/planning/${plan.id}/print?deel=alles`} target="_blank" rel="noreferrer" className="btn btn-secondary w-full justify-start">
            <FileDown className="h-4 w-4" /> Volledige planning (PDF)
          </a>
          <a href={`/planning/${plan.id}/print?deel=checklist`} target="_blank" rel="noreferrer" className="btn btn-secondary w-full justify-start">
            <ClipboardList className="h-4 w-4" /> Printbare checklist
          </a>
          <a href={`/planning/${plan.id}/print?deel=boodschappen`} target="_blank" rel="noreferrer" className="btn btn-secondary w-full justify-start">
            <ShoppingBasket className="h-4 w-4" /> Boodschappenlijst
          </a>
          <a href={`/api/plans/${plan.id}/csv`} className="btn btn-secondary w-full justify-start">
            <FileDown className="h-4 w-4" /> Artikelen als CSV (Excel)
          </a>
        </section>
        <section className="card space-y-3 border-danger/20 p-6">
          <h2 className="font-sans text-lg font-semibold tracking-normal text-danger">Planning verwijderen</h2>
          {confirmDelete ? (
            <div className="space-y-3 text-sm">
              <p>Weet je het zeker? Alle artikelen, taken en uitgaven van deze planning worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.</p>
              <div className="flex gap-2">
                <button type="button" onClick={remove} className="btn bg-danger text-white hover:bg-danger/90">
                  <Trash2 className="h-4 w-4" /> Definitief verwijderen
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="btn btn-ghost">
                  Annuleren
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn btn-secondary text-danger">
              <Trash2 className="h-4 w-4" /> Verwijderen…
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
