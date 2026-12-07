/**
 * Heeft de bezoeker een budget ingevuld voor het feest dat nu op het scherm staat?
 * De budgetteller bewaart dat in deze browser (localStorage, "fp:budget:<sleutel>").
 * Dan stemmen we de bol-toppers af op de voordeligste goede producten.
 */
let mounted: boolean | null = null;

/** Door de budgetteller aangeroepen zodra hij het budget kent (of wijzigt). */
export function setBudgetActive(active: boolean) {
  mounted = active;
}

/** Sleutel van de budgetteller bij een pagina (zelfde sleutels als in BudgetCounter). */
export function budgetKeyForPath(pathname: string): string | null {
  const feest = pathname.match(/^\/feesten\/([^/]+)/);
  if (feest) return `feest:${decodeURIComponent(feest[1])}`;
  const plan = pathname.match(/^\/planning\/([^/]+)/);
  if (plan) return `planning:${decodeURIComponent(plan[1])}`;
  if (pathname.startsWith("/eigen-feest")) return "eigen-feest";
  return null;
}

export function hasBudgetHere(): boolean {
  if (mounted !== null) return mounted;
  try {
    const key = budgetKeyForPath(location.pathname);
    if (!key) return false;
    const raw = localStorage.getItem(`fp:budget:${key}`);
    return !!raw && typeof (JSON.parse(raw) as { budget?: unknown }).budget === "number";
  } catch {
    return false;
  }
}
