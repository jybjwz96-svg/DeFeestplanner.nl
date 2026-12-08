/** Zoekopdrachten voor playlists per feest, voor de knoppen "Muziek bij je feest". */
/** playlist: bestaande Spotify-playlist (id + titel), gecontroleerd op 3 december 2026. */
export const PARTY_MUSIC: Record<string, { label: string; query: string; playlist?: { id: string; title: string } }> = {
  zomerfeest: { label: "zomerse feesthits", query: "zomer feest hits", playlist: { id: "0Z2OWUvb1TYbglOciU6s3Y", title: "Nederlandse Zomer Hits" } },
  verjaardagsfeest: { label: "verjaardagsfeest-hits", query: "verjaardag feest hits", playlist: { id: "6xBFtY9V2XqFHUGABRxhEy", title: "Party Hits" } },
  kinderfeest: { label: "kinderfeestliedjes", query: "kinderfeest liedjes", playlist: { id: "76F4xyu2ud6cYjTmz93NZJ", title: "Best of Muziek Voor Kinderen" } },
  themafeest: { label: "themafeestmuziek", query: "party hits", playlist: { id: "6xBFtY9V2XqFHUGABRxhEy", title: "Party Hits" } },
  winterfeest: { label: "winterse sfeermuziek", query: "winter sfeer muziek", playlist: { id: "37i9dQZF1DX64iwDddhmfW", title: "snow globe" } },
  "oud-en-nieuw": { label: "meezingers voor oudejaarsavond", query: "oud en nieuw meezingers", playlist: { id: "4vbxaQxJ5SY1d3VI6gxQwI", title: "Hollandse Meezingers" } },
  valentijn: { label: "romantische liefdesliedjes", query: "love songs", playlist: { id: "37i9dQZF1DX3Z99viCDp7Q", title: "Wedding Songs" } },
  kerstfeest: { label: "kerstmuziek", query: "kerst hits", playlist: { id: "74MCcW0dOTAVbshPVl3mUQ", title: "Kerst Hits Top 100" } },
  bruiloft: { label: "bruiloftsmuziek", query: "bruiloft muziek", playlist: { id: "37i9dQZF1DX3Z99viCDp7Q", title: "Wedding Songs" } },
  babyshower: { label: "rustige feelgoodmuziek", query: "babyshower feelgood", playlist: { id: "2tUhGmB8Vn6Fe8zRdvGBpE", title: "Happy Hits" } },
  jubileumfeest: { label: "classics voor alle leeftijden", query: "classics hits 70s 80s 90s", playlist: { id: "37i9dQZF1DX4UtSsGT1Sbe", title: "All Out 80s" } },
  buurtfeest: { label: "meezingers", query: "nederlandse meezingers", playlist: { id: "4vbxaQxJ5SY1d3VI6gxQwI", title: "Hollandse Meezingers" } },
  koningsdag: { label: "Koningsdag-hits", query: "koningsdag hits", playlist: { id: "1SlAib5BO2Bb90Auow2rOd", title: "538 Koningsdag" } },
  voetbalfeest: { label: "Oranje-liedjes", query: "oranje voetbal liedjes", playlist: { id: "2B29kTgjl8PJ7uzHlSVPuH", title: "De Hollandse Hits (Oranje)" } },
  sinterklaas: { label: "sinterklaasliedjes", query: "sinterklaasliedjes", playlist: { id: "1I7ZKCg9oGZaQw7OJqNxvO", title: "Sinterklaasliedjes" } },
  carnaval: { label: "carnavalskrakers", query: "carnaval hits", playlist: { id: "1sZcvoySOhfy5kTuo4aD2c", title: "Best of Carnaval" } },
  pasen: { label: "lentemuziek voor bij de brunch", query: "lente brunch muziek", playlist: { id: "2fDNSFUDJ7kQ16nr41Yn8x", title: "Brunch Music" } },
  genderreveal: { label: "feelgoodmuziek", query: "feelgood hits", playlist: { id: "2tUhGmB8Vn6Fe8zRdvGBpE", title: "Happy Hits" } },
  vrijgezellenfeest: { label: "vrijgezellenhits", query: "vrijgezellenfeest hits", playlist: { id: "6xBFtY9V2XqFHUGABRxhEy", title: "Party Hits" } },
  afscheidsfeest: { label: "afscheidsliedjes", query: "afscheid feest muziek", playlist: { id: "4X3roddivYChDzMwzpDrnH", title: "Nederlandse Danshits" } },
  borrelavond: { label: "borrelmuziek", query: "borrel muziek", playlist: { id: "2fDNSFUDJ7kQ16nr41Yn8x", title: "Brunch Music" } },
  housewarming: { label: "borrelmuziek", query: "borrel muziek", playlist: { id: "2fDNSFUDJ7kQ16nr41Yn8x", title: "Brunch Music" } },
  tienerfeest: { label: "de nieuwste hits", query: "top hits", playlist: { id: "37i9dQZF1DXcBWIGoYBM5M", title: "Today's Top Hits" } },
  communie: { label: "rustige familiemuziek", query: "familie feest muziek", playlist: { id: "2tUhGmB8Vn6Fe8zRdvGBpE", title: "Happy Hits" } },
};

