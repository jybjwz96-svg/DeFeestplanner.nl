"use client";

import { useMemo, useState } from "react";
import Link from "@/components/SmartLink";
import { CalendarPlus, Check, ChevronDown, Gift, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { GiftIdea, Person, PersonInput } from "@/lib/db/account";
import { daysLabel, nextBirthday, planPartyHref } from "@/lib/birthdays";

const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const RELATIONS = ["Partner", "Kind", "Ouder", "Familie", "Vriend(in)", "Collega"];

const empty: PersonInput = { name: "", relation: "", birthDay: null, birthMonth: null, birthYear: null, notes: "", ideas: [] };
const today = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
const ideaId = () => Math.random().toString(36).slice(2, 10);

/**
 * Mijn mensen: verjaardagskalender + cadeau-geheugen (alleen met account).
 * Gesorteerd op wie het eerst jarig is.
 */
export function PeopleManager({ initial, partySlugs }: { initial: Person[]; partySlugs: string[] }) {
  const [people, setPeople] = useState(initial);
  const [editing, setEditing] = useState<string | "nieuw" | null>(initial.length ? null : "nieuw");
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");
  const slugs = useMemo(() => new Set(partySlugs), [partySlugs]);
  const t = today();
  const sorted = useMemo(
    () =>
      [...people].sort((a, b) => {
        const na = nextBirthday(a, t)?.daysAway ?? 9999;
        const nb = nextBirthday(b, t)?.daysAway ?? 9999;
        return na - nb || a.name.localeCompare(b.name, "nl");
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [people],
  );

  async function save(id: string | "nieuw", p: PersonInput): Promise<boolean> {
    setError("");
    const r = await fetch(id === "nieuw" ? "/api/account/mensen" : `/api/account/mensen/${id}`, {
      method: id === "nieuw" ? "POST" : "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(p),
    }).catch(() => null);
    const data = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) {
      setError(data.error ?? "Opslaan lukte niet. Probeer het opnieuw.");
      return false;
    }
    const saved = data.person as Person;
    setPeople((list) => (id === "nieuw" ? [...list, saved] : list.map((x) => (x.id === id ? saved : x))));
    return true;
  }

  async function remove(id: string) {
    const r = await fetch(`/api/account/mensen/${id}`, { method: "DELETE" }).catch(() => null);
    if (r?.ok) setPeople((l) => l.filter((x) => x.id !== id));
    else setError("Verwijderen lukte niet.");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setEditing("nieuw")} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Persoon toevoegen
        </button>
        {people.some((p) => p.birthDay) && (
          <a href="/api/account/agenda" className="btn btn-secondary">
            <CalendarPlus className="h-4 w-4" /> Alle verjaardagen in mijn agenda
          </a>
        )}
      </div>
      {people.some((p) => p.birthDay) && <p className="mt-2 text-xs text-ink-muted">Elk jaar terug in je agenda, met een herinnering een week vooraf. Werkt op iPhone, Android en Outlook.</p>}
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm text-accent-dark">
          {error}
        </p>
      )}

      {editing === "nieuw" && (
        <div className="mt-4">
          <PersonForm initial={empty} onCancel={() => setEditing(null)} onSave={async (p) => (await save("nieuw", p)) && setEditing(null)} />
        </div>
      )}

      <ul className="mt-5 space-y-3">
        {sorted.map((p) => {
          const b = nextBirthday(p, t);
          const ideasOpen = open === p.id;
          const openIdeas = p.ideas.filter((i) => !i.givenYear).length;
          if (editing === p.id)
            return (
              <li key={p.id}>
                <PersonForm initial={p} onCancel={() => setEditing(null)} onSave={async (x) => (await save(p.id, { ...x, ideas: p.ideas, notes: p.notes })) && setEditing(null)} onDelete={() => remove(p.id)} />
              </li>
            );
          return (
            <li key={p.id} className="card p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-lg font-semibold text-accent-dark" aria-hidden>
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {p.name} {p.relation && <span className="text-sm font-normal text-ink-muted">· {p.relation}</span>}
                  </span>
                  <span className="block text-sm text-ink-soft">
                    {b ? (
                      <>
                        {b.turns !== null ? `Wordt ${b.turns} op ` : "Jarig op "}
                        {p.birthDay} {MONTHS[(p.birthMonth ?? 1) - 1]} ·{" "}
                        <span className={b.daysAway <= 14 ? "font-semibold text-accent-dark" : ""}>{daysLabel(b.daysAway)}</span>
                      </>
                    ) : (
                      "Geen verjaardag ingevuld"
                    )}
                  </span>
                </span>
                <button type="button" onClick={() => setEditing(p.id)} className="btn btn-ghost btn-sm px-2" aria-label={`${p.name} bewerken`}>
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setOpen(ideasOpen ? null : p.id)} aria-expanded={ideasOpen} className="btn btn-secondary btn-sm">
                  <Gift className="h-4 w-4" /> Cadeau-ideeën{openIdeas ? ` (${openIdeas})` : ""} <ChevronDown className={`h-3.5 w-3.5 transition ${ideasOpen ? "rotate-180" : ""}`} />
                </button>
                {b && (
                  <Link href={planPartyHref(b, slugs)} className="btn btn-ghost btn-sm">
                    🎉 Plan feest
                  </Link>
                )}
              </div>
              {ideasOpen && <GiftMemory person={p} onSave={(x) => save(p.id, x)} />}
            </li>
          );
        })}
      </ul>
      {!people.length && editing !== "nieuw" && <p className="mt-6 text-ink-soft">Nog niemand toegevoegd. Begin met je partner, kinderen of beste vrienden.</p>}
    </div>
  );
}

