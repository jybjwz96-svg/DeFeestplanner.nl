import type { Category } from "@/lib/types";

export const CATEGORIES: Category[] = [
  { slug: "decoratie", name: "Decoratie", icon: "Sparkles", description: "Ballonnen, slingers, bloemen en tafelaankleding die de sfeer bepalen.", sortOrder: 1 },
  { slug: "verlichting", name: "Verlichting", icon: "Lightbulb", description: "Lichtsnoeren, lantaarns en kaarsen voor een warme sfeer, binnen en buiten.", sortOrder: 2 },
  { slug: "meubilair", name: "Meubilair", icon: "Armchair", description: "Tafels, stoelen, statafels en loungemeubilair.", sortOrder: 3 },
  { slug: "catering", name: "Catering", icon: "UtensilsCrossed", description: "Eten, hapjes, taart en alles voor de BBQ.", sortOrder: 4 },
  { slug: "servies", name: "Servies & bestek", icon: "Utensils", description: "Borden, bestek, glazen en servetten.", sortOrder: 5 },
  { slug: "dranken", name: "Dranken", icon: "Wine", description: "Frisdrank, bier, wijn, warme dranken en ijs.", sortOrder: 6 },
  { slug: "entertainment", name: "Entertainment", icon: "PartyPopper", description: "Fotowand, verkleedspullen en activiteiten.", sortOrder: 7 },
  { slug: "geluid", name: "Geluid & muziek", icon: "Music", description: "Speakers, DJ, microfoon en playlists.", sortOrder: 8 },
  { slug: "tenten", name: "Partytenten", icon: "Tent", description: "Partytenten en overkappingen tegen zon en regen.", sortOrder: 9 },
  { slug: "verwarming", name: "Verwarming", icon: "Flame", description: "Terrasverwarmers, vuurkorven en dekens.", sortOrder: 10 },
  { slug: "spelletjes", name: "Spelletjes", icon: "Dices", description: "Spellen en knutselwerk voor jong en oud.", sortOrder: 11 },
  { slug: "praktisch", name: "Praktische benodigdheden", icon: "Wrench", description: "Vuilniszakken, verlengsnoeren, EHBO en andere onmisbare zaken.", sortOrder: 12 },
];
