import { THEME_GUIDES } from "@/data/shopGuides";

/** Een themaspul dat met ?thema=<slug> in de kinderfeest-checklist komt. */
export interface ThemePackItem {
  name: string;
  category: string;
}
export interface ThemePack {
  label: string;
  items: ThemePackItem[];
}

/** Welke checklistcategorie hoort bij een blok op de themapagina. */
export function categoryForSection(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("versiering")) return "decoratie";
  if (t.includes("tafel")) return "servies";
  if (t.includes("uitrusting")) return "praktisch";
  if (t.includes("spel") || t.includes("knutsel") || t.includes("slijm") || t.includes("sieraden") || t.includes("beauty")) return "spelletjes";
  return "entertainment";
}

/**
 * Per kinderfeest-thema de belangrijkste spullen: het eerste idee uit elk blok (maximaal 5).
 * Die komen als eigen regels in de checklist, met de naam van het thema erbij.
 */
export function buildThemePacks(): Record<string, ThemePack> {
  return Object.fromEntries(
    THEME_GUIDES.map((g) => [
      g.slug,
      {
        label: g.short,
        items: g.sections.slice(0, 5).flatMap((s) => (s.ideas[0] ? [{ name: s.ideas[0].name, category: categoryForSection(s.title) }] : [])),
      },
    ]),
  );
}
