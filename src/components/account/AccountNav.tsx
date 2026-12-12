"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";

/** Menu van het account: grote, duidelijke knoppen met icoon. Op de telefoon veegbaar. */
export const ACCOUNT_SECTIONS: [string, string, string][] = [
  ["🏠", "/account", "Overzicht"],
  ["🙂", "/account/profiel", "Mijn profiel"],
  ["🎉", "/account/feesten", "Mijn feesten"],
  ["📸", "/account/fotomuur", "Fotomuur"],
  ["📅", "/account/agenda", "Agenda"],
  ["⏰", "/account/herinneringen", "Herinneringen"],
  ["🛍️", "/account/verlanglijst", "Verlanglijst"],
  ["🎂", "/account/mensen", "Mijn mensen"],
  ["❤️", "/account/favorieten", "Favorieten"],
  ["💡", "/account/assistent", "Feestassistent"],
  ["📊", "/account/statistieken", "Statistieken"],
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Mijn account" className="no-print -mx-4 mt-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <ul className="flex gap-1.5 sm:flex-wrap">
        {ACCOUNT_SECTIONS.map(([emoji, href, label]) => {
          const active = href === "/account" ? path === "/account" : path.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${active ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink hover:border-sand-400"}`}
              >
                <span aria-hidden>{emoji}</span> {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Kop van elke accountpagina: titel, korte uitleg en het accountmenu. */
export function AccountHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <header>
      <p className="eyebrow">Mijn account</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{title}</h1>
      {intro && <p className="mt-2 max-w-2xl text-ink-soft">{intro}</p>}
      <AccountNav />
    </header>
  );
}
