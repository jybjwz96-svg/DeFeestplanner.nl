"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { isLoggedInHint } from "@/lib/loginHint";
import { Logo } from "./Logo";
import { PartyButton } from "./PartyButton";

/**
 * Navigatie in vijf hoofdgroepen. Elke bestaande pagina blijft bereikbaar.
 * Een groep zonder items (Feestkalender) is een gewone link.
 */
export interface NavGroup {
  id: string;
  label: string;
  emoji: string;
  /** Korte uitleg wat je in deze groep vindt (bovenaan het uitklapmenu). */
  hint: string;
  href?: string;
  /** [emoji, link, naam, korte uitleg] */
  items: [string, string, string, string][];
}
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "plannen",
    label: "Feest plannen",
    emoji: "🎉",
    hint: "Kies een feest en krijg meteen je checklist",
    items: [
      ["🎉", "/feesten", "Feest kiezen", "24 feesten met kant-en-klare checklist"],
      ["🧒", "/feesten/kinderfeest", "Kinderfeestje plannen", "Kies thema en leeftijd, krijg je checklist"],
      ["✨", "/eigen-feest", "Eigen feest maken", "Beschrijf je feest, wij maken de lijst"],
      ["📋", "/mijn-planning", "Mijn planning", "Je opgeslagen feesten terugvinden"],
      ["👤", "/account", "Mijn account", "Fotomuur, verjaardagen en favorieten"],
      ["💌", "/uitnodiging", "Uitnodiging", "Mooie uitnodiging om te delen"],
      ["🤔", "/welk-feest", "Welk feest past?", "Een paar vragen, wij geven advies"],
      ["📖", "/gidsen", "Gidsen", "Stappenplannen en tips"],
    ],
  },
  {
    id: "hulpmiddelen",
    label: "Feesthulpjes",
    emoji: "🧰",
    hint: "Handige rekenhulpen en lijstjes",
    items: [
      ["🧮", "/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?", "Eten, drinken en spullen per gast"],
      ["🙋", "/wie-neemt-wat-mee", "Wie neemt wat mee?", "Gasten kiezen wat ze meenemen"],
      ["🎁", "/wenslijst", "Wenslijst", "Cadeaulijst om te delen"],
      ["🎲", "/lootjes", "Lootjes trekken", "Online lootjes trekken"],
      ["🔢", "/bingo", "Feestbingo", "Bingokaarten om te printen"],
      ["✍️", "/teksten", "Hulp bij teksten", "Speeches, gedichten en kaartjes"],
      ["🙏", "/bedankkaartje", "Bedankkaartje", "Bedankje na het feest"],
      ["🎯", "/spelletjes", "Spelletjes", "Spellen voor jong en oud"],
    ],
  },
  {
    id: "shoppen",
    label: "Shoppen",
    emoji: "🛍️",
    hint: "Spullen, cadeaus en locaties vinden",
    items: [
      ["🔎", "/zoeken", "Zelf zoeken", "Zoek alles bij bol en Amazon"],
      ["🛍️", "/alles-voor-je-feest", "Alles voor je feest", "Alle spullen per categorie"],
      ["🏷️", "/aanbiedingen", "Shoppen per feest", "Boodschappen per soort feest"],
      ["🥂", "/feestdagen-thuis", "Feestdagen thuis", "Kerst, Pasen en meer thuis"],
      ["🎀", "/cadeau-ideeen", "Cadeau-ideeën", "Cadeaus voor elk feest"],
      ["🧁", "/traktaties", "Traktaties", "Traktaties voor school en werk"],
      ["🏠", "/locatie-huren", "Locatie of uitje", "Zaal, restaurant of uitje zoeken"],
    ],
  },
  {
    id: "inspiratie",
    label: "Inspiratie",
    emoji: "🎨",
    hint: "Ideeën voor sfeer, eten en verkleden",
    items: [
      ["🎨", "/inspiratie", "Stijlen en decoratie", "Kleuren, sfeer en versiering"],
      ["🎈", "/kinderfeestjes", "Kinderfeestjes", "Thema's, leeftijd en verkleden"],
      ["🦖", "/kinderfeest-thema", "Kinderfeest-thema's", "Minecraft, K-pop, dino en meer"],
      ["📸", "/suggesties", "Feestsuggesties", "Ideeën met foto's"],
      ["🍢", "/hapjes", "Hapjes", "Recepten en hoeveelheden"],
      ["🍹", "/cocktails", "Cocktails", "Met en zonder alcohol"],
      ["🎭", "/verkleden", "Verkleden", "Kostuums en ideeën"],
    ],
  },
  { id: "kalender", label: "Feestkalender", emoji: "📅", hint: "Alle feestdagen op een rij", href: "/feestkalender", items: [] },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/mijn-planning" && pathname.startsWith("/planning"));

