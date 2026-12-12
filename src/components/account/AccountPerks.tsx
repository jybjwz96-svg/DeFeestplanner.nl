/** De voordelen van een (gratis, niet verplicht) account. Gebruikt op /inloggen, /account en in de planning. */
export const ACCOUNT_PERKS: { emoji: string; title: string; text: string }[] = [
  { emoji: "🏠", title: "Persoonlijk feestdashboard", text: "Je komende feesten, open taken en herinneringen in één overzicht, op elke telefoon." },
  { emoji: "📸", title: "Fotomuur met QR-code", text: "Gasten sturen foto's zonder app of account. Jij ziet alles in één album en downloadt het in één keer." },
  { emoji: "👋", title: "Samen plannen en chatten", text: "Nodig vrienden uit, plan samen een feest en overleg in de chat van dat feest." },
  { emoji: "🌐", title: "Eigen feestpagina", text: "Omslagfoto, programma, locatie en aftelklok op één mooie pagina om te delen." },
  { emoji: "⏰", title: "Herinneringen en agenda", text: "Stel zelf herinneringen in per feest en zet alles met één tik in je agenda." },
  { emoji: "🔁", title: "Feestarchief en herhalen", text: "Je feesten met cijfer, tips en herinneringen. Volgend jaar weer? Eén tik en alles staat klaar." },
  { emoji: "🎂", title: "Verjaardagen en cadeau-geheugen", text: "Wie is wanneer jarig, wat wil diegene en wat gaf je al." },
  { emoji: "🛍️", title: "Mijn verlanglijstje", text: "Bewaar producten met een hartje, per feest, en vink af wat je kocht." },
  { emoji: "💡", title: "Persoonlijke feestassistent", text: "Thema's, decoratie, spelletjes en wat je vergeten bent, op maat van jouw feest." },
  { emoji: "❤️", title: "Favorieten", text: "Bewaar feesten, thema's, stijlen en gidsen en vind ze altijd terug." },
  { emoji: "🙂", title: "Mijn profiel", text: "Je naam, plaatje, woonplaats en verjaardag. Jij kiest wat vrienden zien." },
  { emoji: "📊", title: "Feeststatistieken", text: "Hoeveel feesten, gasten en uitgaven: een leuk overzicht van alles wat je organiseerde." },
];

export function AccountPerks({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {ACCOUNT_PERKS.map((p) => (
        <li key={p.title} className="flex gap-3 rounded-2xl border border-sand-200 bg-white p-3">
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
