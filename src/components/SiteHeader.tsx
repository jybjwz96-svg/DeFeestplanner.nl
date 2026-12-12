"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, UserRound, X } from "lucide-react";
import { isLoggedInHint } from "@/lib/loginHint";
import { Logo } from "./Logo";
import { PartyButton } from "./PartyButton";
import { openSearch } from "./SiteSearch";

import { NAV_GROUPS, type NavGroup } from "@/lib/nav";
export { NAV_GROUPS, type NavGroup };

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
  const navRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
          {/* Zoeken: op de computer een zoekveld-knop, op de telefoon een vergrootglas (en onderin de balk) */}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Zoeken"
            className="grid h-10 w-10 place-items-center rounded-full border border-sand-300 bg-white/80 text-ink transition hover:border-ink 2xl:flex 2xl:w-44 2xl:justify-start 2xl:gap-2 2xl:px-3.5 2xl:text-sm 2xl:text-ink-muted"
          >
            <Search className="h-[18px] w-[18px] shrink-0" aria-hidden />
            <span className="hidden 2xl:inline">Zoeken…</span>
          </button>
          <PartyButton />
          <span className="hidden lg:contents">
            <AccountLink active={active("/account")} />
          </span>
          <Link href="/feesten" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex lg:hidden">
            Start met plannen
          </Link>
          <button
            type="button"
            className="btn btn-ghost px-2.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobiel-menu"
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobiel-menu" aria-label="Mobiele navigatie" className="container-page animate-fade-up pb-5 lg:hidden">
          <div className="max-h-[calc(100dvh-10rem)] space-y-4 overflow-y-auto overflow-x-hidden pt-1">
            {NAV_GROUPS.map((g) => (
              <section key={g.id} aria-label={g.label}>
                {g.href ? (
                  <Link href={g.href} className="flex items-center gap-2.5 rounded-2xl border border-sand-200 bg-white px-3 py-2.5 text-sm font-semibold text-ink">
                    <span className="text-lg" aria-hidden>
                      {g.emoji}
                    </span>
                    {g.label}
                  </Link>
                ) : (
                  <>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      {g.emoji} {g.label}
                    </p>
                    <ul className="grid grid-cols-2 gap-2">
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
                  </>
                )}
              </section>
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