/** In welke groep valt deze pagina? (voor het openklappen van het mobiele menu) */
export function groupForPath(pathname: string): string {
  for (const g of NAV_GROUPS) {
    if (g.href && isActive(pathname, g.href)) return g.id;
    if (g.items.some(([, href]) => isActive(pathname, href))) return g.id;
  }
  return "plannen";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** Desktop: welk uitklapmenu staat open. */
  const [drop, setDrop] = useState<string | null>(null);
  /** Mobiel: welke groep staat open. */
  const [mobileGroup, setMobileGroup] = useState("plannen");
  const navRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Mobiel: richting van de laatste wissel (voor het schuif-effect) en veeg-startpunt. */
  const [slideDir, setSlideDir] = useState<"links" | "rechts" | null>(null);
  const swipe = useRef<{ x: number; y: number; horizontal: boolean | null } | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  /** Mobiel: wissel naar een groep en schuif het bijbehorende tabje in beeld. */
  const showGroup = (id: string, dir: "links" | "rechts" | null = null) => {
    setSlideDir(dir);
    setMobileGroup(id);
    requestAnimationFrame(() => {
      tabsRef.current
        ?.querySelector<HTMLElement>(`[data-groep="${id}"]`)
        ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
  };
  /** Mobiel: naar links/rechts vegen over het hele menu = vorige/volgende groep. */
  const onSwipeStart = (e: TouchEvent) => {
    // De tabjesbalk zelf blijft gewoon zijwaarts schuiven.
    if (tabsRef.current?.contains(e.target as Node)) {
      swipe.current = null;
      return;
    }
    const t = e.touches[0];
    swipe.current = { x: t.clientX, y: t.clientY, horizontal: null };
  };
  const onSwipeMove = (e: TouchEvent) => {
    const s = swipe.current;
    if (!s || s.horizontal !== null) return;
    const dx = Math.abs(e.touches[0].clientX - s.x);
    const dy = Math.abs(e.touches[0].clientY - s.y);
    if (dx > 10 || dy > 10) s.horizontal = dx > dy * 1.3;
  };
  const onSwipeEnd = (e: TouchEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || !s.horizontal) return;
    const dx = e.changedTouches[0].clientX - s.x;
    if (Math.abs(dx) < 50) return;
    const groups = NAV_GROUPS.filter((g) => !g.href);
    const i = groups.findIndex((g) => g.id === mobileGroup);
    const next = groups[i + (dx < 0 ? 1 : -1)];
    if (next) showGroup(next.id, dx < 0 ? "links" : "rechts");
  };

  // Via het logo naar home: altijd helemaal bovenaan beginnen (de sticky header liet de pagina anders iets te laag starten).
  const toTop = useRef(false);
  useEffect(() => {
    setOpen(false);
    setDrop(null);
    if (toTop.current && pathname === "/") {
      toTop.current = false;
      window.scrollTo({ top: 0 });
    }
  }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Desktop-uitklapmenu sluiten bij klik ernaast of Escape.
  useEffect(() => {
    if (!drop) return;
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setDrop(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrop(null);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [drop]);

  const active = (href: string) => isActive(pathname, href);
  const groupActive = (g: NavGroup) => (g.href ? active(g.href) : g.items.some(([, href]) => active(href)));

  return (
    <header className={`no-print sticky top-0 z-40 transition ${scrolled || open ? "border-b border-sand-200 bg-sand-50/90 backdrop-blur-md" : "bg-transparent"}`}>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          scroll={false}
          aria-label="De Feestplanners – home"
          className="shrink-0"
          onClick={() => {
            // Al op de homepage? Dan terug naar boven. Anders na het laden bovenaan beginnen.
            if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
            else toTop.current = true;
          }}
        >
          <Logo />
        </Link>
        <nav ref={navRef} aria-label="Hoofdnavigatie" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV_GROUPS.map((g, gi) =>
            g.href ? (
              <Link
                key={g.id}
                href={g.href}
                title={g.hint}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${active(g.href) ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:bg-white/70 hover:text-ink"}`}
              >
                <span aria-hidden className="hidden xl:inline">{g.emoji}</span>
                {g.label}
              </Link>
            ) : (
              <div
                key={g.id}
                className="relative"
                // Op de computer klapt het menu al open als je er met de muis overheen gaat.
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  if (hoverTimer.current) clearTimeout(hoverTimer.current);
                  setDrop(g.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "mouse") return;
                  if (hoverTimer.current) clearTimeout(hoverTimer.current);
                  hoverTimer.current = setTimeout(() => setDrop((d) => (d === g.id ? null : d)), 180);
                }}
              >
                <button
                  type="button"
                  aria-expanded={drop === g.id}
                  aria-controls={`menu-${g.id}`}
                  onClick={() => setDrop((d) => (d === g.id ? null : g.id))}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${groupActive(g) || drop === g.id ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:bg-white/70 hover:text-ink"}`}
                >
                  <span aria-hidden className="hidden xl:inline">{g.emoji}</span>
                  {g.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${drop === g.id ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {drop === g.id && (
                  // pt-2 i.p.v. mt-2: zo blijft de muis "binnen" het menu op weg naar het paneel.
                  <div id={`menu-${g.id}`} className={`absolute top-full z-50 pt-2 ${gi >= 2 ? "right-0" : "left-0"}`}>
                    <div className="animate-fade-up w-[34rem] rounded-2xl border border-sand-200 bg-white p-3 shadow-lg">
                      <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">{g.hint}</p>
                      <ul className="grid grid-cols-2 gap-1">
                        {g.items.map(([emoji, href, label, desc]) => (
                          <li key={href}>
                            <Link
                              href={href}
                              className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${active(href) ? "bg-accent-soft/60" : "hover:bg-sand-100"}`}
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sand-100 text-lg" aria-hidden>
                                {emoji}
                              </span>
                              <span className="min-w-0">
                                <span className={`block text-sm font-semibold ${active(href) ? "text-accent" : "text-ink"}`}>{label}</span>
                                <span className="block text-xs leading-snug text-ink-soft">{desc}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ),
          )}
          <Link
            href="/mijn-planning"
            className={`ml-1 hidden whitespace-nowrap rounded-full border px-3.5 py-2 xl:inline-block text-sm font-semibold transition ${active("/mijn-planning") ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-300 text-ink hover:border-ink"}`}
          >
            <span aria-hidden className="hidden xl:inline">📋 </span>Mijn planning
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {/* Discolampje (een knipoog): in de kop, zodat hij nergens iets afdekt */}
          <PartyButton />
          <AccountLink active={active("/account")} />
          <Link href="/feesten" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex lg:hidden 2xl:inline-flex">
            Start met plannen
          </Link>
          <button
            type="button"
            className="btn btn-ghost px-2.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobiel-menu"
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            onClick={() => {
              if (!open) {
                setSlideDir(null);
                setMobileGroup(groupForPath(pathname));
              }
              setOpen((o) => !o);
            }}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {/* Telefoon en tablet: de menugroepen altijd in beeld (Joey: niet eerst op ☰ hoeven tikken). Tik = groep openklappen. */}
      <div ref={tabsRef} role="tablist" aria-label="Menu" className="container-page -mt-1 flex gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {NAV_GROUPS.map((g) =>
          g.href ? (
            <Link
              key={g.id}
              href={g.href}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-semibold ${active(g.href) ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-200 bg-white text-ink"}`}
            >
              <span aria-hidden>{g.emoji}</span> {g.label}
            </Link>
          ) : (
            <button
              key={g.id}
              type="button"
              role="tab"
              data-groep={g.id}
              aria-selected={open && mobileGroup === g.id}
              aria-controls="mobiel-menu"
              onClick={() => {
                if (open && mobileGroup === g.id) return setOpen(false);
                showGroup(g.id);
                setOpen(true);
              }}
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${
                open && mobileGroup === g.id ? "border-ink bg-ink text-white" : groupActive(g) ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-200 bg-white text-ink"
              }`}
            >
              <span aria-hidden>{g.emoji}</span> {g.label}
              <ChevronDown className={`h-3 w-3 opacity-60 transition ${open && mobileGroup === g.id ? "rotate-180" : ""}`} aria-hidden />
            </button>
          ),
        )}
      </div>
      {open && (
        <nav id="mobiel-menu" aria-label="Mobiele navigatie" className="container-page animate-fade-up pb-5 lg:hidden">
          <div
            className="max-h-[calc(100dvh-9rem)] overflow-y-auto overflow-x-hidden"
            onTouchStart={onSwipeStart}
            onTouchMove={onSwipeMove}
            onTouchEnd={onSwipeEnd}
          >
            {NAV_GROUPS.filter((g) => g.id === mobileGroup).map((g) => (
              <ul
                key={g.id}
                role="tabpanel"
                aria-label={g.label}
                className={`grid grid-cols-2 gap-2 ${slideDir === "links" ? "animate-menu-links" : slideDir === "rechts" ? "animate-menu-rechts" : ""}`}
              >
                {g.items.map(([emoji, href, label]) => (
                  <li key={href}>
                    <Link href={href} className={`flex h-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-sm font-semibold transition ${active(href) ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-200 bg-white text-ink hover:border-sand-400"}`}>
                      <span className="text-lg" aria-hidden>
                        {emoji}
                      </span>
                      <span className="leading-tight">{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
          <Link href="/feesten" className="btn btn-primary mt-3 w-full">
            Start met plannen
          </Link>
          <Link href="/account" className="mt-2 flex items-center justify-center gap-2 rounded-full border border-sand-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink">
            <UserRound className="h-4 w-4" /> Mijn account <span className="font-normal text-ink-muted">(niet verplicht)</span>
          </Link>
        </nav>
      )}
    </header>
  );
}

/** Accountknop in de kop. Ingelogd: gevuld rondje. Niet ingelogd: "Inloggen" (niet verplicht). */
function AccountLink({ active }: { active: boolean }) {
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => setLoggedIn(isLoggedInHint()), []);
  return (
    <Link
      href="/account"
      aria-label={loggedIn ? "Mijn account" : "Inloggen (niet verplicht)"}
      title={loggedIn ? "Mijn account" : "Inloggen (niet verplicht)"}
      className={`grid h-10 w-10 place-items-center rounded-full border transition ${active ? "border-accent text-accent" : loggedIn ? "border-transparent bg-accent-soft text-accent-dark" : "border-sand-300 text-ink hover:border-ink"}`}
    >
      <UserRound className="h-5 w-5" aria-hidden />
    </Link>
  );
}
