import { THEME_GUIDES, SHOP_GUIDES, shopGuidePath } from "./shopGuides";
import { shopGuidePhoto } from "./shopGuidePhotos";
import { KIDS_THEME_META } from "./kidsThemeMeta";
import type { FinderTheme } from "@/components/kids/ThemeFinder";

/** Volgorde van de groepen in de filters. */
export const KIDS_GROUPS = ["Games en gaming", "Films en series", "Disney en Marvel", "Muziek en trends", "Avontuur", "Dieren en natuur", "Sprookjes en fantasie", "Sport en creatief"];

/** Populairste thema's, bovenaan de startpagina Kinderfeestjes. */
export const POPULAR_KIDS_THEMES = ["minecraft-feestje", "k-pop-feestje", "pokemon-feestje", "paw-patrol-feestje", "dino-feestje", "eenhoorn-feestje", "superheldenfeestje", "frozen-feestje"];

/** Alle kinderfeest-thema's als tegels voor de filter (gegevens die de browser nodig heeft). */
export function finderThemes(): FinderTheme[] {
  // Populairste thema's eerst, daarna de rest in de vaste volgorde.
  const rank = (slug: string) => (POPULAR_KIDS_THEMES.includes(slug) ? POPULAR_KIDS_THEMES.indexOf(slug) : 100);
  const sorted = [...THEME_GUIDES].sort((a, b) => rank(a.slug) - rank(b.slug));
  return sorted.flatMap((g) => {
    const m = KIDS_THEME_META[g.slug];
    if (!m) return [];
    const ph = shopGuidePhoto(g.slug, 400, 240);
    return [{ slug: g.slug, href: shopGuidePath(g), short: g.short, emoji: g.emoji, group: g.group, age: m.age, tags: m.tags, photo: ph }];
  });
}

export function finderGroups(): string[] {
  const used = new Set(THEME_GUIDES.map((g) => g.group));
  return [...KIDS_GROUPS.filter((g) => used.has(g)), ...[...used].filter((g) => !KIDS_GROUPS.includes(g))];
}

export const KIDS_COSTUME_GUIDES = () => SHOP_GUIDES.filter((g) => g.kind === "verkleden");
