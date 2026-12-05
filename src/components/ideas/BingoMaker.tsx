"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer, Shuffle } from "lucide-react";
import { BINGO_THEMES, FREE, makeCards } from "@/lib/bingo";

export function BingoMaker() {
  const [themeId, setThemeId] = useState(BINGO_THEMES[0].id);
  const [count, setCount] = useState(10);
  const [title, setTitle] = useState("");
  const [seed, setSeed] = useState(1);
  useEffect(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  const theme = BINGO_THEMES.find((t) => t.id === themeId) ?? BINGO_THEMES[0];
  const cards = useMemo(() => makeCards(theme.words, count, seed), [theme, count, seed]);
  const heading = title.trim() || theme.name;

  return (
    <div>
      <div className="no-print card space-y-5 p-5 sm:p-7">
        <fieldset>
          <legend className="label">Kies een thema</legend>
          <div className="flex flex-wrap gap-2">
            {BINGO_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === themeId}
                onClick={() => setThemeId(t.id)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${t.id === themeId ? "border-ink bg-ink text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-400"}`}
              >
                {t.emoji} {t.name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-soft">{theme.howTo}</p>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="b-titel">
              Titel op de kaart <span className="font-normal text-ink-muted">(optioneel)</span>
            </label>
            <input id="b-titel" className="input" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} placeholder={theme.name} />
          </div>
          <div>
            <label className="label" htmlFor="b-aantal">
              Hoeveel kaarten?
            </label>
            <input
              id="b-aantal"
              type="number"
              min={1}
              max={40}
              className="input"
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Printen of opslaan als PDF
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSeed(Math.floor(Math.random() * 1e9))}>
            <Shuffle className="h-4 w-4" /> Andere kaarten
          </button>
        </div>
        <p className="text-xs text-ink-muted">Tip: kies bij het printen &lsquo;Opslaan als PDF&rsquo; om de kaarten te bewaren of door te sturen. Elke kaart is anders en komt groot op een eigen A4.</p>
      </div>

      <div className="bingo-sheet mt-8 grid gap-6 md:grid-cols-2">
        {cards.map((card, i) => (
          <section key={i} className="bingo-card card p-4 sm:p-5" aria-label={`Bingokaart ${i + 1}`}>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-semibold">
                {theme.emoji} {heading}
              </h2>
              <span className="text-xs text-ink-muted">Kaart {i + 1}</span>
            </div>
            <div className="mt-3 grid grid-cols-5 border-l border-t border-ink/40">
              {card.map((w, j) => (
                <div
                  key={j}
                  className={`flex aspect-square items-center justify-center border-b border-r border-ink/40 p-1 text-center leading-tight ${w === FREE ? "bg-accent-soft font-semibold text-accent-dark" : ""} ${w.length > 24 ? "text-[9px] sm:text-[10px]" : w.length > 12 ? "text-[10px] sm:text-xs" : "text-xs sm:text-sm"}`}
                >
                  {w}
                </div>
              ))}
            </div>
            <p className="mt-2 text-center text-[10px] text-ink-muted">Gemaakt met DeFeestplanners.nl</p>
          </section>
        ))}
        <section className="bingo-card card p-4 sm:p-5 md:col-span-2" aria-label="Lijst voor de spelleider">
          <h2 className="font-display text-xl font-semibold">Lijst voor de spelleider</h2>
          <p className="text-xs text-ink-muted">Knip de woorden uit en trek ze uit een kom, of streep ze hier af als je ze voorleest.</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
            {theme.words.map((w) => (
              <li key={w} className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-sm border border-ink/40" /> {w}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
