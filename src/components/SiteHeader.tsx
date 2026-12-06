"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/feesten", label: "Feesten" },
  { href: "/eigen-feest", label: "Eigen feest maken" },
  { href: "/uitnodiging", label: "Uitnodiging" },
  { href: "/inspiratie", label: "Inspiratie" },
  { href: "/suggesties", label: "Suggesties" },
  { href: "/mijn-planning", label: "Mijn planning" },
];

/** Mobiel menu: twee groepen tegels, zodat alles in één scherm past. */
const MENU: { title: string; items: [string, string, string][] }[] = [
  { title: "Plannen", items: [["🎉", "/feesten", "Feest kiezen"], ["✨", "/eigen-feest", "Eigen feest"], ["💌", "/uitnodiging", "Uitnodiging"], ["📋", "/mijn-planning", "Mijn planning"]] },
  { title: "Ideeën", items: [["🎨", "/inspiratie", "Inspiratie"], ["🦖", "/kinderfeest-thema", "Kinderfeest-thema's"], ["🎀", "/cadeau-ideeen", "Cadeau-ideeën"], ["🥂", "/feestdagen-thuis", "Feestdagen thuis"], ["🍢", "/hapjes", "Hapjes"], ["🍹", "/cocktails", "Cocktails"], ["🎭", "/verkleden", "Verkleden"], ["📖", "/gidsen", "Gidsen"]] },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Via het logo naar home: altijd helemaal bovenaan beginnen (de sticky header liet de pagina anders iets te laag starten).
  const toTop = useRef(false);
  useEffect(() => {
    setOpen(false);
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

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/mijn-planning" && pathname.startsWith("/planning")));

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
        <nav aria-label="Hoofdnavigatie" className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition ${active(n.href) ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/feesten" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex">
            Start met plannen
          </Link>
          <button
            type="button"
            className="btn btn-ghost px-2.5 xl:hidden"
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
        <nav id="mobiel-menu" aria-label="Mobiele navigatie" className="container-page animate-fade-up pb-5 xl:hidden">
          <div className="max-h-[calc(100dvh-9rem)] space-y-4 overflow-y-auto">
            {MENU.map((g) => (
              <div key={g.title}>
                <p className="px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">{g.title}</p>
                <ul className="mt-2 grid grid-cols-2 gap-2">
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
              </div>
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
