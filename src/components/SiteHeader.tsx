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
          aria-label="DeFeestplanners.nl – home"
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
          <ul className="grid gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={`block rounded-xl px-4 py-3 text-base font-medium ${active(n.href) ? "bg-white shadow-sm" : "text-ink-soft"}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/feesten" className="btn btn-primary mt-3 w-full">
            Start met plannen
          </Link>
        </nav>
      )}
    </header>
  );
}