export function musicFor(slug: string, name = ""): { label: string; query: string; playlist?: { id: string; title: string } } {
  return PARTY_MUSIC[slug] ?? { label: `muziek voor je ${name.toLowerCase() || "feest"}`, query: `${name || "feest"} muziek` };
}

export const spotifyUrl = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}/playlists`;
/** Directe link naar een playlist; opent op de telefoon in de Spotify-app. */
export const spotifyPlaylistUrl = (id: string) => `https://open.spotify.com/playlist/${id}`;
export const youtubeUrl = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${q} playlist`)}`;

/** Muziek per thema/sfeer (ids uit src/data/styles.ts). Zoekt passende playlists op Spotify. */
export const STYLE_MUSIC: Record<string, { label: string; query: string }> = {
  ibiza: { label: "Ibiza-lounge en deep house", query: "ibiza chill lounge" },
  bohemian: { label: "relaxte akoestische muziek", query: "boho acoustic chill" },
  tropical: { label: "tropische zomerhits", query: "tropical summer party" },
  modern: { label: "moderne hits", query: "top hits party" },
  klassiek: { label: "jazz en klassieke sfeermuziek", query: "dinner jazz classics" },
  industrieel: { label: "indie en electro", query: "indie electro party" },
  landelijk: { label: "folk en country", query: "folk country feelgood" },
  "goud-glamour": { label: "gala-jazz en swing", query: "gala swing jazz" },
  pastel: { label: "zachte feelgoodmuziek", query: "soft pop feelgood" },
  kleurrijk: { label: "vrolijke feesthits", query: "happy party hits" },
  scandinavisch: { label: "rustige hygge-muziek", query: "hygge cozy acoustic" },
  romantisch: { label: "romantische liedjes", query: "romantic love songs" },
  vintage: { label: "hits uit de jaren 50 en 60", query: "50s 60s hits" },
  botanisch: { label: "zomerse tuinmuziek", query: "garden party acoustic" },
  mediterraan: { label: "Italiaanse en Spaanse zomermuziek", query: "italian summer dinner" },
  disco: { label: "disco en 80s-hits", query: "disco 70s 80s party" },
  neon: { label: "dance- en 90s-hits", query: "90s dance hits" },
  "zwart-wit": { label: "chique lounge", query: "chic lounge cocktail" },
  winterwonderland: { label: "winterse sfeermuziek", query: "winter cozy christmas" },
  sprookje: { label: "Disney- en sprookjesliedjes", query: "disney songs" },
  avontuur: { label: "stoere avonturenmuziek", query: "adventure movie soundtrack" },
  oranje: { label: "Hollandse meezingers", query: "hollandse meezingers" },
};

export const styleMusic = (styleId: string) => STYLE_MUSIC[styleId] ?? null;
