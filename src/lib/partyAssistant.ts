import type { Article, PartyType } from "./types";
import { STYLES } from "@/data/styles";
import { THEME_GUIDES, shopGuidePath } from "@/data/shopGuides";
import { KIDS_THEME_META } from "@/data/kidsThemeMeta";
import { gamesForParty } from "@/data/games";
import { snacksForParty } from "@/data/snacks";
import { drinksForParty } from "@/data/cocktails";

/**
 * Persoonlijke feestassistent (alleen met account). Werkt zonder AI en zonder kosten:
 * combineert het feest, eerdere feesten, terugblikken en favorieten met de ideeën die al op de site staan.
 * Alles linkt naar bestaande pagina's of zet een artikel met één tik op je checklist.
 */
export interface AssistantInput {
  plan: { id: string; name: string; partyType: string | null; style: string; guests: number; articleSlugs: string[] };
  party: PartyType | null;
  articles: Map<string, Article>;
  /** Eerdere feesten van dezelfde soort, met tips uit de terugblik. */
  past: { id: string; name: string; partyType: string | null; style: string; rating: number | null; better: string }[];
  favoritePaths: string[];
}

export interface Idea {
  emoji: string;
  title: string;
  text: string;
  href?: string;
  /** Artikel dat met één tik op de checklist kan. */
  addArticle?: string;
}

export interface AssistantResult {
  themes: Idea[];
  decoration: Idea[];
  activities: Idea[];
  food: Idea[];
  forgotten: Idea[];
  fromPast: Idea[];
}

/** Leeftijd uit de naam van het feest halen: "Sem wordt 6", "Lisa 7 jaar". */
export function ageFromName(name: string): number | null {
  const m = /\b(?:wordt|word|is)\s+(\d{1,2})\b/i.exec(name) ?? /\b(\d{1,2})\s*(?:jaar|jarig)\b/i.exec(name);
  const n = m ? Number(m[1]) : NaN;
  return Number.isInteger(n) && n >= 1 && n <= 99 ? n : null;
}

const KIDS = new Set(["kinderfeest", "tienerfeest"]);

export function assistantIdeas(input: AssistantInput): AssistantResult {
  const { plan, party, articles, past, favoritePaths } = input;
  const has = new Set(plan.articleSlugs);
  const favs = new Set(favoritePaths);
  const slug = plan.partyType ?? "";

  // 1. Thema's: kinderfeest op leeftijd, anders passende feeststijlen (favorieten eerst)
  const themes: Idea[] = [];
  if (KIDS.has(slug)) {
    const age = ageFromName(plan.name);
    const list = THEME_GUIDES.filter((t) => {
      const m = KIDS_THEME_META[t.slug];
      if (!m) return false;
      return age === null ? true : m.age[0] <= age && m.age[1] >= age;
    });
    const ranked = [...list].sort((a, b) => Number(favs.has(shopGuidePath(b))) - Number(favs.has(shopGuidePath(a))));
    for (const t of ranked.slice(0, 6))
      themes.push({ emoji: t.emoji, title: t.short, text: favs.has(shopGuidePath(t)) ? "Staat in je favorieten" : age ? `Past bij ${age} jaar` : t.group, href: shopGuidePath(t) });
  } else {
    const pastStyles = past.map((p) => p.style).filter(Boolean);
    const ids = [...new Set([...(party?.styles ?? []), ...pastStyles])].filter((id) => id !== plan.style);
    const ranked = ids.sort((a, b) => Number(favs.has(`/inspiratie/${b}`)) - Number(favs.has(`/inspiratie/${a}`)));
    for (const id of ranked.slice(0, 6)) {
      const s = STYLES.find((x) => x.id === id);
      if (!s) continue;
      themes.push({ emoji: "🎨", title: s.name, text: favs.has(`/inspiratie/${id}`) ? "Staat in je favorieten" : pastStyles.includes(id) ? "Gebruikte je eerder" : s.tagline, href: `/inspiratie/${id}` });
    }
  }

  // 2. Decoratie: artikelen van de gekozen (of eerste passende) stijl die nog niet op de lijst staan
  const style = STYLES.find((s) => s.id === plan.style) ?? STYLES.find((s) => s.id === party?.styles[0]);
  const decoration: Idea[] = (style?.articles ?? [])
    .filter((a) => !has.has(a) && articles.has(a))
    .slice(0, 6)
    .map((a) => ({ emoji: "✨", title: articles.get(a)!.name, text: `Past bij stijl ${style!.name}`, addArticle: a }));

  // 3. Activiteiten en 4. eten & drinken (bestaande ideeën bij dit soort feest)
  const activities: Idea[] = slug ? gamesForParty(slug, 4).map((g) => ({ emoji: g.emoji, title: g.name, text: g.how.slice(0, 110) + (g.how.length > 110 ? "…" : ""), href: "/spelletjes" })) : [];
  const food: Idea[] = slug
    ? [
        ...snacksForParty(slug, 3).map((s) => ({ emoji: s.emoji, title: s.name, text: "Hapje dat goed past", href: "/hapjes" })),
        ...(() => {
          const d = drinksForParty(slug);
          return [...d.mocktails, ...d.cocktails].slice(0, 2).map((c) => ({ emoji: c.alcoholFree ? "🧃" : "🍹", title: c.name, text: c.tagline, href: "/cocktails" }));
        })(),
      ]
    : [];

  // 5. Vergeten? Belangrijke spullen voor dit feest die niet op je lijst staan
  const forgotten: Idea[] = (party?.items ?? [])
    .filter((i) => i.priority === "essentieel" && !has.has(i.article) && articles.has(i.article))
    .slice(0, 6)
    .map((i) => ({ emoji: "📌", title: articles.get(i.article)!.name, text: "Hoort bij bijna elk feest van deze soort", addArticle: i.article }));

  // 6. Op basis van eerdere feesten
  const fromPast: Idea[] = past
    .filter((p) => p.id !== plan.id && (!slug || p.partyType === slug))
    .slice(0, 3)
    .flatMap((p) => {
      const out: Idea[] = [];
      if (p.better) out.push({ emoji: "💡", title: `Tip van ${p.name}`, text: p.better.slice(0, 160), href: `/planning/${p.id}` });
      else if (p.rating && p.rating >= 8) out.push({ emoji: "⭐", title: `${p.name} kreeg een ${p.rating}`, text: "Kijk wat je toen deed en neem het mee.", href: `/planning/${p.id}` });
      return out;
    });

  return { themes, decoration, activities, food, forgotten, fromPast };
}
