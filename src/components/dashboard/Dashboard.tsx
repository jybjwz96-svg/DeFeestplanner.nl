"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/SmartLink";
import { WISHLIST_PARTIES, type PlanLists } from "@/lib/wishlist";
import { BudgetCounter } from "@/components/budget/BudgetCounter";
import {
  Gift,
  CalendarClock,
  Clock,
  CalendarDays,
  Copy,
  Download,
  Eye,
  FileDown,
  HandHelping,
  LayoutDashboard,
  ListChecks,
  Loader2,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  Ruler,
  Settings,
  Share2,
  ShoppingBasket,
  Trash2,
  Users,
  Mail,
  Calculator,
} from "lucide-react";
import type { AccessLevel, Article, Category, PartyType, PlanDetail, PlanInput, ProductLink } from "@/lib/types";
import { dueLabel, formatDate, todayIso } from "@/lib/planner/tasks";
import { styleById } from "@/data/styles";
import { PartyVisual } from "@/components/Visuals";
import { Countdown } from "@/components/Countdown";
import { planStats } from "@/lib/planner/insights";
import { Draaiboek } from "@/components/draaiboek/Draaiboek";
import { InstallApp } from "@/components/InstallApp";
import { ChoiceGroup, Field } from "@/components/configurator/fields";
import { StyleInspiration, StylePicker } from "@/components/StylePicker";
import { ProgressSummary } from "@/components/checklist/ChecklistBoard";
import { DashboardProvider, useDashboard } from "./context";
import { ItemsPanel } from "./ItemsPanel";
import { CalendarButton, ChecklistPanel, TaskCheckbox, TimelinePanel } from "./TasksPanels";
import { smartReminders } from "@/lib/reminders";
import { PlanYourOwn } from "@/components/PlanYourOwn";
import { ShoppingPanel } from "./ShoppingPanel";

