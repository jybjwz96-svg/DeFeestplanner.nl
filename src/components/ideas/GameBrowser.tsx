"use client";

import { useState } from "react";
import { GAME_GROUPS, GAMES, type GameGroup, type GamePlace } from "@/data/games";
import { GameCard } from "./GameCard";

export function GameBrowser() {
  const [group, setGroup] = useState<GameGroup | "">("");
  const [place, setPlace] = useState<GamePlace | "">("");
  // Eerst een handvol tonen (minder scrollen op de telefoon); de rest met één tik.
  const [all, setAll] = useState(false);
  const STEP = 8;
  const list = GAMES.filter((g) => (!group || g.group === group || g.group === "iedereen") && (!place || g.place === place || g.place === "allebei"));

  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Voor wie">
          <button type="button" className={chip(group === "")} aria-pressed={group === ""} onClick={() => { setGroup(""); setAll(false); }}>
            Alle
          </button>
          {GAME_GROUPS.filter((g) => g.id !== "iedereen").map((g) => (
            <button key={g.id} type="button" className={chip(group === g.id)} aria-pressed={group === g.id} onClick={() => { setGroup(g.id); setAll(false); }}>
              {g.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Waar">
          {(["binnen", "buiten"] as const).map((p) => (
            <button key={p} type="button" className={chip(place === p)} aria-pressed={place === p} onClick={() => { setPlace(place === p ? "" : p); setAll(false); }}>
              {p === "binnen" ? "Binnen" : "Buiten"}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-muted">{list.length} spelletjes</p>
      <div className="mt-3 grid gap-5 md:grid-cols-2">
        {(all ? list : list.slice(0, STEP)).map((g) => (
          <GameCard key={g.id} g={g} />
        ))}
      </div>
      {!all && list.length > STEP && (
        <button type="button" onClick={() => setAll(true)} className="btn btn-secondary mt-5 w-full sm:w-auto">
          Toon alle {list.length} spelletjes
        </button>
      )}
    </div>
  );
}
