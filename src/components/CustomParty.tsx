"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Bot, Check, FolderPlus, Loader2, PartyPopper, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import type { Article, Category, LocationKind, PartyType, PlanInput, PlanLine, Sourcing, Unit } from "@/lib/types";
import { UNIT_LABELS, unitLabel } from "@/lib/types";
import type { AssistantResult } from "@/lib/assistant";
import { generateProposal, lineFromArticle, lineTotal, sumLines } from "@/lib/planner/generate";
import { euro } from "@/lib/planner/quantity";
import { findDuplicates } from "@/lib/planner/insights";
import { Icon } from "./Icon";
import { PriceNote } from "./PriceTag";
import { BudgetBar, ChoiceGroup, Field, NumberStepper } from "./configurator/fields";

type Line = PlanLine & { included: boolean; key: string };

const EXAMPLES = [
  "Ik wil een gezellige Hollandse avond organiseren voor 35 personen in een partytent.",
  "Een jaren 80 feest voor mijn 40e verjaardag met 50 vrienden, met karaoke en een fotowand.",
  "Kinderfeest voor 10 kinderen thuis met een dino-thema, budget €200.",
  "Winterse BBQ in de tuin met vuurkorven en glühwein voor 25 mensen.",
];

export function CustomParty({ articles, categories, parties }: { articles: Article[]; categories: Category[]; parties: PartyType[] }) {
  const router = useRouter();
  const [input, setInput] = useState<PlanInput>({
    partyType: null,
    name: "",
    description: "",
    date: null,
    guests: 25,
    location: "binnen",
    budget: 750,
    style: "",
    sourcing: "mix",
    wishes: "",
  });
  const [themeChoice, setThemeChoice] = useState("");
  const [budgetTouched, setBudgetTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssistantResult | null>(null);
  const [useBase, setUseBase] = useState(true);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [activities, setActivities] = useState<string[]>([]);
  const [customCats, setCustomCats] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const bySlug = useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);
  const set = <K extends keyof PlanInput>(k: K, v: PlanInput[K]) => setInput((p) => ({ ...p, [k]: v }));
  const catName = (s: string) => categories.find((c) => c.slug === s)?.name ?? s;

  const build = (res: AssistantResult | null, inp: PlanInput, base: boolean): Line[] => {
    const baseParty = base && res?.baseParty ? parties.find((p) => p.slug === res.baseParty) ?? null : null;
    const extra = res?.articles ?? [
      { slug: "frisdrank", priority: "essentieel" as const },
      { slug: "hapjes", priority: "aanbevolen" as const },
      { slug: "servetten", priority: "essentieel" as const },
      { slug: "vuilniszakken", priority: "essentieel" as const },
    ];
    // Het budget bepaalt wat standaard aangevinkt is; weggelaten artikelen blijven zichtbaar (uitgevinkt)
    const prop = generateProposal(inp, baseParty, articles, extra);
    const custom: Line[] = (res?.customItems ?? []).map((c, i) => ({
      articleSlug: null, name: c.name, category: c.category, qty: c.qty, unit: c.unit, acquisition: "kopen",
      unitPrice: c.unitPrice, priority: "aanbevolen", note: c.reason, source: "assistent", included: true, key: `ai-${i}`,
    }));
    return [
      ...prop.lines.map((l) => ({ ...l, included: true, key: l.articleSlug! })),
      ...prop.skipped.map((l) => ({ ...l, included: false, note: l.note || "Weggelaten vanwege budget", key: l.articleSlug! })),
      ...custom,
    ];
  };

  const ask = async () => {
    const description = [input.description, themeChoice && `Thema: ${themeChoice}`].filter(Boolean).join(". ");
    if (description.trim().length < 10) return setError("Beschrijf je feest in minimaal één zin, dan kan de assistent je helpen.");
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/assistent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "De assistent kon geen voorstel maken.");
      const r = data as AssistantResult;
      const next: PlanInput = {
        ...input,
        name: input.name.trim() || r.name,
        guests: r.guests ?? input.guests,
        location: r.location ?? input.location,
        budget: r.budget ?? (budgetTouched ? input.budget : Math.round((r.guests ?? input.guests) * 30)),
        style: input.style || themeChoice || r.style,
        partyType: null,
      };
      setInput(next);
      setResult(r);
      setActivities(r.activities);
      setLines(build(r, next, useBase));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Er ging iets mis.");
    } finally {
      setLoading(false);
    }
  };

  const startEmpty = () => {
    setResult(null);
    setActivities([]);
    setLines(build(null, input, false));
  };

  const included = (lines ?? []).filter((l) => l.included && l.qty > 0);
  const total = sumLines(included);
  const dupes = findDuplicates(included);

  const save = async () => {
    if (input.name.trim().length < 2) return setError("Geef je feest een naam.");
    if (!included.length) return setError("Neem minimaal één artikel op.");
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { ...input, name: input.name.trim(), wishes: input.wishes },
          lines: included.map(({ included: _i, key: _k, ...l }) => l),
          customCategories: customCats,
          activities,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Opslaan is niet gelukt.");
      router.push(`/planning/${data.id}?nieuw=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Opslaan is niet gelukt.");
      setSaving(false);
    }
  };

  const groups = [...new Set([...categories.map((c) => c.slug), ...customCats, ...(lines ?? []).map((l) => l.category)])]
    .map((c) => ({ c, ls: (lines ?? []).filter((l) => l.category === c) }))
    .filter((g) => g.ls.length || customCats.includes(g.c));

  return (
    <div className="container-page py-10 sm:py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Eigen feest maken</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Stel je eigen feest samen</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">Beschrijf in je eigen woorden wat je wilt vieren. De feestassistent begrijpt wat ervoor nodig is en zet een complete planning voor je klaar.</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <section className="card space-y-6 p-6 sm:p-8">
            <Field label="Beschrijf je feest" htmlFor="omschrijving" hint="Noem gerust het aantal gasten, de plek, een thema of je budget.">
              <textarea
                id="omschrijving"
                rows={4}
                className="input text-base"
                placeholder="Bijvoorbeeld: Ik wil een gezellige Hollandse avond organiseren voor 35 personen in een partytent."
                value={input.description}
                onChange={(e) => set("description", e.target.value)}
                maxLength={2000}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => set("description", ex)} className="rounded-full border border-sand-200 bg-sand-50 px-3 py-1.5 text-left text-xs text-ink-soft transition hover:border-accent hover:text-ink">
                  {ex.length > 60 ? ex.slice(0, 58) + "…" : ex}
                </button>
              ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Naam van het feest" htmlFor="eig-naam" hint="Leeg laten? Dan bedenkt de assistent er één.">
                <input id="eig-naam" className="input" value={input.name} onChange={(e) => set("name", e.target.value)} maxLength={120} />
              </Field>
              <Field label="Thema" htmlFor="eig-thema" hint="Kies of beschrijf zelf.">
                <input id="eig-thema" className="input" list="themas" value={themeChoice} onChange={(e) => setThemeChoice(e.target.value)} placeholder="Bijv. Hollands, Hawaii, jaren 80" maxLength={80} />
                <datalist id="themas">
                  {["Hollands", "Hawaii / tropisch", "Jaren 80", "Great Gatsby", "Halloween", "Winter / après-ski", "Kerst", "Duurzaam", "Casino", "Picknick"].map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </Field>
              <Field label="Aantal gasten" htmlFor="eig-gasten">
                <NumberStepper id="eig-gasten" label="Aantal gasten" value={input.guests} min={1} max={2000} onChange={(n) => set("guests", n)} />
              </Field>
              <Field label="Budget" htmlFor="eig-budget" hint="0 = geen limiet">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted">€</span>
                  <input id="eig-budget" type="number" min={0} step={50} className="input pl-8" value={input.budget} onChange={(e) => { setBudgetTouched(true); set("budget", Math.max(0, Number(e.target.value))); }} />
                </div>
              </Field>
              <Field label="Datum" htmlFor="eig-datum">
                <input id="eig-datum" type="date" className="input" value={input.date ?? ""} onChange={(e) => set("date", e.target.value || null)} />
              </Field>
              <div>
                <p className="label">Kopen of huren</p>
                <select className="input" value={input.sourcing} onChange={(e) => set("sourcing", e.target.value as Sourcing)} aria-label="Kopen of huren">
                  <option value="mix">Slim combineren</option>
                  <option value="kopen">Zoveel mogelijk kopen</option>
                  <option value="huren">Zoveel mogelijk huren</option>
                </select>
              </div>
            </div>
            <div>
              <p className="label">Locatie</p>
              <ChoiceGroup
                name="Locatie"
                value={input.location}
                onChange={(v: LocationKind) => set("location", v)}
                options={[
                  { value: "binnen", label: "Binnen" },
                  { value: "buiten", label: "Buiten" },
                  { value: "beide", label: "Binnen én buiten" },
                ]}
              />
            </div>
            {error && (
              <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={ask} disabled={loading} className="btn btn-primary px-6 py-3">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} {lines ? "Opnieuw laten voorstellen" : "Maak een voorstel"}
              </button>
              {!lines && (
                <button type="button" onClick={startEmpty} className="btn btn-secondary px-6 py-3">
                  Zelf samenstellen
                </button>
              )}
            </div>
          </section>

          {result && (
            <section className="card space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip border-accent/30 bg-accent-soft text-accent">
                  {result.mode === "ai" ? <Sparkles className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                  {result.mode === "ai" ? "AI-feestassistent" : "Ingebouwde feestassistent"}
                </span>
                {result.themes.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              {result.notice && <p className="text-sm text-ink-muted">{result.notice}</p>}
              <p className="text-sm text-ink-soft">
                Ik heb begrepen: <strong>{input.guests} gasten</strong>, <strong>{{ binnen: "binnen", buiten: "buiten", beide: "binnen en buiten" }[input.location]}</strong>
                {input.style && (
                  <>
                    , sfeer <strong>{input.style}</strong>
                  </>
                )}
                . Pas het hierboven aan als dat niet klopt en klik op &lsquo;Opnieuw laten voorstellen&rsquo;.
              </p>
              {result.baseParty && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--color-accent)]"
                    checked={useBase}
                    onChange={(e) => {
                      setUseBase(e.target.checked);
                      setLines(build(result, input, e.target.checked));
                    }}
                  />
                  Neem de basis van het standaardfeest &lsquo;{parties.find((p) => p.slug === result.baseParty)?.name}&rsquo; over
                </label>
              )}
              {activities.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <PartyPopper className="h-4 w-4 text-accent" /> Activiteiten (komen in je checklist)
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {activities.map((a) => (
                      <li key={a} className="chip gap-1.5 py-1 text-sm">
                        {a}
                        <button type="button" aria-label={`${a} verwijderen`} onClick={() => setActivities(activities.filter((x) => x !== a))}>
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {lines && (
            <>
              {dupes.length > 0 && (
                <p className="rounded-2xl bg-[#fbf3e2] px-4 py-3 text-sm">
                  Let op, mogelijk dubbel: {dupes.map((g) => g.map((x) => x.name).join(" / ")).join("; ")}
                </p>
              )}
              {groups.map(({ c, ls }) => (
                <section key={c} className="card overflow-hidden">
                  <h3 className="flex items-center justify-between border-b border-sand-100 bg-sand-50 px-5 py-3 font-sans text-sm font-semibold tracking-normal">
                    <span className="flex items-center gap-2">
                      <Icon name={categories.find((x) => x.slug === c)?.icon ?? "Tag"} className="h-4 w-4 text-accent" /> {catName(c)}
                    </span>
                    <span className="tabular-nums text-ink-soft">{euro(sumLines(ls.filter((l) => l.included)))}</span>
                  </h3>
                  {ls.length === 0 && <p className="px-5 py-3 text-sm text-ink-muted">Nog leeg. Voeg hieronder een artikel toe in deze categorie.</p>}
                  <ul className="divide-y divide-sand-100">
                    {ls.map((l) => (
                      <li key={l.key} className={`grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 py-3 ${l.included ? "" : "opacity-45"}`}>
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[var(--color-accent)]"
                          checked={l.included}
                          onChange={(e) => setLines(lines.map((x) => (x.key === l.key ? { ...x, included: e.target.checked } : x)))}
                          aria-label={`${l.name} opnemen`}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{l.name}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {l.priority}
                            {l.articleSlug === null && " · eigen artikel (indicatieve prijs)"}
                            {l.note && ` · ${l.note}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            className="input w-20 py-1.5 text-center tabular-nums"
                            value={l.qty}
                            aria-label={`Aantal ${l.name}`}
                            onChange={(e) => setLines(lines.map((x) => (x.key === l.key ? { ...x, qty: Math.max(0, Number(e.target.value)) } : x)))}
                          />
                          <span className="hidden w-14 text-xs text-ink-muted sm:inline">{unitLabel(l.unit, l.qty)}</span>
                          <span className="w-20 text-right text-sm font-semibold tabular-nums">{lineTotal(l) > 0 ? euro(lineTotal(l)) : "—"}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <AddCustom
                categories={categories}
                customCats={customCats}
                articles={articles}
                onAddCategory={(n) => setCustomCats((c) => [...new Set([...c, n])])}
                onAddArticle={(slug) => {
                  const a = bySlug.get(slug);
                  if (!a) return;
                  if (lines.some((l) => l.articleSlug === slug)) return setLines(lines.map((l) => (l.articleSlug === slug ? { ...l, included: true } : l)));
                  setLines([...lines, { ...lineFromArticle(a, input, "aanbevolen", { source: "handmatig" }), included: true, key: slug }]);
                }}
                onAddCustom={(l) => setLines([...lines, { ...l, included: true, key: `eigen-${Date.now()}` }])}
              />
              <PriceNote />
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Jouw feest</p>
            <p className="mt-1 truncate font-display text-2xl font-semibold">{input.name || "Naamloos feest"}</p>
            <p className="mt-4 font-display text-4xl font-semibold tabular-nums">{euro(Math.round(total))}</p>
            <p className="text-sm text-ink-soft">
              geschat · {input.guests} gasten{input.budget > 0 && ` · budget ${euro(input.budget)}`}
            </p>
            <div className="mt-4">
              <BudgetBar total={total} budget={input.budget} />
            </div>
            {input.budget > 0 && lines && (
              <p className={`mt-2 text-xs font-medium ${total > input.budget ? "text-danger" : "text-sage"}`}>
                {total > input.budget ? `${euro(Math.round(total - input.budget))} boven budget: vink optionele zaken uit` : `${euro(Math.round(input.budget - total))} over`}
              </p>
            )}
            <p className="mt-4 border-t border-sand-100 pt-4 text-xs text-ink-muted">
              {included.length} artikelen · {activities.length} activiteiten
            </p>
            <button type="button" onClick={save} disabled={!lines || saving} className="btn btn-primary mt-5 w-full py-3">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Bewaar in Mijn planning
            </button>
            {!lines && <p className="mt-2 text-center text-xs text-ink-muted">Maak eerst een voorstel of stel zelf samen.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

function AddCustom({
  categories,
  customCats,
  articles,
  onAddCategory,
  onAddArticle,
  onAddCustom,
}: {
  categories: Category[];
  customCats: string[];
  articles: Article[];
  onAddCategory: (n: string) => void;
  onAddArticle: (slug: string) => void;
  onAddCustom: (l: PlanLine) => void;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [f, setF] = useState({ name: "", category: "praktisch", qty: "1", unit: "stuk" as Unit, price: "0" });
  const [err, setErr] = useState<string | null>(null);
  const results = q.trim().length >= 2 ? articles.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()) || a.tags.some((t) => t.includes(q.toLowerCase()))).slice(0, 6) : [];
  const allCats = [...categories.map((c) => ({ v: c.slug, l: c.name })), ...customCats.map((c) => ({ v: c, l: c }))];

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(f.qty.replace(",", "."));
    const price = Number(f.price.replace(",", "."));
    if (f.name.trim().length < 2) return setErr("Geef het artikel een naam.");
    if (!(qty > 0)) return setErr("Vul een geldig aantal in.");
    if (!(price >= 0)) return setErr("Vul een geldige prijs in.");
    setErr(null);
    onAddCustom({ articleSlug: null, name: f.name.trim(), category: f.category, qty, unit: f.unit, acquisition: "kopen", unitPrice: price, priority: "aanbevolen", note: "", source: "handmatig" });
    setF({ ...f, name: "", qty: "1", price: "0" });
  };

  return (
    <section className="card space-y-5 p-6">
      <div>
        <label htmlFor="ec-zoek" className="label">
          Artikel uit de catalogus toevoegen
        </label>
        <input id="ec-zoek" className="input" placeholder="Zoek, bijvoorbeeld 'sjoelbak' of 'heater'" value={q} onChange={(e) => setQ(e.target.value)} />
        {results.length > 0 && (
          <ul className="mt-2 divide-y divide-sand-100">
            {results.map((a) => (
              <li key={a.slug} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <Icon name={a.icon} className="h-4 w-4 text-ink-muted" /> {a.name}
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onAddArticle(a.slug)}>
                  <Plus className="h-3.5 w-3.5" /> Toevoegen
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <form onSubmit={addCustom} className="grid gap-3 sm:grid-cols-6">
        <p className="label sm:col-span-6">Eigen artikel toevoegen</p>
        <input className="input sm:col-span-3" placeholder="Bijvoorbeeld: Haring met uitjes" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Naam eigen artikel" maxLength={160} />
        <select className="input sm:col-span-3" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} aria-label="Categorie">
          {allCats.map((c) => (
            <option key={c.v} value={c.v}>
              {c.l}
            </option>
          ))}
        </select>
        <input className="input sm:col-span-2" inputMode="decimal" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} aria-label="Aantal" />
        <select className="input sm:col-span-2" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value as Unit })} aria-label="Eenheid">
          {Object.keys(UNIT_LABELS).map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>
        <div className="relative sm:col-span-2">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">€</span>
          <input className="input pl-6" inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} aria-label="Richtprijs per eenheid" />
        </div>
        {err && <p className="text-xs text-danger sm:col-span-6">{err}</p>}
        <button className="btn btn-secondary sm:col-span-6 sm:justify-self-start">
          <Plus className="h-4 w-4" /> Eigen artikel toevoegen
        </button>
      </form>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (cat.trim().length >= 2) {
            onAddCategory(cat.trim());
            setF((x) => ({ ...x, category: cat.trim() }));
            setCat("");
          }
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input className="input" placeholder="Nieuwe categorie, bijvoorbeeld 'Vervoer' of 'Kleding'" value={cat} onChange={(e) => setCat(e.target.value)} maxLength={60} aria-label="Nieuwe categorie" />
        <button className="btn btn-secondary shrink-0" disabled={cat.trim().length < 2}>
          <FolderPlus className="h-4 w-4" /> Categorie toevoegen
        </button>
      </form>
    </section>
  );
}