const TABS = [
  { id: "overzicht", label: "Overzicht", icon: LayoutDashboard },
  { id: "artikelen", label: "Artikelen", icon: Package },
  { id: "taken", label: "Taken", icon: ListChecks },
  { id: "tijdlijn", label: "Tijdlijn", icon: CalendarClock },
  { id: "draaiboek", label: "Draaiboek", icon: Clock },
  { id: "boodschappen", label: "Boodschappen", icon: ShoppingBasket },
  { id: "delen", label: "Delen & PDF", icon: Share2 },
  { id: "instellingen", label: "Instellingen", icon: Settings },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function Dashboard(props: {
  initial: PlanDetail;
  access: AccessLevel;
  linkToken?: string | null;
  articles: Article[];
  categories: Category[];
  links: Record<string, ProductLink[]>;
  party: PartyType | null;
  isNew?: boolean;
  /** Wenslijst, meeneemlijst en aanmeldingen bij dit feest (alleen voor de organisator). */
  lists?: PlanLists;
}) {
  return (
    <DashboardProvider initial={props.initial} access={props.access} linkToken={props.linkToken} articles={props.articles} categories={props.categories} links={props.links} party={props.party}>
      <DashboardInner isNew={props.isNew} lists={props.lists} />
    </DashboardProvider>
  );
}

function DashboardInner({ isNew, lists }: { isNew?: boolean; lists?: PlanLists }) {
  const { detail, access, party, toast, linkToken } = useDashboard();
  const tabs = access === "eigenaar" ? TABS : TABS.filter((t) => t.id !== "instellingen" && t.id !== "draaiboek");
  const [tab, setTab] = useState<TabId>("overzicht");
  const welcomed = useRef(false);
  const exportBase = access === "eigenaar" ? `/planning/${detail.plan.id}` : access === "helper" ? `/samen/${linkToken}` : `/gedeeld/${linkToken}`;

  useEffect(() => {
    const h = window.location.hash.replace("#", "") as TabId;
    if (tabs.some((t) => t.id === h)) setTab(h);
    if (isNew && !welcomed.current) {
      welcomed.current = true;
      toast("Je planning is bewaard. Je vindt hem terug onder Mijn planning.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = (t: TabId) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const { plan } = detail;
  const style = styleById(plan.style);
  const theme = style ? { from: style.palette[1], to: style.palette[0], accent: style.palette[2] } : (party?.theme ?? { from: "#F6E1D4", to: "#E3EADB", accent: "#C2643C" });

  return (
    <div className="container-page py-8">
      {access !== "eigenaar" && (
        <p className={`no-print mb-5 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${access === "helper" ? "bg-accent-soft text-accent-dark" : "bg-sage-soft text-sage"}`}>
          {access === "helper" ? <HandHelping className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {access === "helper"
            ? "Je helpt mee aan deze planning: vink af wat je geregeld hebt en zet taken op je naam."
            : "Je bekijkt een gedeelde planning. Alleen de organisator en helpers kunnen wijzigen."}
        </p>
      )}
      <header className="card overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <PartyVisual theme={theme} icon={party?.icon ?? "Sparkles"} imageUrl={party?.imageUrl} name={plan.name} className="h-20 w-full shrink-0 rounded-2xl sm:w-28" size="sm" sizes="(min-width: 640px) 112px, 100vw" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow" style={style ? { color: style.palette[2] } : undefined}>
              {party?.name ?? "Eigen feest"}
              {style && ` · stijl ${style.name}`}
            </p>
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
              {plan.areaM2 && (
                <span className="flex items-center gap-1.5">
                  <Ruler className="h-4 w-4" /> {plan.areaM2} m²
                </span>
              )}
            </p>
          </div>
          <Countdown date={plan.date} />
        </div>
        <TotalProgress />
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
        {tab === "overzicht" && <Overview go={go} lists={lists} />}
        {tab === "artikelen" && <ItemsPanel />}
        {tab === "taken" && <ChecklistPanel exportBase={exportBase} />}
        {tab === "tijdlijn" && <TimelinePanel />}
        {tab === "draaiboek" && access === "eigenaar" && <Draaiboek storageKey={`planning:${plan.id}`} partySlug={plan.partyType} title={plan.name} />}
        {tab === "boodschappen" && <ShoppingPanel exportBase={exportBase} />}
        {tab === "delen" && <SharePanel exportBase={exportBase} />}
        {tab === "instellingen" && access === "eigenaar" && <SettingsPanel />}
      </div>
      {access !== "eigenaar" && <PlanYourOwn source={access === "helper" ? "samen" : "gedeeld"} made="Deze planning is gemaakt met De Feestplanners." />}
    </div>
  );
}

/** Eén voortgangsbalk voor alles (spullen + taken), op elk tabblad zichtbaar. */
function TotalProgress() {
  const { detail } = useDashboard();
  const items = planStats(detail.items);
  const tasksDone = detail.tasks.filter((t) => t.done).length;
  const total = items.needed + detail.tasks.length;
  const done = items.settled + tasksDone;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const msg = pct >= 100 ? "Alles geregeld. Tijd om te feesten! 🎉" : pct >= 75 ? "Bijna klaar, nog even doorzetten!" : pct >= 40 ? "Je bent goed op weg." : pct > 0 ? "Mooi begin gemaakt." : "Vink af wat je al geregeld hebt.";
  return (
    <div className="border-t border-sand-100 px-5 py-3 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm">
        <p>
          <strong className="font-display text-xl tabular-nums">{pct}%</strong> <span className="text-ink-soft">{msg}</span>
        </p>
        <p className="shrink-0 text-xs text-ink-muted tabular-nums">
          {items.settled}/{items.needed} spullen · {tasksDone}/{detail.tasks.length} taken
        </p>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Totale voortgang van je feest">
        <div className="h-full rounded-full bg-gradient-to-r from-sage to-[#93a67f] transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Overview({ go, lists }: { go: (t: TabId) => void; lists?: PlanLists }) {
  const { detail, access, linkToken } = useDashboard();
  const [origin, setOrigin] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
    setToday(todayIso());
  }, []);
  const { plan, items, tasks } = detail;
  const tasksDone = tasks.filter((t) => t.done).length;
  const openTasks = tasks.filter((t) => !t.done).sort((a, c) => a.offsetDays - c.offsetDays);
  const nextTasks = openTasks.slice(0, 3);
  const helpers = [...new Set(tasks.map((t) => t.assignee).filter(Boolean))];
  const reminders = today ? smartReminders(plan, items, today, { hasInvite: lists ? !!lists.rsvp : undefined }) : [];
  const inviteHref = `/uitnodiging?${new URLSearchParams({ plan: plan.id, ...(plan.partyType ? { feest: plan.partyType } : {}), ...(plan.date ? { datum: plan.date } : {}) })}`;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <section className="card p-5 sm:p-6 lg:col-span-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Nu belangrijk</h2>
          <button type="button" onClick={() => go("taken")} className="btn btn-ghost btn-sm">
            Alle taken ({openTasks.length})
          </button>
        </div>
        {reminders.length > 0 && access !== "kijker" && (
          <ul className="mt-3 space-y-2" aria-label="Herinneringen">
            {reminders.map((r) => (
              <li key={r.id}>
                {r.action === "uitnodiging" ? (
                  <Link href={inviteHref} className={`flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-medium ${r.urgent ? "bg-accent-soft text-accent-dark" : "bg-sand-50 text-ink"}`}>
                    <span aria-hidden>⏰</span> <span className="flex-1">{r.text}</span> <span className="shrink-0 underline">Maken</span>
                  </Link>
                ) : (
                  <button type="button" onClick={() => go("boodschappen")} className={`flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium ${r.urgent ? "bg-accent-soft text-accent-dark" : "bg-sand-50 text-ink"}`}>
                    <span aria-hidden>⏰</span> <span className="flex-1">{r.text}</span> <span className="shrink-0 underline">Bekijk</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {nextTasks.length ? (
          <ul className="mt-3 space-y-2.5">
            {nextTasks.map((t) => {
              const due = today ? dueLabel(plan.date, t.offsetDays, today) : null;
              return (
                <li key={t.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5">
                    <TaskCheckbox task={t} />
                  </span>
                  <span className="min-w-0 flex-1">
                    {t.title}
                    {t.assignee && <span className="ml-2 text-xs text-ink-muted">· {t.assignee}</span>}
                  </span>
                  {due && <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${due.urgent ? "bg-accent-soft text-accent-dark" : "bg-sand-100 text-ink-soft"}`}>{due.text}</span>}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">Alle taken zijn afgerond. Geniet van je feest!</p>
        )}
        {access !== "kijker" && plan.date && (
          <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-sand-100 pt-3 text-xs text-ink-muted">
            <CalendarButton />
            <span>Je telefoon herinnert je op tijd, zonder e-mail.</span>
          </div>
        )}
      </section>
      {access === "eigenaar" && plan.editToken && origin && (
        <section className="no-print flex flex-col gap-3 rounded-[var(--radius-card)] bg-[#e7f6ec] p-5 sm:flex-row sm:items-center sm:justify-between lg:col-span-3">
          <div>
            <h2 className="font-sans text-lg font-semibold tracking-normal">Samen organiseren?</h2>
            <p className="text-sm text-ink-soft">Stuur je medeorganisator een linkje. Diegene kan dan meteen meekijken en afvinken, zonder account.</p>
          </div>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareMessage("helper", plan.name, `${origin}/samen/${plan.editToken}`))}`}
            target="_blank"
            rel="noreferrer"
            className="btn shrink-0 bg-[#128C7E] text-white hover:bg-[#0e6f64]"
          >
            <Share2 className="h-4 w-4" /> Deel via WhatsApp
          </a>
        </section>
      )}
      {access === "eigenaar" && (
        <section className="no-print card p-5 sm:p-6 lg:col-span-3">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Gasten en lijsten</h2>
          <ul className="mt-3 divide-y divide-sand-200">
            <ListRow
              icon={<Mail className="h-5 w-5" />}
              title="Uitnodiging en aanmelden"
              status={lists?.rsvp ? `${lists.rsvp.persons} ${lists.rsvp.persons === 1 ? "persoon komt" : "personen komen"}${lists.rsvp.no ? ` · ${lists.rsvp.no} kan niet` : ""}` : "Nog geen uitnodiging met aanmelden"}
              href={lists?.rsvp ? `/wenslijst/${lists.rsvp.id}` : `/uitnodiging?${new URLSearchParams({ plan: plan.id, ...(plan.partyType ? { feest: plan.partyType } : {}), ...(plan.date ? { datum: plan.date } : {}) })}`}
              action={lists?.rsvp ? "Wie komen er?" : "Maak uitnodiging"}
              primary={!lists?.rsvp}
            />
            <ListRow
              icon={<Gift className="h-5 w-5" />}
              title="Wenslijst"
              status={lists?.wish ? `${lists.wish.count} ${lists.wish.count === 1 ? "wens" : "wensen"} · ${lists.wish.claimed} afgestreept` : "Nog geen wenslijst"}
              href={lists?.wish ? `/wenslijst/${lists.wish.id}` : `/wenslijst?plan=${plan.id}`}
              action={lists?.wish ? "Bekijk" : "Maak"}
            />
            <ListRow
              icon={<Users className="h-5 w-5" />}
              title="Wie neemt wat mee?"
              status={lists?.bring ? `${lists.bring.claimed} van ${lists.bring.count} geregeld` : "Nog geen meeneemlijst"}
              href={lists?.bring ? `/wenslijst/${lists.bring.id}` : `/wie-neemt-wat-mee?plan=${plan.id}`}
              action={lists?.bring ? "Bekijk" : "Maak"}
            />
          </ul>
        </section>
      )}
      <section className="card p-6 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Voortgang artikelen</h2>
          <button type="button" onClick={() => go("artikelen")} className="btn btn-ghost btn-sm">
            Naar artikelen
          </button>
        </div>
        <div className="mt-4">
          <ProgressSummary items={items} />
        </div>
      </section>
      <button type="button" onClick={() => go("taken")} className="card p-6 text-left transition hover:shadow-[var(--shadow-lift)]">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Taken afgerond</p>
        <p className="mt-2 font-display text-4xl font-semibold tabular-nums">
          {tasksDone}/{tasks.length}
        </p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-sand-100">
          <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${tasks.length ? Math.round((tasksDone / tasks.length) * 100) : 0}%` }} />
        </div>
        {helpers.length > 0 && <p className="mt-4 text-sm text-ink-soft">Helpers: {helpers.join(", ")}</p>}
      </button>


      {plan.style && styleById(plan.style) && (
        <section className="lg:col-span-3">
          <StyleInspiration styleId={plan.style} />
        </section>
      )}
      {(access === "eigenaar" || access === "helper") && (
        <div className="no-print lg:col-span-2">
          <BudgetCounter
            storageKey={`planning:${plan.id}`}
            suggestions={items.map((i) => i.name)}
            remote={{ url: `/api/plans/${plan.id}/budget`, headers: access === "helper" && linkToken ? { "x-helper-token": linkToken } : undefined }}
          />
        </div>
      )}
      <section className="card space-y-2 p-6">
        <h2 className="font-sans text-lg font-semibold tracking-normal">Snel naar</h2>
        <button type="button" onClick={() => go("boodschappen")} className="btn btn-secondary w-full justify-start">
          <ShoppingBasket className="h-4 w-4" /> Boodschappenlijst
        </button>
        <Link href={`/hoeveel-heb-ik-nodig?gasten=${plan.guests}`} className="btn btn-secondary w-full justify-start">
          <Calculator className="h-4 w-4" /> Hoeveel eten en drinken?
        </Link>
        <InstallApp className="pt-1" />
        <button type="button" onClick={() => go("delen")} className="btn btn-secondary w-full justify-start">
          <FileDown className="h-4 w-4" /> PDF downloaden of printen
        </button>
        <button type="button" onClick={() => go("delen")} className="btn btn-secondary w-full justify-start">
          <Share2 className="h-4 w-4" /> Delen met helpers
        </button>
      </section>
    </div>
  );
}

function ListRow({ icon, title, status, href, action, primary = false }: { icon: React.ReactNode; title: string; status: string; href: string; action: string; primary?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-dark">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-ink-soft">{status}</span>
      </span>
      <Link href={href} className={`btn btn-sm shrink-0 ${primary ? "btn-primary" : "btn-secondary"}`}>
        {action}
      </Link>
    </li>
  );
}

/** WhatsApp-bericht voor een medeorganisator (helperlink) of meekijker. */
export function shareMessage(kind: "helper" | "kijken", planName: string, url: string): string {
  return kind === "helper"
    ? `Hoi! Help je mee met "${planName}"? Via deze link zie je de hele planning en kun je afvinken wat je regelt: ${url}`
    : `Hoi! Hier kun je meekijken met de planning van "${planName}": ${url}`;
}

function CopyField({ label, value, hint, message }: { label: string; value: string; hint: string; message?: string }) {
  const { toast } = useDashboard();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label} gekopieerd`);
    } catch {
      toast("Kopiëren lukt niet; selecteer de link en kopieer handmatig.", "fout");
    }
  };
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex gap-2">
        <input readOnly className="input text-xs" value={value} aria-label={label} onFocus={(e) => e.target.select()} />
        <button type="button" onClick={copy} className="btn btn-secondary shrink-0" aria-label={`Kopieer ${label.toLowerCase()}`}>
          <Copy className="h-4 w-4" />
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(message ?? value)}`} target="_blank" rel="noreferrer" className="btn btn-secondary shrink-0 px-3 text-xs">
          WhatsApp
        </a>
      </div>
      <p className="mt-1 text-xs text-ink-muted">{hint}</p>
    </div>
  );
}

function SharePanel({ exportBase }: { exportBase: string }) {
  const { detail, setDetail, access, call, toast, catName, linkToken } = useDashboard();
  const { plan } = detail;
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => setOrigin(window.location.origin), []);
  const csv = (type: string) => `/api/plans/${plan.id}/csv?type=${type}${linkToken ? `&token=${encodeURIComponent(linkToken)}` : ""}`;

  const pdf = async (part: "alles" | "artikelen" | "taken") => {
    setBusy(part);
    try {
      const { downloadPlanPdf } = await import("@/lib/export/pdf");
      await downloadPlanPdf(detail, catName, part);
    } catch {
      toast("Het maken van de PDF is niet gelukt. Gebruik anders Printen → Opslaan als PDF.", "fout");
    } finally {
      setBusy(null);
    }
  };

  const newHelperLink = async () => {
    if (!window.confirm("Een nieuwe helperlink maken? De oude link werkt daarna niet meer.")) return;
    const r = await call<{ editToken: string }>(`/api/plans/${plan.id}/helperlink`, "POST");
    if (r) {
      setDetail((d) => ({ ...d, plan: { ...d.plan, editToken: r.editToken } }));
      toast("Nieuwe helperlink gemaakt");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card space-y-5 p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <Share2 className="h-5 w-5 text-accent" /> Delen
        </h2>
        {access === "eigenaar" ? (
          <>
            {plan.editToken && (
              <CopyField
                label="Helperlink"
                value={`${origin}/samen/${plan.editToken}`}
                message={shareMessage("helper", plan.name, `${origin}/samen/${plan.editToken}`)}
                hint="Voor vrienden en familie die meehelpen: zij kunnen artikelen afvinken, de status aanpassen en taken op hun naam zetten. De voortgang is voor iedereen direct zichtbaar."
              />
            )}
            <CopyField label="Meekijklink" value={`${origin}/gedeeld/${plan.shareToken}`} message={shareMessage("kijken", plan.name, `${origin}/gedeeld/${plan.shareToken}`)} hint="Alleen bekijken, niets wijzigen. Handig voor gasten of je partner." />
            <button type="button" className="btn btn-ghost btn-sm" onClick={newHelperLink}>
              <RefreshCw className="h-3.5 w-3.5" /> Nieuwe helperlink maken
            </button>
            <div className="rounded-2xl bg-sand-50 p-4">
              <p className="flex items-center gap-2 font-medium">
                <Gift className="h-4 w-4 text-accent" /> Wenslijst
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                {WISHLIST_PARTIES.includes(plan.partyType ?? "")
                  ? "Handig bij dit feest: zet de cadeauwensen op een lijst. Gasten strepen af wat ze kopen, zodat er geen dubbele cadeaus komen."
                  : "Wil je cadeauwensen delen? Gasten strepen af wat ze kopen, zodat er geen dubbele cadeaus komen."}
              </p>
              <Link href={`/wenslijst?plan=${plan.id}`} className="btn btn-secondary btn-sm mt-3">
                Wenslijst maken of bekijken
              </Link>
            </div>
            <div className="rounded-2xl bg-sand-50 p-4">
              <p className="flex items-center gap-2 font-medium">
                <Users className="h-4 w-4 text-accent" /> Wie neemt wat mee?
              </p>
              <p className="mt-1 text-sm text-ink-soft">Laat gasten zelf kiezen wat ze meebrengen, zoals een salade of het toetje. Zo komt er niets dubbel.</p>
              <Link href={`/wie-neemt-wat-mee?plan=${plan.id}`} className="btn btn-secondary btn-sm mt-3">
                Meeneemlijst maken of bekijken
              </Link>
            </div>
          </>
        ) : (
          <p className="text-sm text-ink-soft">Alleen de organisator kan deellinks beheren.</p>
        )}
      </section>

      <section className="card space-y-3 p-6">
        <h2 className="flex items-center gap-2 text-2xl font-semibold">
          <FileDown className="h-5 w-5 text-accent" /> PDF, printen en export
        </h2>
        <p className="text-sm text-ink-soft">Bevat alleen artikelen die nodig zijn en de taken van je planning.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => pdf("alles")} className="btn btn-primary justify-start" disabled={!!busy}>
            {busy === "alles" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Complete planning (PDF)
          </button>
          <button type="button" onClick={() => pdf("artikelen")} className="btn btn-secondary justify-start" disabled={!!busy}>
            {busy === "artikelen" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Artikelenlijst (PDF)
          </button>
          <button type="button" onClick={() => pdf("taken")} className="btn btn-secondary justify-start" disabled={!!busy}>
            {busy === "taken" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Takenlijst (PDF)
          </button>
          <a href={`${exportBase}/print?deel=checklist`} target="_blank" rel="noreferrer" className="btn btn-secondary justify-start">
            <Printer className="h-4 w-4" /> Checklist printen
          </a>
          <a href={`${exportBase}/print?deel=boodschappen`} target="_blank" rel="noreferrer" className="btn btn-secondary justify-start">
            <Printer className="h-4 w-4" /> Boodschappenlijst printen
          </a>
          <a href={`${exportBase}/print?deel=alles`} target="_blank" rel="noreferrer" className="btn btn-secondary justify-start">
            <Printer className="h-4 w-4" /> Alles printen
          </a>
          <a href={csv("taken")} className="btn btn-secondary justify-start">
            <Download className="h-4 w-4" /> Takenlijst exporteren (CSV)
          </a>
          <a href={csv("artikelen")} className="btn btn-secondary justify-start">
            <Download className="h-4 w-4" /> Artikelen exporteren (CSV)
          </a>
        </div>
      </section>
    </div>
  );
}

function SettingsPanel() {
  const { detail, setDetail, call, toast } = useDashboard();
  const router = useRouter();
  const { plan } = detail;
  const [form, setForm] = useState({
    name: plan.name,
    date: plan.date ?? "",
    guests: String(plan.guests),
    location: plan.location,
    areaM2: plan.areaM2 ? String(plan.areaM2) : "",
    style: plan.style,
    wishes: plan.wishes,
    description: plan.description,
  });
  const [saving, setSaving] = useState(false);
  const [needsRecalc, setNeedsRecalc] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const guests = Number(form.guests);
    const area = form.areaM2 ? Number(form.areaM2) : null;
    if (form.name.trim().length < 2) return toast("Geef je feest een naam.", "fout");
    if (!Number.isInteger(guests) || guests < 1) return toast("Vul een geldig aantal gasten in.", "fout");
    if (area !== null && !(area > 0)) return toast("Vul een geldige ruimte in m² in.", "fout");
    setSaving(true);
    const patch: Partial<PlanInput> = { name: form.name.trim(), date: form.date || null, guests, location: form.location, areaM2: area, style: form.style, wishes: form.wishes, description: form.description };
    const r = await call(`/api/plans/${plan.id}`, "PATCH", patch);
    setSaving(false);
    if (!r) return;
    if (guests !== plan.guests || area !== plan.areaM2) setNeedsRecalc(true);
    setDetail((d) => ({ ...d, plan: { ...d.plan, ...patch } }));
    toast("Wijzigingen bewaard. De tijdlijn is aangepast aan de datum.");
  };

  const recalc = async () => {
    const r = await call<{ changed: number }>(`/api/plans/${plan.id}/recalculate`, "POST");
    if (!r) return;
    setNeedsRecalc(false);
    const fresh = await call<PlanDetail>(`/api/plans/${plan.id}`, "GET");
    if (fresh) setDetail(() => fresh);
    toast(`${r.changed} aantallen opnieuw berekend`);
  };

  const remove = async () => {
    if (await call(`/api/plans/${plan.id}`, "DELETE")) router.push("/mijn-planning");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={save} className="card space-y-5 p-6">
        <h2 className="text-2xl font-semibold">Gegevens van je feest</h2>
        <Field label="Naam" htmlFor="s-naam">
          <input id="s-naam" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={120} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Datum" htmlFor="s-datum" hint="De tijdlijn schuift mee.">
            <input id="s-datum" type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Aantal gasten" htmlFor="s-gasten">
            <input id="s-gasten" type="number" min={1} className="input" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} />
          </Field>
          <Field label="Ruimte (m²)" htmlFor="s-ruimte" hint="Optioneel, voor tenten.">
            <input id="s-ruimte" type="number" min={1} className="input" value={form.areaM2} onChange={(e) => setForm({ ...form, areaM2: e.target.value })} />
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
        <div>
          <p className="label">Feeststijl</p>
          <StylePicker value={form.style} onChange={(id) => setForm({ ...form, style: id })} />
        </div>
        <Field label="Omschrijving" htmlFor="s-omschr">
          <textarea id="s-omschr" rows={2} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={2000} />
        </Field>
        <Field label="Wensen" htmlFor="s-wensen">
          <textarea id="s-wensen" rows={3} className="input" value={form.wishes} onChange={(e) => setForm({ ...form, wishes: e.target.value })} maxLength={2000} />
        </Field>
        <button className="btn btn-primary" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Wijzigingen bewaren
        </button>
        {needsRecalc && (
          <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft/60 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <span>Gasten of ruimte zijn gewijzigd. Aantallen opnieuw berekenen? Zelf aangepaste aantallen blijven staan.</span>
            <button type="button" className="btn btn-primary btn-sm shrink-0" onClick={recalc}>
              Herbereken aantallen
            </button>
          </div>
        )}
      </form>

      <section className="card h-fit space-y-3 border-danger/20 p-6">
        <h2 className="font-sans text-lg font-semibold tracking-normal text-danger">Planning verwijderen</h2>
        {confirmDelete ? (
          <div className="space-y-3 text-sm">
            <p>Weet je het zeker? Alle artikelen, taken en deellinks van deze planning worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.</p>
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
  );
}
