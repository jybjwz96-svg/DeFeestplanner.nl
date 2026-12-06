/**
 * "Nu nodig": een klein winkeltje op de homepage dat meebeweegt met het seizoen.
 * Alleen zoekopdrachten naar bol en Amazon (partnerlinks), geen prijzen.
 */
import type { Gear } from "@/lib/gear";

export interface SeasonShop {
  id: string;
  title: string;
  emoji: string;
  /** Van [maand, dag] t/m [maand, dag], maand 1-12. */
  from: [number, number];
  to: [number, number];
  href: string;
  items: Gear[];
}

export const SEASON_SHOPS: SeasonShop[] = [
  { id: "sinterklaas", title: "Voor Sinterklaas", emoji: "🎁", from: [11, 1], to: [12, 5], href: "/feesten/sinterklaas", items: [{ name: "Surprise-knutselspullen", search: "surprise maken knutselen" }, { name: "Sinterklaas-versiering", search: "sinterklaas versiering" }, { name: "Schoencadeautjes", search: "schoencadeautjes" }, { name: "Dobbelspel", search: "sinterklaas dobbelspel" }] },
  { id: "kerst", title: "Voor kerst en oud en nieuw", emoji: "🎄", from: [12, 6], to: [12, 31], href: "/feestdagen-thuis", items: [{ name: "Kersttafel-decoratie", search: "kerst tafeldecoratie" }, { name: "Confettikanonnen", search: "confettikanon" }, { name: "Oud en nieuw-feestpakket", search: "oud en nieuw feestpakket" }, { name: "Champagneglazen", search: "champagneglazen" }] },
  { id: "valentijn", title: "Voor Valentijn", emoji: "💝", from: [1, 1], to: [2, 14], href: "/feestdagen-thuis/valentijnsdag-thuis", items: [{ name: "Valentijn-decoratie", search: "valentijn decoratie" }, { name: "Rozenblaadjes", search: "rozenblaadjes" }, { name: "LED-kaarsjes", search: "led kaarsjes" }, { name: "Valentijnscadeau", search: "valentijnscadeau" }] },
  { id: "carnaval", title: "Voor carnaval", emoji: "🎭", from: [2, 15], to: [3, 5], href: "/feesten/carnaval", items: [{ name: "Carnavalskleding", search: "carnavalskleding" }, { name: "Schmink", search: "schmink set" }, { name: "Toeters en confetti", search: "toeters" }, { name: "Pruiken", search: "carnaval pruik" }] },
  { id: "pasen", title: "Voor Pasen", emoji: "🐣", from: [3, 6], to: [4, 20], href: "/feesten/pasen", items: [{ name: "Paasdecoratie", search: "paasdecoratie" }, { name: "Eieren om te verven", search: "paaseieren verven" }, { name: "Paasmandjes", search: "paasmandje" }, { name: "Paastafel", search: "paas tafeldecoratie" }] },
  { id: "koningsdag", title: "Voor Koningsdag", emoji: "👑", from: [4, 21], to: [4, 27], href: "/feesten/koningsdag", items: [{ name: "Oranje versiering", search: "oranje versiering" }, { name: "Oranje accessoires", search: "oranje accessoires" }, { name: "Oudhollandse spellen", search: "oudhollandse spellen" }, { name: "Vrijmarktkleed", search: "picknickkleed" }] },
  { id: "zomer", title: "Voor de zomer", emoji: "☀️", from: [4, 28], to: [8, 31], href: "/feesten/zomerfeest", items: [{ name: "Lichtsnoer voor buiten", search: "lichtsnoer buiten" }, { name: "Partytent", search: "partytent" }, { name: "Barbecue-accessoires", search: "bbq accessoires set" }, { name: "Waterspeelgoed", search: "waterspeelgoed" }] },
  { id: "najaar", title: "Voor het najaar", emoji: "🍂", from: [9, 1], to: [9, 30], href: "/feesten/verjaardagsfeest", items: [{ name: "Herfstdecoratie", search: "herfstdecoratie" }, { name: "Gezelschapsspellen", search: "gezelschapsspel volwassenen" }, { name: "Fondueset", search: "fondueset" }, { name: "Plaids", search: "plaid" }] },
  { id: "halloween", title: "Voor Halloween", emoji: "🎃", from: [10, 1], to: [10, 31], href: "/feesten/themafeest", items: [{ name: "Halloween-decoratie", search: "halloween decoratie" }, { name: "Halloweenkostuums", search: "halloween kostuum" }, { name: "Nepspinnenweb", search: "nep spinnenweb" }, { name: "Pompoen-snijset", search: "pompoen snijset" }] },
];

const key = (m: number, d: number) => m * 100 + d;

/** Het winkeltje dat bij vandaag hoort. */
export function seasonShopFor(today: Date): SeasonShop {
  const t = key(today.getMonth() + 1, today.getDate());
  return SEASON_SHOPS.find((s) => key(...s.from) <= t && t <= key(...s.to)) ?? SEASON_SHOPS[SEASON_SHOPS.length - 1];
}
