"use client";

import { useEffect, useState } from "react";
import { Check, ExternalLink, Gift, Loader2, Plus, Sparkles } from "lucide-react";
import { AGE_OPTIONS, ADULT, ageLabel, bolAgeQuery, giftIdeas, interestsFor, intertoysAge, type Age, type GiftIdea, type Interest, type Who } from "@/lib/giftIdeas";
import { PROVIDERS, affiliateUrl } from "@/lib/affiliate";
import { shopById, shopHomeUrl } from "@/lib/shops";
import { bolTopEnabled, loadBolTop, type Product } from "@/components/BolTopPicks";

const REL_SHOP = "noopener noreferrer nofollow sponsored";
const REL_PLAIN = "noopener noreferrer nofollow";
const PAGE = 6;
const WHO: { id: Who; label: string }[] = [
  { id: "iedereen", label: "Maakt niet uit" },
  { id: "jongen", label: "Jongen" },
  { id: "meisje", label: "Meisje" },
];

const storeKey = (listId: string) => `wl-ideeen-${listId}`;

/**
 * Cadeau-ideeën op leeftijd: kies een leeftijd (en eventueel jongen/meisje en een interesse),
 * dan zie je passende ideeën met een fotootje van bol. Met één tik staat een idee op de lijst
 * (met de bol-link, de partnercode komt er bij het tonen vanzelf op). Plus een link naar de
 * leeftijdspagina van Intertoys en meer bij bol.
 */
