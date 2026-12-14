"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FolderPlus,
  Lightbulb,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  Star,
  Sun,
  Trash2,
  Undo2,
  ClipboardList,
  House,
  ShoppingCart,
  PackageCheck,
  KeyRound,
  Ban,
  type LucideIcon,
} from "lucide-react";
import type { Article, Category, ItemStatus, PartyType, PlanInput, PlanLine, ProductLink, Suggestion, Unit } from "@/lib/types";
import { ITEM_STATUSES, UNIT_LABELS, unitLabel } from "@/lib/types";
import { computeQty } from "@/lib/planner/quantity";
import { defaultStatus, effectiveGuests, explainFor, ruleFor } from "@/lib/planner/generate";
import { findDuplicates, planStats } from "@/lib/planner/insights";
import { shopWordFor } from "@/lib/partyShopWord";
import { styleById } from "@/data/styles";
import { activeGroups, displayCategory, groupLines, type ArticleGroup } from "@/data/articleGroups";
import { Icon } from "@/components/Icon";
import { ProductLinks, SERVICE_ARTICLES, linkModeFor, noWebshop } from "@/components/ProductLinks";
import { BolThumb, BolTopPicks, bolTopEnabled } from "@/components/BolTopPicks";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";

export interface BoardItem extends PlanLine {
  key: string;
}

export interface BoardPerms {
  /** Aantallen wijzigen, artikelen toevoegen en verwijderen. */
  edit: boolean;
  /** Afvinken en status kiezen. */
  status: boolean;
}

type Filter = "alles" | "open" | "kopen" | "besteld" | "huren" | "in_bezit" | "klaar" | "niet_nodig";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "alles", label: "Nodig" },
  { id: "open", label: "Nog regelen" },
  { id: "kopen", label: "Nog bestellen" },
  { id: "besteld", label: "Besteld" },
  { id: "huren", label: "Huren" },
  { id: "in_bezit", label: "Heb ik al" },
  { id: "klaar", label: "Geregeld" },
  { id: "niet_nodig", label: "Niet nodig" },
];

const settled = (i: PlanLine) => i.done || i.status === "in_bezit";

function matches(i: BoardItem, f: Filter): boolean {
  switch (f) {
    case "alles":
      return i.status !== "niet_nodig";
    case "open":
      return i.status !== "niet_nodig" && !settled(i);
    case "kopen":
      return i.status === "kopen" && !i.done;
    case "besteld":
      return i.status === "besteld" && !i.done;
    case "huren":
      return i.status === "huren" && !i.done;
    case "in_bezit":
      return i.status === "in_bezit";
    case "klaar":
      return i.status !== "niet_nodig" && settled(i);
    case "niet_nodig":
      return i.status === "niet_nodig";
  }
}

export interface ChecklistBoardProps {
  items: BoardItem[];
  articles: Article[];
  categories: Category[];
  customCategories?: string[];
  links: Record<string, ProductLink[]>;
  input: Pick<PlanInput, "guests" | "partyType" | "areaM2" | "style" | "acquire">;
  partyType: PartyType | null;
  perms: BoardPerms;
  suggestions?: Suggestion[];
  onPatch: (key: string, patch: Partial<PlanLine>) => void;
  onRemove?: (key: string) => void;
  onAddArticle?: (slug: string) => void;
  /** Geeft een foutmelding terug als toevoegen niet lukt (bijv. dubbel). */
  onAddCustom?: (line: PlanLine) => string | void | Promise<string | void>;
  onAddCategory?: (name: string) => void;
}

