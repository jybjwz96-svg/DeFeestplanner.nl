"use client";

import { Search } from "lucide-react";
import { openSearch } from "@/components/SiteSearch";

/** Grote zoekbalk bovenaan de homepage (zoals bij bol). Opent het zoekvenster. */
export function SearchPill() {
  return (
    <button
      type="button"
      onClick={openSearch}
      className="flex w-full items-center gap-3 rounded-full border border-sand-300 bg-white px-4 py-3.5 text-left text-base text-ink-muted shadow-sm transition hover:border-accent hover:shadow-md sm:max-w-xl"
    >
      <Search className="h-5 w-5 shrink-0 text-accent" aria-hidden />
      <span className="min-w-0 flex-1 truncate">Zoek een feest, thema of spullen</span>
    </button>
  );
}