export function GiftIdeas({
  listId,
  initialAge,
  taken,
  onAdd,
}: {
  listId: string;
  initialAge: Age | null;
  /** Namen die al op de lijst staan (kleine letters). */
  taken: Set<string>;
  onAdd: (name: string, url: string | null) => Promise<boolean>;
}) {
  const [age, setAge] = useState<Age | null>(initialAge);
  const [who, setWho] = useState<Who>("iedereen");
  const [interest, setInterest] = useState<Interest | null>(null);
  const [shown, setShown] = useState(PAGE);

  // Eerder gekozen leeftijd en jongen/meisje voor deze lijst onthouden (alleen in deze browser).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey(listId)) ?? "null") as { age?: number; who?: Who } | null;
      if (saved && initialAge === null && typeof saved.age === "number") setAge(saved.age);
      if (saved?.who && WHO.some((w) => w.id === saved.who)) setWho(saved.who);
    } catch {
      /* geen opslag: niet erg */
    }
  }, [listId, initialAge]);
  useEffect(() => {
    if (age === null) return;
    try {
      localStorage.setItem(storeKey(listId), JSON.stringify({ age, who }));
    } catch {
      /* geen opslag: niet erg */
    }
  }, [listId, age, who]);

  const interests = age === null ? [] : interestsFor(age, who);
  const activeInterest = interest && interests.some((x) => x.id === interest) ? interest : null;
  const ideas = age === null ? [] : giftIdeas(age, who, activeInterest);
  const it = age === null ? null : intertoysAge(age);
  const vvv = shopById("vvv");
  const bolSearch = age === null ? null : affiliateUrl(PROVIDERS[0].search(bolAgeQuery(age, who)), "bol");

  const pick = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };

  return (
    <section className="card min-w-0 p-6">
      <h2 className="flex items-center gap-2 text-2xl font-semibold">
        <Sparkles className="h-5 w-5 text-accent" /> Cadeau-ideeën
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Kies een leeftijd en zet een idee met één tik op je lijst.</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label htmlFor="gi-leeftijd" className="sr-only">
          Leeftijd
        </label>
        <select
          id="gi-leeftijd"
          className="input w-auto min-w-[10rem] py-2"
          value={age ?? ""}
          onChange={(e) => pick(() => setAge(e.target.value === "" ? null : Number(e.target.value)))}
        >
          <option value="">Kies een leeftijd</option>
          {AGE_OPTIONS.map((a) => (
            <option key={a} value={a}>
              {ageLabel(a)}
            </option>
          ))}
        </select>
        {age !== null && (
          <div className="flex gap-1" role="group" aria-label="Voor wie">
            {WHO.map((w) => (
              <button
                key={w.id}
                type="button"
                aria-pressed={who === w.id}
                onClick={() => pick(() => setWho(w.id))}
                className={`chip ${who === w.id ? "border-accent bg-accent text-white" : "hover:border-accent hover:text-accent"}`}
              >
                {w.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {age !== null && interests.length > 1 && (
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Interesse">
          <button type="button" aria-pressed={!activeInterest} onClick={() => pick(() => setInterest(null))} className={`chip shrink-0 ${!activeInterest ? "border-accent text-accent" : ""}`}>
            Alles
          </button>
          {interests.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={activeInterest === x.id}
              onClick={() => pick(() => setInterest(activeInterest === x.id ? null : x.id))}
              className={`chip shrink-0 ${activeInterest === x.id ? "border-accent text-accent" : "hover:border-accent hover:text-accent"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}

      {age !== null && (
        <>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {ideas.slice(0, shown).map((idea) => (
              <IdeaTile key={idea.name} idea={idea} taken={taken.has(idea.name.toLowerCase())} onAdd={onAdd} />
            ))}
          </ul>
          {ideas.length > shown && (
            <button type="button" className="btn btn-ghost btn-sm mt-2 w-full" onClick={() => setShown((n) => n + PAGE)}>
              <Plus className="h-3.5 w-3.5" /> Meer ideeën
            </button>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {bolSearch && (
              <a href={bolSearch} data-klik={`wenslijst-ideeen/${age}`} target="_blank" rel={REL_SHOP} className="btn btn-secondary btn-sm">
                Meer {age >= ADULT ? "cadeaus" : `voor ${ageLabel(age).toLowerCase()}`} bij bol <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {it && (
              <a href={it.url} data-klik={`leeftijd/${it.label}`} target="_blank" rel={REL_PLAIN} className="btn btn-secondary btn-sm" title={`Intertoys: speelgoed ${it.label}`}>
                Intertoys: {it.label} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {vvv?.daisycon && (
              <a href={shopHomeUrl(vvv)} data-klik="wenslijst-cadeaukaart" target="_blank" rel={REL_SHOP} className="btn btn-secondary btn-sm" title="Twijfel je? Een VVV-cadeaukaart is altijd goed">
                VVV Cadeaukaart <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-muted">Iets gezien bij Intertoys? Kopieer de link en plak hem hierboven bij &quot;Link uit een webshop&quot;.</p>
        </>
      )}
    </section>
  );
}

/** Eén idee: fotootje van het best passende bol-product, naam en de knop "Op lijst". */
function IdeaTile({ idea, taken, onAdd }: { idea: GiftIdea; taken: boolean; onAdd: (name: string, url: string | null) => Promise<boolean> }) {
  const enabled = bolTopEnabled();
  const [product, setProduct] = useState<Product | null | undefined>(enabled ? undefined : null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    setProduct(undefined);
    loadBolTop(idea.q).then((p) => alive && setProduct(p.find((x) => x.image) ?? p[0] ?? null));
    return () => {
      alive = false;
    };
  }, [idea.q, enabled]);

  const done = taken || added;
  const add = async () => {
    setBusy(true);
    if (await onAdd(idea.name, product?.url ?? null)) setAdded(true);
    setBusy(false);
  };

  const photo = "grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-sand-200 bg-white";
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-sand-200 p-1.5 pr-2">
      {product?.image ? (
        <a href={affiliateUrl(product.url, "bol")} data-klik={idea.q} target="_blank" rel={REL_SHOP} className={`${photo} transition hover:border-accent`} title={`Bekijk bij bol: ${product.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.image} alt={product.title} loading="lazy" decoding="async" width={56} height={56} className="h-full w-full object-contain p-0.5" />
        </a>
      ) : (
        <span className={`${photo} ${product === undefined ? "animate-pulse bg-sand-100" : "bg-sand-50"}`} aria-hidden>
          {product === null && <Gift className="h-5 w-5 text-sand-400" />}
        </span>
      )}
      <span className="min-w-0 flex-1 text-sm font-medium leading-snug">{idea.name}</span>
      <button
        type="button"
        onClick={add}
        disabled={done || busy}
        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${done ? "bg-sage/15 text-sage" : "bg-accent text-white hover:bg-accent-dark"}`}
        aria-label={done ? `${idea.name} staat op je lijst` : `${idea.name} op de lijst zetten`}
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : done ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        {done ? "Staat erop" : "Op lijst"}
      </button>
    </li>
  );
}
