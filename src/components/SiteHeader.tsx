"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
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
  href?: string;
  items: [string, string, string][];
}
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "plannen",
    label: "Feest plannen",
    emoji: "🎉",
    items: [
      ["🎉", "/feesten", "Feest kiezen"],
      ["✨", "/eigen-feest", "Eigen feest maken"],
      ["📋", "/mijn-planning", "Mijn planning"],
      ["💌", "/uitnodiging", "Uitnodiging"],
      ["🤔", "/welk-feest", "Welk feest past?"],
      ["📖", "/gidsen", "Gidsen"],
    ],
  },
  {
    id: "hulpmiddelen",
    label: "Hulpmiddelen",
    emoji: "🧰",
    items: [
      ["🧮", "/hoeveel-heb-ik-nodig", "Hoeveel heb ik nodig?"],
      ["🙋", "/wie-neemt-wat-mee", "Wie neemt wat mee?"],
      ["🎁", "/wenslijst", "Wenslijst"],
      ["🎲", "/lootjes", "Lootjes trekken"],
      ["🔢", "/bingo", "Feestbingo"],
      ["✍️", "/teksten", "Hulp bij teksten"],
      ["🙏", "/bedankkaartje", "Bedankkaartje"],
      ["🎯", "/spelletjes", "Spelletjes"],
    ],
  },
  {
    id: "shoppen",
    label: "Shoppen",
    emoji: "🛍️",
    items: [
      ["🛍️", "/alles-voor-je-feest", "Alles voor je feest"],
      ["🏷️", "/aanbiedingen", "Shoppen per feest"],
      ["🥂", "/feestdagen-thuis", "Feestdagen thuis"],
      ["🎀", "/cadeau-ideeen", "Cadeau-ideeën"],
      ["🧁", "/traktaties", "Traktaties"],
      ["🏠", "/locatie-huren", "Locatie of uitje"],
    ],
  },
  {
    id: "inspiratie",
    label: "Inspiratie",
    emoji: "🎨",
    items: [
      ["🎨", "/inspiratie", "Stijlen en decoratie"],
      ["🦖", "/kinderfeest-thema", "Kinderfeest-thema's"],
      ["📸", "/suggesties", "Feestsuggesties"],
      ["🍢", "/hapjes", "Hapjes"],
      ["🍹", "/cocktails", "Cocktails"],
      ["🎭", "/verkleden", "Verkleden"],
    ],
  },
  { id: "kalender", label: "Feestkalender", emoji: "📅", href: "/feestkalender", items: [] },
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
        <nav ref={navRef} aria-label="Hoofdnavigatie" className="hidden items-center gap-1 xl:flex">
          {NAV_GROUPS.map((g) =>
            g.href ? (
              <Link
                key={g.id}
                href={g.href}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition ${active(g.href) ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}
              >
                {g.label}
              </Link>
            ) : (
              <div key={g.id} className="relative">
                <button
                  type="button"
                  aria-expanded={drop === g.id}
                  aria-controls={`menu-${g.id}`}
                  onClick={() => setDrop((d) => (d === g.id ? null : g.id))}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition ${groupActive(g) || drop === g.id ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}
                >
                  {g.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${drop === g.id ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {drop === g.id && (
                  <ul id={`menu-${g.id}`} className="animate-fade-up absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-sand-200 bg-white p-2 shadow-lg">
                    {g.items.map(([emoji, href, label]) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${active(href) ? "bg-accent-soft/60 text-accent" : "text-ink hover:bg-sand-100"}`}
                        >
                          <span aria-hidden>{emoji}</span>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          )}
          <Link
            href="/mijn-planning"
            className={`ml-1 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm font-semibold transition ${active("/mijn-planning") ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-300 text-ink hover:border-ink"}`}
          >
            Mijn planning
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {/* Discolampje (een knipoog): in de kop, zodat hij nergens iets afdekt */}
          <PartyButton />
          <Link href="/feesten" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex">
            Start met plannen
          </Link>
          <button
            type="button"
            className="btn btn-ghost px-2.5 xl:hidden"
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
      {open && (
        <nav id="mobiel-menu" aria-label="Mobiele navigatie" className="container-page animate-fade-up pb-5 xl:hidden">
          <div
            className="max-h-[calc(100dvh-9rem)] overflow-y-auto overflow-x-hidden"
            onTouchStart={onSwipeStart}
            onTouchMove={onSwipeMove}
            onTouchEnd={onSwipeEnd}
          >
            <div ref={tabsRef} role="tablist" aria-label="Menugroepen" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {NAV_GROUPS.map((g) =>
                g.href ? (
                  <Link
                    key={g.id}
                    href={g.href}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-semibold ${active(g.href) ? "border-accent bg-accent-soft/60 text-accent" : "border-sand-200 bg-white text-ink"}`}
                  >
                    <span aria-hidden>{g.emoji}</span> {g.label}
                  </Link>
                ) : (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    data-groep={g.id}
                    aria-selected={mobileGroup === g.id}
                    onClick={() => showGroup(g.id)}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-semibold ${mobileGroup === g.id ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink"}`}
                  >
                    <span aria-hidden>{g.emoji}</span> {g.label}
                  </button>
                ),
              )}
            </div>
            {NAV_GROUPS.filter((g) => g.id === mobileGroup).map((g) => (
              <ul
                key={g.id}
                role="tabpanel"
                aria-label={g.label}
                className={`mt-3 grid grid-cols-2 gap-2 ${slideDir === "links" ? "animate-menu-links" : slideDir === "rechts" ? "animate-menu-rechts" : ""}`}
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
        </nav>
      )}
    </header>
  );
}
