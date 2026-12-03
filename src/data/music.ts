/** Zoekopdrachten voor playlists per feest, voor de knoppen "Muziek bij je feest". */
export const PARTY_MUSIC: Record<string, { label: string; query: string }> = {
  zomerfeest: { label: "zomerse feesthits", query: "zomer feest hits" },
  verjaardagsfeest: { label: "verjaardagsfeest-hits", query: "verjaardag feest hits" },
  kinderfeest: { label: "kinderfeestliedjes", query: "kinderfeest liedjes" },
  themafeest: { label: "themafeestmuziek", query: "party hits" },
  winterfeest: { label: "winterse sfeermuziek", query: "winter sfeer muziek" },
  kerstfeest: { label: "kerstmuziek", query: "kerst hits" },
  bruiloft: { label: "bruiloftsmuziek", query: "bruiloft muziek" },
  babyshower: { label: "rustige feelgoodmuziek", query: "babyshower feelgood" },
  jubileumfeest: { label: "classics voor alle leeftijden", query: "classics hits 70s 80s 90s" },
  buurtfeest: { label: "meezingers", query: "nederlandse meezingers" },
  koningsdag: { label: "Koningsdag-hits", query: "koningsdag hits" },
  voetbalfeest: { label: "Oranje-liedjes", query: "oranje voetbal liedjes" },
  sinterklaas: { label: "sinterklaasliedjes", query: "sinterklaasliedjes" },
  carnaval: { label: "carnavalskrakers", query: "carnaval hits" },
  pasen: { label: "lentemuziek voor bij de brunch", query: "lente brunch muziek" },
  genderreveal: { label: "feelgoodmuziek", query: "feelgood hits" },
  vrijgezellenfeest: { label: "vrijgezellenhits", query: "vrijgezellenfeest hits" },
  afscheidsfeest: { label: "afscheidsliedjes", query: "afscheid feest muziek" },
  housewarming: { label: "borrelmuziek", query: "borrel muziek" },
  tienerfeest: { label: "de nieuwste hits", query: "top hits" },
  communie: { label: "rustige familiemuziek", query: "familie feest muziek" },
};

export function musicFor(slug: string, name = "") {
  return PARTY_MUSIC[slug] ?? { label: `muziek voor je ${name.toLowerCase() || "feest"}`, query: `${name || "feest"} muziek` };
}

export const spotifyUrl = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}/playlists`;
export const youtubeUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${q} playlist`)}`;