function PersonForm({ initial, onSave, onCancel, onDelete }: { initial: PersonInput; onSave: (p: PersonInput) => Promise<unknown>; onCancel: () => void; onDelete?: () => void }) {
  const [p, setP] = useState<PersonInput>(initial);
  const [busy, setBusy] = useState(false);
  const year = new Date().getFullYear();
  const set = (patch: Partial<PersonInput>) => setP((x) => ({ ...x, ...patch }));
  return (
    <form
      className="card space-y-4 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSave(p);
        setBusy(false);
      }}
    >
      <div>
        <label htmlFor="pm-naam" className="label">
          Naam
        </label>
        <input id="pm-naam" className="input" required maxLength={60} value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="Bijv. Sem" autoFocus />
      </div>
      <div>
        <span className="label">Wie is het? (optioneel)</span>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {RELATIONS.map((r) => (
            <button key={r} type="button" onClick={() => set({ relation: p.relation === r ? "" : r })} className={`chip ${p.relation === r ? "border-ink bg-ink text-white" : "border-sand-200 bg-white"}`}>
              {r}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="label">Verjaardag</span>
        <div className="mt-1 grid grid-cols-[5rem_1fr_6rem] gap-2">
          <select aria-label="Dag" className="input" value={p.birthDay ?? ""} onChange={(e) => set({ birthDay: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Dag</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <select aria-label="Maand" className="input" value={p.birthMonth ?? ""} onChange={(e) => set({ birthMonth: e.target.value ? Number(e.target.value) : null })}>
            <option value="">Maand</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <input
            aria-label="Geboortejaar (optioneel)"
            className="input"
            inputMode="numeric"
            placeholder="Jaar"
            value={p.birthYear ?? ""}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 4);
              set({ birthYear: v.length === 4 && Number(v) >= 1900 && Number(v) <= year ? Number(v) : v ? (p.birthYear ?? null) : null });
              e.target.value = v;
            }}
          />
        </div>
        <p className="mt-1 text-xs text-ink-muted">Geboortejaar is optioneel; dan zie je ook hoe oud iemand wordt.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !p.name.trim()} className="btn btn-primary btn-sm">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Bewaren
        </button>
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm">
          Annuleren
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} className="btn btn-ghost btn-sm ml-auto text-danger">
            <Trash2 className="h-4 w-4" /> Verwijderen
          </button>
        )}
      </div>
    </form>
  );
}

/** Cadeau-geheugen: ideeën, wat je al gaf (per jaar) en notities zoals maten. */
function GiftMemory({ person, onSave }: { person: Person; onSave: (p: PersonInput) => Promise<boolean> }) {
  const [text, setText] = useState("");
  const [notes, setNotes] = useState(person.notes);
  const year = new Date().getFullYear();
  const base: PersonInput = { name: person.name, relation: person.relation, birthDay: person.birthDay, birthMonth: person.birthMonth, birthYear: person.birthYear, notes: person.notes, ideas: person.ideas };
  const update = (ideas: GiftIdea[]) => onSave({ ...base, ideas });
  const ideas = person.ideas.filter((i) => !i.givenYear);
  const given = person.ideas.filter((i) => i.givenYear).sort((a, b) => (b.givenYear ?? 0) - (a.givenYear ?? 0));
  return (
    <div className="mt-4 space-y-4 border-t border-sand-100 pt-4">
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const v = text.trim();
          if (!v) return;
          if (await update([...person.ideas, { id: ideaId(), text: v.slice(0, 120), givenYear: null }])) setText("");
        }}
      >
        <input className="input flex-1" value={text} onChange={(e) => setText(e.target.value)} maxLength={120} placeholder="Nieuw cadeau-idee, bijv. LEGO Friends" aria-label="Nieuw cadeau-idee" />
        <button type="submit" className="btn btn-primary btn-sm shrink-0" aria-label="Idee toevoegen">
          <Plus className="h-4 w-4" />
        </button>
      </form>
      {ideas.length > 0 && (
        <ul className="space-y-1.5">
          {ideas.map((i) => (
            <li key={i.id} className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1">{i.text}</span>
              <Link href={`/zoeken?q=${encodeURIComponent(i.text)}`} className="btn btn-ghost btn-sm px-2" aria-label={`Zoek ${i.text} in winkels`}>
                <Search className="h-4 w-4" />
              </Link>
              <button type="button" onClick={() => update(person.ideas.map((x) => (x.id === i.id ? { ...x, givenYear: year } : x)))} className="btn btn-ghost btn-sm whitespace-nowrap px-2 text-xs">
                <Check className="h-4 w-4" /> Gegeven
              </button>
              <button type="button" onClick={() => update(person.ideas.filter((x) => x.id !== i.id))} className="btn btn-ghost btn-sm px-2" aria-label="Idee weghalen">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {given.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Al gegeven (niet nog eens geven)</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {given.map((i) => (
              <li key={i.id} className="chip border-sand-200 bg-white text-ink-soft">
                ✓ {i.text} <span className="text-ink-muted">({i.givenYear})</span>
                <button type="button" onClick={() => update(person.ideas.map((x) => (x.id === i.id ? { ...x, givenYear: null } : x)))} className="ml-1 text-ink-muted hover:text-ink" aria-label="Terugzetten als idee">
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <label htmlFor={`notes-${person.id}`} className="label">
          Goed om te weten (maten, lievelingskleur, wat hij of zij al heeft)
        </label>
        <textarea
          id={`notes-${person.id}`}
          className="input min-h-20"
          maxLength={500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== person.notes && onSave({ ...base, notes })}
          placeholder="Bijv. maat 128, houdt van paarden, heeft al een Switch"
        />
      </div>
    </div>
  );
}