export function ChecklistBoard(props: ChecklistBoardProps) {
  const { items, categories, customCategories = [], perms, suggestions = [] } = props;
  const [filter, setFilter] = useState<Filter>("alles");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const bySlug = useMemo(() => new Map(props.articles.map((a) => [a.slug, a])), [props.articles]);
  const style = styleById(props.input.style);
  const stats = planStats(items);
  const dupes = findDuplicates(items.filter((i) => i.status !== "niet_nodig"));

  const counts = Object.fromEntries(FILTERS.map((f) => [f.id, items.filter((i) => matches(i, f.id)).length])) as Record<Filter, number>;
  const active = activeGroups(items);
  const catOf = (i: BoardItem) => displayCategory(i, active);
  const catOrder = [...categories.map((c) => c.slug), ...customCategories, ...items.map(catOf)].filter((v, i, a) => a.indexOf(v) === i);
  const catInfo = (slug: string) => categories.find((c) => c.slug === slug) ?? { slug, name: slug, icon: "Tag" };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="no-print -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter artikelen">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition ${
              filter === f.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"
            }`}
          >
            {f.label}
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${filter === f.id ? "bg-white/20" : "bg-sand-100"}`}>{counts[f.id]}</span>
          </button>
        ))}
      </div>

      {(suggestions.length > 0 || dupes.length > 0) && (
        <div className="space-y-2">
          {dupes.map((g) => (
            <p key={g[0].key} className="flex items-start gap-2 rounded-2xl border border-gold/40 bg-[#fbf3e2] px-4 py-3 text-sm">
              <Copy className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> Mogelijk dubbel: {g.map((x) => x.name).join(" en ")}. Haal er één weg of pas het aantal aan.
            </p>
          ))}
          {suggestions.slice(0, 5).map((s, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-2xl bg-accent-soft/50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-start gap-2">
                {s.kind === "weer" ? <Sun className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> : s.kind === "ruimte" ? <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> : <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />}
                {s.message}
              </span>
              {s.articleSlug && perms.edit && props.onAddArticle && (s.kind === "ontbreekt" || s.kind === "tip") && (
                <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => props.onAddArticle!(s.articleSlug!)}>
                  <Plus className="h-3.5 w-3.5" /> Toevoegen
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {props.onAddArticle && (perms.edit || perms.status) && <DecorPicker {...props} />}

      {/* Op een breed computerscherm staan de categorieën in twee kolommen: minder scrollen. */}
      <div className="space-y-5 2xl:block 2xl:columns-2 2xl:gap-5 2xl:space-y-0">
      {catOrder.map((cat) => {
        const all = items.filter((i) => catOf(i) === cat);
        const list = all.filter((i) => matches(i, filter));
        if (!list.length && !(filter === "alles" && customCategories.includes(cat) && !all.length)) return null;
        const info = catInfo(cat);
        const needed = all.filter((i) => i.status !== "niet_nodig");
        const open = !collapsed[cat];
        return (
          <section key={cat} className="card overflow-hidden 2xl:mb-5 2xl:break-inside-avoid">
            <button
              type="button"
              onClick={() => setCollapsed((c) => ({ ...c, [cat]: !c[cat] }))}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-3 border-b border-sand-100 bg-sand-50 px-5 py-3 text-left"
            >
              <span className="flex items-center gap-2.5 font-semibold">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-accent shadow-sm">
                  <Icon name={info.icon} className="h-4 w-4" />
                </span>
                {info.name}
              </span>
              <span className="flex shrink-0 items-center gap-2.5 text-xs text-ink-muted">
                {/* Mini-voortgang per categorie */}
                <span className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-sand-200 min-[380px]:block" aria-hidden>
                  <span className="block h-full rounded-full bg-sage transition-all duration-500" style={{ width: `${needed.length ? (needed.filter(settled).length / needed.length) * 100 : 0}%` }} />
                </span>
                <span className="tabular-nums">
                  {needed.filter(settled).length}/{needed.length}
                  <span className="hidden sm:inline"> geregeld</span>
                </span>
                <ChevronDown className={`h-4 w-4 transition ${open ? "" : "-rotate-90"}`} />
              </span>
            </button>
            {open && (
              <ul className="divide-y divide-sand-100">
                {list.length === 0 && <li className="px-5 py-4 text-sm text-ink-muted">Nog geen artikelen in deze categorie.</li>}
                {groupLines(list, items).map((e) =>
                  e.kind === "los" ? (
                    <ItemCard key={e.line.key} item={e.line} article={e.line.articleSlug ? bySlug.get(e.line.articleSlug) : undefined} styleWord={shopWordFor(e.line.articleSlug, props.input.partyType, style?.searchWord)} {...props} />
                  ) : (
                    <GroupRow
                      key={`g:${e.group.id}`}
                      group={e.group}
                      shown={e.lines}
                      members={items.filter((i) => e.group.members.includes(i.articleSlug ?? ""))}
                      open={!!openGroups[e.group.id]}
                      onToggle={() => setOpenGroups((g) => ({ ...g, [e.group.id]: !g[e.group.id] }))}
                      perms={perms}
                      onPatch={props.onPatch}
                    >
                      {e.lines.map((i) => (
                        <ItemCard key={i.key} item={i} article={i.articleSlug ? bySlug.get(i.articleSlug) : undefined} styleWord={shopWordFor(i.articleSlug, props.input.partyType, style?.searchWord)} {...props} />
                      ))}
                    </GroupRow>
                  ),
                )}
              </ul>
            )}
          </section>
        );
      })}
      </div>

      {filter !== "alles" && counts[filter] === 0 && (
        <p className="card p-8 text-center text-sm text-ink-muted">Geen artikelen in deze weergave.</p>
      )}

      {perms.edit && (props.onAddArticle || props.onAddCustom) && <AddPanel {...props} />}

      <p className="sr-only" aria-live="polite">
        {stats.settled} van {stats.needed} artikelen geregeld
      </p>
    </div>
  );
}

/**
 * Eén regel voor een groep artikelen (bijv. "Kerstboom & versiering"): in één keer afvinken,
 * de losse artikelen staan ingeklapt eronder.
 */
function GroupRow({
  group,
  shown,
  members,
  open,
  onToggle,
  perms,
  onPatch,
  children,
}: Pick<ChecklistBoardProps, "perms" | "onPatch"> & { group: ArticleGroup; shown: BoardItem[]; members: BoardItem[]; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const needed = members.filter((i) => i.status !== "niet_nodig");
  const tickable = needed.filter((i) => i.status !== "in_bezit");
  const allSettled = needed.length > 0 && needed.every(settled);
  const settledCount = needed.filter(settled).length;
  const toggleAll = () => {
    const done = !allSettled;
    for (const i of tickable) if (i.done !== done) onPatch(i.key, { done });
  };
  const names = shown.map((i) => i.name.replace(/\s*\(.*?\)/g, "")).join(", ");

  return (
    <li className={`relative transition ${allSettled ? "bg-sage-soft/40" : "bg-white"}`}>
      {allSettled && <span className="absolute inset-y-0 left-0 w-1 bg-sage" aria-hidden />}
      <div className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
        <button
          type="button"
          role="checkbox"
          aria-checked={allSettled}
          aria-label={`${group.name} ${allSettled ? "niet meer afvinken" : "in één keer afvinken als geregeld"}`}
          disabled={!perms.status || tickable.length === 0}
          onClick={toggleAll}
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition ${
            allSettled ? "border-sage bg-sage text-white" : settledCount > 0 ? "border-sage bg-sage-soft text-sage" : "border-sand-400 bg-white hover:border-sage"
          } disabled:cursor-default`}
        >
          {allSettled ? <Check className="h-4 w-4" strokeWidth={3} /> : settledCount > 0 ? <Minus className="h-4 w-4" strokeWidth={3} /> : null}
        </button>
        <div className="hidden h-14 w-14 shrink-0 place-items-center rounded-xl bg-accent-soft sm:grid">
          <Icon name={group.icon} className="h-6 w-6 text-accent" />
        </div>
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left">
          <span className="min-w-0">
            <span className={`block font-medium leading-snug ${allSettled ? "text-ink-soft" : "text-ink"}`}>{group.name}</span>
            <span className="mt-0.5 block truncate text-xs text-ink-muted">{names}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
            <span className="tabular-nums">
              {settledCount}/{needed.length}
            </span>
            <span className="hidden sm:inline">{open ? "Inklappen" : "Losse items"}</span>
            <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      </div>
      {open && <ul className="ml-4 divide-y divide-sand-100 border-l-2 border-sand-100 sm:ml-8">{children}</ul>}
    </li>
  );
}

function ItemCard({ item, article, styleWord, perms, links, input, partyType, onPatch, onRemove }: ChecklistBoardProps & { item: BoardItem; article?: Article; styleWord?: string }) {
  const [showCalc, setShowCalc] = useState(false);
  // Op de telefoon is een regel compact (naam, aantal, status); tik erop om aantal en status aan te passen.
  const [open, setOpen] = useState(false);
  const off = item.status === "niet_nodig";
  const isSettled = settled(item);
  const calcQty = article ? computeQty(ruleFor(article, partyType), effectiveGuests(article, input).count) : null;
  const statuses = ITEM_STATUSES.filter((s) => !article || (s.id !== "huren" || article.canRent) && (s.id !== "kopen" || article.canBuy) && (s.id !== "besteld" || article.canBuy));

  const setQty = (q: number) => onPatch(item.key, { qty: Math.max(0, q), qtyManual: true });
  const setStatus = (s: ItemStatus) => onPatch(item.key, s === "in_bezit" ? { status: s, done: true } : { status: s, done: s === "niet_nodig" ? false : item.done });

  if (off) {
    return (
      <li className="flex items-center gap-3 bg-sand-50/60 px-5 py-2.5 text-sm text-ink-muted">
        {article ? <Icon name={article.icon} className="h-4 w-4 shrink-0 opacity-60" /> : <span className="h-4 w-4" />}
        <span className="min-w-0 flex-1 truncate line-through decoration-sand-400">{item.name}</span>
        <span className="hidden text-xs sm:inline">{item.priority}</span>
        {perms.status && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onPatch(item.key, { status: article ? defaultStatus(article, input.acquire) : "regelen" })}>
            <Undo2 className="h-3.5 w-3.5" /> Toch nodig
          </button>
        )}
      </li>
    );
  }

  // Zoekwoord voor het productfotootje: alleen bij spullen die je in een webwinkel koopt of huurt (geen eten of diensten).
  const shoppable = (item.status === "kopen" || item.status === "regelen" || item.status === "huren") &&
    (article ? !noWebshop(article) && !SERVICE_ARTICLES[article.slug] : item.category !== "catering");
  const baseQuery = article ? article.searchQuery : item.name;
  const thumbQuery = shoppable ? ((article?.category ?? item.category) === "decoratie" && styleWord ? `${styleWord}|${baseQuery}` : baseQuery) : null;

  return (
    <li className={`relative px-4 py-3 transition sm:px-5 sm:py-4 ${isSettled ? "bg-sage-soft/40" : "bg-white"}`}>
      {isSettled && <span className="absolute inset-y-0 left-0 w-1 bg-sage" aria-hidden />}
      <div className="flex gap-3 sm:gap-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={isSettled}
          aria-label={`${item.name} ${isSettled ? "niet meer afvinken" : "afvinken als geregeld"}`}
          disabled={!perms.status || item.status === "in_bezit"}
          onClick={() => onPatch(item.key, { done: !item.done })}
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition ${
            isSettled ? "border-sage bg-sage text-white" : "border-sand-400 bg-white hover:border-sage"
          } disabled:cursor-default`}
        >
          {isSettled && <Check className="h-4 w-4" strokeWidth={3} />}
        </button>

        {article?.imageUrl ? (
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:h-14 sm:w-14 sm:rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={article.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
          </div>
        ) : thumbQuery ? (
          // Klein productfotootje van bol (ook op de telefoon), net als in de andere lijsten.
          <BolThumb query={thumbQuery} className="sm:h-14 sm:w-14 sm:rounded-xl" />
        ) : (
          <div className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100 sm:grid sm:place-items-center">
            <Icon name={article?.icon ?? "Package"} className="h-6 w-6 text-accent" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={`hidden font-medium leading-snug sm:block ${isSettled ? "text-ink-soft" : "text-ink"}`}>{item.name}</p>
              <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="block w-full text-left sm:hidden">
                <span className={`block font-medium leading-snug ${isSettled ? "text-ink-soft" : "text-ink"}`}>{item.name}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                  <span className="font-semibold tabular-nums text-ink-soft">
                    {item.qty} {unitLabel(item.unit, item.qty)}
                  </span>
                  · {ITEM_STATUSES.find((st) => st.id === item.status)?.short}
                  {item.priority === "essentieel" && <span className="text-accent-dark">· essentieel</span>}
                  <ChevronDown className={`ml-auto h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`} aria-hidden />
                  <span className="sr-only">{open ? "Inklappen" : "Aantal en status aanpassen"}</span>
                </span>
              </button>
              <p className={`mt-0.5 flex-wrap gap-1.5 text-xs ${open ? "flex" : "hidden sm:flex"}`}>
                <span className={`chip ${item.priority === "essentieel" ? "border-accent/30 bg-accent-soft text-accent-dark" : ""}`}>{item.priority}</span>
                {item.source === "stijl" && <span className="chip">stijl</span>}
                {item.source === "handmatig" && !item.articleSlug && <span className="chip">eigen artikel</span>}
                {item.source === "assistent" && <span className="chip">uit je omschrijving</span>}
              </p>
            </div>
            {perms.edit && onRemove && (
              <button type="button" onClick={() => onRemove(item.key)} className="rounded-full p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger" aria-label={`${item.name} verwijderen`}>
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          {item.note && <p className={`text-sm leading-relaxed text-ink-muted ${open ? "" : "hidden sm:block"}`}>{item.note}</p>}

          <div className={`flex-wrap items-center gap-x-4 gap-y-2 ${open ? "flex" : "hidden sm:flex"}`}>
            {/* Aantal */}
            <div className="flex items-center gap-2">
              {perms.edit ? (
                <div className="inline-flex items-center rounded-xl border border-sand-300 bg-white">
                  <button type="button" className="px-2 py-1.5 text-ink-soft hover:text-ink disabled:opacity-30" disabled={item.qty <= 0} onClick={() => setQty(item.qty - (item.qty > 10 ? 5 : 1))} aria-label={`Minder ${item.name}`}>
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    className="w-14 border-x border-sand-200 py-1.5 text-center text-sm font-semibold tabular-nums focus:outline-none"
                    value={item.qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    aria-label={`Aantal ${item.name}`}
                  />
                  <button type="button" className="px-2 py-1.5 text-ink-soft hover:text-ink" onClick={() => setQty(item.qty + (item.qty >= 10 ? 5 : 1))} aria-label={`Meer ${item.name}`}>
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-sm font-semibold tabular-nums">{item.qty}</span>
              )}
              <span className="text-sm text-ink-soft">{unitLabel(item.unit, item.qty)}</span>
              {article && (
                <button type="button" onClick={() => setShowCalc((v) => !v)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-ink-muted hover:bg-sand-100 hover:text-ink" aria-expanded={showCalc}>
                  <Calculator className="h-3.5 w-3.5" /> {item.qtyManual ? "Zelf aangepast" : "Info"}
                </button>
              )}
            </div>

            {/* Status */}
            {perms.status && (
              // Keuzebalk: elke keuze heeft een eigen kleur en icoon; de gekozen knop is helemaal ingekleurd.
              <div className="w-full sm:w-auto">
                <div className="grid grid-cols-3 gap-0.5 rounded-2xl bg-sand-100 p-1 sm:inline-flex" role="radiogroup" aria-label={`Status ${item.name}`}>
                  {statuses.map((s) => {
                    const look = STATUS_LOOK[s.id];
                    const on = item.status === s.id;
                    const Ico = look.icon;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setStatus(s.id)}
                        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl px-2 py-2 text-xs font-semibold transition sm:px-2.5 sm:py-1.5 ${
                          on ? `${look.on} shadow-sm` : "text-ink-soft hover:bg-white hover:text-ink"
                        }`}
                      >
                        <Ico className={`h-3.5 w-3.5 ${on ? "" : look.icon_color}`} strokeWidth={2.25} aria-hidden />
                        {s.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {!perms.status && <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusClass(item.status)}`}>{ITEM_STATUSES.find((s) => s.id === item.status)?.label}</span>}
          </div>

          {showCalc && article && (
            <div className="rounded-xl bg-sand-50 px-3 py-2 text-xs text-ink-soft">
              {article.description && <p className="mb-1 text-sm">{article.description}</p>}
              <p>
                <strong className="text-ink">Berekening:</strong> {explainFor(article, input, partyType)} {unitLabel(item.unit, calcQty ?? 0)}.
              </p>
              {item.qtyManual && calcQty !== null && (
                <p className="mt-1 flex flex-wrap items-center gap-2">
                  Je hebt het aantal zelf aangepast naar {item.qty}.
                  {perms.edit && (
                    <button type="button" className="inline-flex items-center gap-1 font-semibold text-accent hover:underline" onClick={() => onPatch(item.key, { qty: calcQty, qtyManual: false })}>
                      <RotateCcw className="h-3 w-3" /> Terug naar {calcQty}
                    </button>
                  )}
                </p>
              )}
            </div>
          )}

          {/* Winkelknoppen blijven ook na afvinken staan (dan compact, zonder grote fotokaart), zodat je het later nog terugvindt. */}
          {(item.status === "kopen" || item.status === "regelen" || item.status === "huren") && (
            article ? (
              <ProductLinks article={article} links={links[article.slug] ?? []} styleWord={styleWord} mode={linkModeFor(item.status, article)} compact={item.done} simple partyType={input.partyType} />
            ) : (
              // Eigen of voorgesteld artikel zonder catalogusartikel: zoeklinks op de naam.
              <ProductLinks article={{ category: item.category, searchQuery: item.name, canRent: false }} links={[]} styleWord={styleWord} mode="kopen" custom compact={item.done} simple partyType={input.partyType} />
            )
          )}
        </div>
      </div>
    </li>
  );
}

/** Wat je in "Versiering & accessoires" los kunt aan- en uitvinken, per kopje. */
const DECOR_SECTIONS: { title: string; slugs: string[] }[] = [
  { title: "Ballonnen en slingers", slugs: ["ballonnen-mix", "cijferballon", "ballonnenboog", "heliumtank", "slinger-letters", "cijferslinger", "slinger-vlaggetjes", "persoonlijke-banner"] },
  { title: "Accessoires", slugs: ["feesthoedjes", "taarttopper", "taartkaarsjes", "sjerp", "toeters", "fotoprops", "foliegordijn", "pompons"] },
  { title: "Tafel", slugs: ["tafelkleed", "tafelloper", "tafeldecoratie-set", "confetti", "bloemstuk", "droogbloemen", "tafelnaamkaartjes"] },
  { title: "Licht en sfeer", slugs: ["lichtsnoer", "lampionnen", "waxinelichtjes", "discolamp", "fotowand"] },
];

/** Korte namen voor de tegeltjes (de volledige naam staat in de checklist). */
const PICK_LABEL: Record<string, string> = {
  "ballonnen-mix": "Ballonnen", cijferballon: "Cijferballon", ballonnenboog: "Ballonnenboog", "slinger-letters": "Letterslinger", cijferslinger: "Cijferslinger",
  "slinger-vlaggetjes": "Vlaggetjeslijn", "persoonlijke-banner": "Eigen banner", taartkaarsjes: "Taartkaarsjes", sjerp: "Sjerp of button", toeters: "Toeters & confetti",
  fotoprops: "Fotoprops", foliegordijn: "Foliegordijn", pompons: "Pompons", "tafeldecoratie-set": "Tafeldecoratie", bloemstuk: "Bloemstuk", droogbloemen: "Droogbloemen",
  tafelnaamkaartjes: "Naamkaartjes", lichtsnoer: "Lichtsnoer", waxinelichtjes: "Waxinelichtjes", discolamp: "Discolamp", fotowand: "Fotowand", cadeautafel: "Cadeautafel",
};
const pickLabel = (a: Article) => PICK_LABEL[a.slug] ?? a.name.replace(/\s*\(.*?\)/g, "");

/**
 * "Versiering & accessoires": alle versiering als tegeltjes die je aan- of uitvinkt.
 * Aan = staat op je lijst; uit = "Niet nodig" (of nog niet toegevoegd).
 */
function DecorPicker({ items, articles, perms, input, links, onPatch, onAddArticle }: ChecklistBoardProps) {
  const [open, setOpen] = useState(false);
  /** Net aangevinkt: daarvan tonen we meteen de beste producten met foto. */
  const [fresh, setFresh] = useState<string | null>(null);
  const styleWord = styleById(input.style)?.searchWord;
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  const listed = new Set(DECOR_SECTIONS.flatMap((x) => x.slugs));
  // Versiering die bij dit feest hoort (bijv. kerstversiering) maar niet in de vaste lijst staat.
  const own = items.filter((i) => i.articleSlug && !listed.has(i.articleSlug) && bySlug.get(i.articleSlug)?.category === "decoratie").map((i) => i.articleSlug!);
  const sections = [...(own.length ? [{ title: "Bij dit feest", slugs: [...new Set(own)] }] : []), ...DECOR_SECTIONS]
    .map((x) => ({ ...x, list: x.slugs.map((sl) => bySlug.get(sl)).filter((a): a is Article => !!a) }))
    .filter((x) => x.list.length);
  const lineOf = (slug: string) => items.find((i) => i.articleSlug === slug);
  const isOn = (slug: string) => {
    const l = lineOf(slug);
    return !!l && l.status !== "niet_nodig";
  };
  const chosen = sections.flatMap((x) => x.list).filter((a, i, arr) => arr.indexOf(a) === i && isOn(a.slug)).length;
  const toggle = (a: Article) => {
    const l = lineOf(a.slug);
    const turnOn = !l || l.status === "niet_nodig";
    // Al aangevinkt (bijv. standaard bij dit feest) maar nog niet bekeken: eerst de producten tonen.
    // Pas bij de tweede tik (terwijl de producten open staan) vink je hem uit.
    if (!turnOn && fresh !== a.slug) {
      setFresh(a.slug);
      return;
    }
    if (l) onPatch(l.key, turnOn ? { status: defaultStatus(a, input.acquire), done: false } : { status: "niet_nodig", done: false });
    else if (perms.edit) onAddArticle?.(a.slug);
    if (turnOn) setFresh(a.slug);
    else setFresh((f) => (f === a.slug ? null : f));
  };

  return (
    <section className="card overflow-hidden" aria-labelledby="versiering-kiezen">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 bg-gradient-to-r from-accent-soft/70 via-[#fbf3e2] to-sage-soft/60 px-4 py-3.5 text-left sm:px-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-xl shadow-sm" aria-hidden>
          🎈
        </span>
        <span className="min-w-0 flex-1">
          <span id="versiering-kiezen" className="block font-semibold">
            Versiering &amp; accessoires
          </span>
          <span className="block text-xs text-ink-soft sm:text-sm">Tik op iets om meteen mooie producten te zien</span>
        </span>
        <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-accent shadow-sm">{chosen} gekozen</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-ink-muted transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="animate-fade-up space-y-4 px-4 py-4 sm:px-5">
          {sections.map((sec) => (
            <div key={sec.title}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">{sec.title}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                {sec.list.map((a) => {
                  const on = isOn(a.slug);
                  const can = !!lineOf(a.slug) || perms.edit;
                  return (
                    <li key={a.slug}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        disabled={!can}
                        onClick={() => toggle(a)}
                        className={`flex h-full w-full items-center gap-2.5 rounded-2xl border-2 px-2.5 py-2 text-left text-sm transition disabled:opacity-50 ${
                          on ? "border-accent bg-accent-soft/50 text-ink" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400 hover:text-ink"
                        }`}
                      >
                        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${on ? "bg-accent text-white" : "bg-sand-100 text-accent"}`}>
                          {on ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon name={a.icon} className="h-4 w-4" />}
                        </span>
                        <span className="min-w-0 hyphens-auto text-[13px] font-medium leading-tight [overflow-wrap:break-word] sm:text-sm">{pickLabel(a)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {fresh && sec.list.some((a) => a.slug === fresh) && (() => {
                const a = sec.list.find((x) => x.slug === fresh)!;
                const word = shopWordFor(a.slug, input.partyType, styleWord);
                const styled = !!word;
                const query = styled ? `${word} ${a.searchQuery}` : a.searchQuery;
                return (
                  <div className="animate-fade-up mt-3 rounded-2xl border border-sand-200 bg-sand-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">
                        <span aria-hidden>✨ </span>Mooie keuzes voor {pickLabel(a).toLowerCase()}
                      </p>
                      <span className="flex shrink-0 items-center gap-1">
                        {(perms.edit || !!lineOf(a.slug)) && (
                          <button type="button" onClick={() => toggle(a)} className="rounded-full px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink">
                            Niet nodig
                          </button>
                        )}
                        <button type="button" onClick={() => setFresh(null)} className="rounded-full px-2 py-1 text-xs font-medium text-ink-muted hover:bg-white hover:text-ink">
                          Sluiten
                        </button>
                      </span>
                    </div>
                    {bolTopEnabled() ? (
                      <BolTopPicks query={styled ? `${word}|${a.searchQuery}` : a.searchQuery} searchUrl={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(query), "bol")} />
                    ) : (
                      <div className="mt-2">
                        <ProductLinks article={a} links={links[a.slug] ?? []} styleWord={word} mode="kopen" />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Kleur en icoon per keuze in de keuzebalk. */
const STATUS_LOOK: Record<ItemStatus, { icon: LucideIcon; on: string; icon_color: string }> = {
  regelen: { icon: ClipboardList, on: "bg-[#a9792a] text-white", icon_color: "text-[#a9792a]" },
  in_bezit: { icon: House, on: "bg-sage text-white", icon_color: "text-sage" },
  kopen: { icon: ShoppingCart, on: "bg-accent text-white", icon_color: "text-accent" },
  besteld: { icon: PackageCheck, on: "bg-[#7a5ea3] text-white", icon_color: "text-[#7a5ea3]" },
  huren: { icon: KeyRound, on: "bg-[#4f7092] text-white", icon_color: "text-[#4f7092]" },
  niet_nodig: { icon: Ban, on: "bg-ink-muted text-white", icon_color: "text-ink-muted" },
};

function statusClass(s: ItemStatus): string {
  return {
    regelen: "border-gold/50 bg-[#fbf3e2] text-[#8a6420]",
    in_bezit: "border-sage/40 bg-sage-soft text-sage",
    kopen: "border-accent/40 bg-accent-soft text-accent-dark",
    besteld: "border-[#8a6fb0]/40 bg-[#efe9f6] text-[#5d4683]",
    huren: "border-[#7c93a8]/40 bg-[#e6edf3] text-[#3f5d78]",
    niet_nodig: "border-sand-300 bg-sand-100 text-ink-muted",
  }[s];
}

function AddPanel({ articles, categories, customCategories = [], items, onAddArticle, onAddCustom, onAddCategory }: ChecklistBoardProps) {
  const [mode, setMode] = useState<"catalogus" | "eigen" | "categorie">(onAddArticle ? "catalogus" : "eigen");
  const [q, setQ] = useState("");
  const [f, setF] = useState({ name: "", category: categories[0]?.slug ?? "praktisch", qty: "1", unit: "stuk" as Unit });
  const [cat, setCat] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [bolOpen, setBolOpen] = useState(false);
  const [added, setAdded] = useState("");
  const present = new Map(items.map((i) => [i.articleSlug, i]));
  const s = q.trim().toLowerCase();
  const results = s.length >= 2 ? articles.filter((a) => a.name.toLowerCase().includes(s) || a.tags.some((t) => t.includes(s))).slice(0, 8) : [];
  const catOptions = [...categories.map((c) => ({ v: c.slug, l: c.name })), ...customCategories.map((c) => ({ v: c, l: c }))];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(f.qty.replace(",", "."));
    if (f.name.trim().length < 2) return setErr("Geef het artikel een naam.");
    if (!Number.isFinite(qty) || qty <= 0) return setErr("Vul een geldig aantal in.");
    const r = await onAddCustom?.({
      articleSlug: null, name: f.name.trim(), category: f.category, qty, qtyManual: true, unit: f.unit,
      status: "regelen", done: false, priority: "aanbevolen", note: "", source: "handmatig",
    });
    if (r) return setErr(r);
    setErr(null);
    setF({ ...f, name: "", qty: "1" });
  };

  return (
    <section className="card no-print p-5">
      <div className="flex flex-wrap gap-2">
        {onAddArticle && (
          <button type="button" onClick={() => setMode("catalogus")} className={`btn btn-sm ${mode === "catalogus" ? "btn-primary" : "btn-secondary"}`}>
            <Search className="h-3.5 w-3.5" /> Zoek artikel
          </button>
        )}
        {onAddCustom && (
          <button type="button" onClick={() => setMode("eigen")} className={`btn btn-sm ${mode === "eigen" ? "btn-primary" : "btn-secondary"}`}>
            <Plus className="h-3.5 w-3.5" /> Eigen artikel
          </button>
        )}
        {onAddCategory && (
          <button type="button" onClick={() => setMode("categorie")} className={`btn btn-sm ${mode === "categorie" ? "btn-primary" : "btn-secondary"}`}>
            <FolderPlus className="h-3.5 w-3.5" /> Nieuwe categorie
          </button>
        )}
      </div>

      {mode === "catalogus" && onAddArticle && (
        <div className="mt-4">
          <input className="input" placeholder="Zoek op naam of trefwoord, bijvoorbeeld 'tent', 'kinderen' of 'licht'" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Zoek in de catalogus" />
          <ul className="mt-2 divide-y divide-sand-100">
            {results.map((a) => {
              const existing = present.get(a.slug);
              return (
                <li key={a.slug} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon name={a.icon} className="h-4 w-4 shrink-0 text-ink-muted" />
                    <span className="truncate">{a.name}</span>
                  </span>
                  {existing && existing.status !== "niet_nodig" ? (
                    <span className="chip shrink-0">
                      <Check className="h-3 w-3" /> Op je lijst
                    </span>
                  ) : (
                    <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => onAddArticle(a.slug)}>
                      <Plus className="h-3.5 w-3.5" /> {existing ? "Weer aanzetten" : "Toevoegen"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {s.length >= 3 && (
            // Niet in onze lijst (of iets anders nodig)? Zoek het meteen bij bol of zet het als eigen artikel op je lijst.
            <div className="mt-3 rounded-2xl bg-sand-50 p-3 text-sm">
              <p className="text-ink-soft">{results.length ? "Iets anders nodig?" : "Niet in onze lijst."} Zoek &quot;{q.trim()}&quot; bij bol of zet het op je lijst.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {bolTopEnabled() ? (
                  <button type="button" onClick={() => setBolOpen((v) => !v)} aria-expanded={bolOpen} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition hover:bg-sand-100">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Beste bij bol {bolOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                ) : (
                  <a href={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(q.trim()), "bol")} target="_blank" rel="sponsored nofollow noopener noreferrer" className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition hover:bg-sand-100">
                    <Search className="h-3 w-3" /> Zoek bij bol
                  </a>
                )}
                {onAddCustom && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={added === s}
                    onClick={async () => {
                      const r = await onAddCustom({
                        articleSlug: null, name: q.trim().charAt(0).toUpperCase() + q.trim().slice(1, 160), category: f.category, qty: 1, qtyManual: true, unit: "stuk",
                        status: "kopen", done: false, priority: "aanbevolen", note: "", source: "handmatig",
                      });
                      if (r) return setErr(r);
                      setErr(null);
                      setAdded(s);
                    }}
                  >
                    {added === s ? <><Check className="h-3.5 w-3.5" /> Op je lijst</> : <><Plus className="h-3.5 w-3.5" /> Op mijn lijst</>}
                  </button>
                )}
              </div>
              {bolOpen && bolTopEnabled() && <BolTopPicks query={q.trim()} klik="eigen artikel" searchUrl={affiliateUrl(PROVIDERS.find((p) => p.id === "bol")!.search(q.trim()), "bol")} />}
              {err && <p className="mt-2 text-xs text-danger">{err}</p>}
            </div>
          )}
        </div>
      )}

      {mode === "eigen" && onAddCustom && (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-6">
          <input className="input sm:col-span-3" placeholder="Bijvoorbeeld: Haring met uitjes" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={160} aria-label="Naam eigen artikel" />
          <select className="input sm:col-span-3" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Categorie">
            {catOptions.map((c) => (
              <option key={c.v} value={c.v}>
                {c.l}
              </option>
            ))}
          </select>
          <input className="input sm:col-span-2" inputMode="decimal" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} aria-label="Aantal" />
          <select className="input sm:col-span-2" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value as Unit })} aria-label="Eenheid">
            {(Object.keys(UNIT_LABELS) as Unit[]).map((u) => (
              <option key={u} value={u}>
                {UNIT_LABELS[u][1]}
              </option>
            ))}
          </select>
          <button className="btn btn-primary sm:col-span-2">
            <Plus className="h-4 w-4" /> Toevoegen
          </button>
          {err && (
            <p className="flex items-center gap-1 text-xs text-danger sm:col-span-6">
              <AlertTriangle className="h-3.5 w-3.5" /> {err}
            </p>
          )}
        </form>
      )}

      {mode === "categorie" && onAddCategory && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (cat.trim().length < 2) return;
            onAddCategory(cat.trim());
            setF((x) => ({ ...x, category: cat.trim() }));
            setCat("");
            setMode("eigen");
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input className="input" placeholder="Bijvoorbeeld: Vervoer, Kleding, Cadeaus" value={cat} onChange={(e) => setCat(e.target.value)} maxLength={60} aria-label="Naam nieuwe categorie" />
          <button className="btn btn-primary shrink-0" disabled={cat.trim().length < 2}>
            <FolderPlus className="h-4 w-4" /> Categorie toevoegen
          </button>
        </form>
      )}
    </section>
  );
}

/** Voortgangsoverzicht (balk + tellingen), los te gebruiken naast de lijst. */
export function ProgressSummary({ items, compact = false }: { items: Pick<PlanLine, "status" | "done">[]; compact?: boolean }) {
  const s = planStats(items);
  const rows = [
    { label: "Geregeld", value: s.settled, tone: "text-sage" },
    { label: "Nog bestellen", value: s.toBuy, tone: "text-accent-dark" },
    { label: "Besteld", value: s.ordered, tone: "text-[#5d4683]" },
    { label: "Nog huren", value: s.toRent, tone: "text-[#3f5d78]" },
    { label: "Nog regelen", value: s.toArrange, tone: "text-[#8a6420]" },
    { label: "Heb ik al", value: s.owned },
  ];
  return (
    <div>
      <div className="flex items-end justify-between">
        <p className="font-display text-4xl font-semibold tabular-nums">{s.percent}%</p>
        <p className="text-sm text-ink-soft">
          {s.settled} van {s.needed} geregeld
        </p>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-sand-100" role="progressbar" aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Voortgang artikelen">
        <div className="h-full rounded-full bg-gradient-to-r from-sage to-[#93a67f] transition-all duration-500" style={{ width: `${s.percent}%` }} />
      </div>
      {!compact && (
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          {rows.map((r) => (
            <div key={r.label} className="rounded-xl bg-sand-50 px-2 py-2">
              <dd className={`font-display text-xl font-semibold tabular-nums ${r.tone ?? ""}`}>{r.value}</dd>
              <dt className="text-[11px] text-ink-muted">{r.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
