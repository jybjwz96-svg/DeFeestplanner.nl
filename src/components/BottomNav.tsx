"use client";

import Link from "@/components/SmartLink";
import { usePathname } from "next/navigation";
import { ClipboardList, Home, PartyPopper, Search, UserRound } from "lucide-react";
import { openSearch } from "./SiteSearch";

const TABS = [
  { href: "/", label: "Home", Icon: Home, match: (p: string) => p === "/" },
  { href: "/feesten", label: "Plannen", Icon: PartyPopper, match: (p: string) => p.startsWith("/feesten") || p.startsWith("/eigen-feest") || p.startsWith("/welk-feest") },
  { href: "#zoeken", label: "Zoeken", Icon: Search, match: () => false },
  { href: "/mijn-planning", label: "Mijn feest", Icon: ClipboardList, match: (p: string) => p.startsWith("/mijn-planning") || p.startsWith("/planning") },
  { href: "/account", label: "Account", Icon: UserRound, match: (p: string) => p.startsWith("/account") || p.startsWith("/inloggen") },
];

/** Telefoon: vaste balk onderin, zoals in apps (Marktplaats, Facebook). Op de computer staat het menu bovenin. */
export function BottomNav() {
  const pathname = usePathname() ?? "/";
  // De feestpagina-maker heeft zelf een vaste knoppenbalk onderin.
  if (/^\/planning\/[^/]+\/feestpagina/.test(pathname)) return null;
  return (
    <nav aria-label="Snelmenu" className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          const cls = `flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${active ? "text-accent" : "text-ink-soft"}`;
          return (
            <li key={label}>
              {href === "#zoeken" ? (
                <button type="button" onClick={openSearch} className={cls}>
                  <Icon className="h-5 w-5" aria-hidden /> {label}
                </button>
              ) : (
                <Link href={href} className={cls} aria-current={active ? "page" : undefined}>
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} aria-hidden /> {label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
