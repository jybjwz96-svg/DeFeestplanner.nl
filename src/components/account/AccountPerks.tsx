/** De voordelen van een (gratis, niet verplicht) account. Gebruikt op /inloggen, /account en in de planning. */
export const ACCOUNT_PERKS: { emoji: string; title: string; text: string }[] = [
  { emoji: "📸", title: "Fotomuur met QR-code", text: "Gasten scannen de code en sturen hun foto's, zonder app of account. Jij ziet alles in één album en downloadt het in één keer." },
  { emoji: "🔁", title: "Feest herhalen", text: "Volgend jaar weer? Met één tik staat je hele feest klaar, met nieuwe datum en de leeftijd al opgehoogd." },
  { emoji: "⭐", title: "Terugblik", text: "Geef je feest een cijfer en noteer wat beter kan. Die tips staan vanzelf klaar als je het feest herhaalt." },
  { emoji: "🎂", title: "Verjaardagskalender", text: "Al je dierbaren op een rij: wie is er wanneer jarig en hoe oud wordt diegene. Met herinnering in je agenda." },
  { emoji: "🎁", title: "Cadeau-geheugen", text: "Noteer per persoon cadeau-ideeën, maten en wat je al gaf. Zo geef je nooit twee keer hetzelfde." },
  { emoji: "❤️", title: "Favorieten", text: "Bewaar feesten, thema's, stijlen en gidsen met een hartje en vind ze altijd terug." },
];

export function AccountPerks({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {ACCOUNT_PERKS.map((p) => (
        <li key={p.title} className="flex gap-3 rounded-2xl border border-sand-200 bg-white p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sand-100 text-xl" aria-hidden>
            {p.emoji}
          </span>
          <span>
            <span className="block font-semibold text-ink">{p.title}</span>
            <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{p.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Altijd zichtbaar bij inloggen: het is niet verplicht. */
export function NotRequiredNote({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-2xl bg-sage-soft px-4 py-3 text-sm font-medium text-sage ${className}`}>
      ✅ Inloggen is niet verplicht. Plannen, checklists, uitnodigingen en lijsten werken ook gewoon zonder account.
    </p>
  );
}
