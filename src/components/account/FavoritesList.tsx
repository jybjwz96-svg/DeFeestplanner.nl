"use client";

import { useState } from "react";
import Link from "@/components/SmartLink";
import { ArrowRight, Heart } from "lucide-react";
import type { Favorite } from "@/lib/db/account";

export function FavoritesList({ initial }: { initial: Favorite[] }) {
  const [favs, setFavs] = useState(initial);
  async function remove(f: Favorite) {
    setFavs((l) => l.filter((x) => x.path !== f.path));
    const r = await fetch("/api/account/favorieten", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ path: f.path, title: f.title, kind: f.kind, on: false }) }).catch(() => null);
    if (!r?.ok) setFavs((l) => [f, ...l]);
  }
  if (!favs.length)
    return (
      <div className="card p-6 text-center">
        <Heart className="mx-auto h-8 w-8 text-accent" />
        <p className="mt-3 font-semibold">Nog geen favorieten</p>
        <p className="mt-1 text-sm text-ink-soft">Tik op &lsquo;Bewaar&rsquo; bij een feest, kinderfeest-thema, feeststijl of gids. Dan vind je hem hier terug.</p>
        <Link href="/feesten" className="btn btn-primary mt-4">
          Bekijk de feesten
        </Link>
      </div>
    );
  const kinds = [...new Set(favs.map((f) => f.kind || "Overig"))];
  return (
    <div className="space-y-6">
      {kinds.map((k) => (
        <section key={k}>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{k}</h2>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {favs
              .filter((f) => (f.kind || "Overig") === k)
              .map((f) => (
                <li key={f.path} className="card flex items-center gap-2 p-3">
                  <Link href={f.path} className="flex min-w-0 flex-1 items-center gap-2 font-semibold hover:text-accent">
                    <span className="truncate">{f.title}</span> <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                  <button type="button" onClick={() => remove(f)} className="btn btn-ghost btn-sm px-2 text-accent" aria-label={`${f.title} uit favorieten halen`}>
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
