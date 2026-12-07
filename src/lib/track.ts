/**
 * Gebeurtenissen tellen in GoatCounter (zonder cookies en zonder persoonsgegevens), bijv. dat er
 * een planning of uitnodiging is gemaakt. Ze verschijnen op /beheer onder "Wat bezoekers maakten".
 * Nooit namen, datums of andere ingevulde gegevens meesturen: alleen het soort en het feesttype.
 */
export type MadeKind = "planning" | "uitnodiging" | "wenslijst" | "wie-neemt-wat-mee" | "aanmeldlijst";

export const MADE_LABELS: Record<MadeKind, string> = {
  planning: "Planning gemaakt",
  uitnodiging: "Uitnodiging gemaakt",
  wenslijst: "Wenslijst gemaakt",
  "wie-neemt-wat-mee": "Wie-neemt-wat-mee-lijst gemaakt",
  aanmeldlijst: "Aanmeldlijst gemaakt",
};

/** Pad zoals het in GoatCounter komt, bijv. "maak-planning/verjaardagsfeest". */
export function madePath(kind: MadeKind, detail?: string): string {
  const d = (detail ?? "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return d ? `maak-${kind}/${d}` : `maak-${kind}`;
}

type GoatCounter = { count?: (o: { path: string; title?: string; event?: boolean }) => void };

/** Tel dat er iets gemaakt is. Wacht kort als het telscript nog niet geladen is. */
export function trackMade(kind: MadeKind, detail?: string): void {
  if (typeof window === "undefined") return;
  const path = madePath(kind, detail);
  let tries = 0;
  const go = () => {
    const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
    if (gc?.count) gc.count({ path, title: MADE_LABELS[kind], event: true });
    else if (++tries < 20) window.setTimeout(go, 300);
  };
  go();
}
