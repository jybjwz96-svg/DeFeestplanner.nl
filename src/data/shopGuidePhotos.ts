/** Sfeerfoto per cadeau- en themapagina (Unsplash, gratis licentie). */
export const SHOP_GUIDE_PHOTOS: Record<string, { id: string; alt: string }> = {
  "dino-feestje": { id: "1552337125-8cb858777cdf", alt: "Speelgoeddinosaurus op een bureau" },
  "eenhoorn-feestje": { id: "1555627144-0ebf745defd9", alt: "Eenhoornballonnen in pastelkleuren" },
  "piratenfeestje": { id: "1763363784076-b1a30c5335f0", alt: "Groep verkleed als piraten" },
  "prinsessenfeestje": { id: "1524083615948-77168224375a", alt: "Zilveren kroon" },
  "superheldenfeestje": { id: "1542000551557-3fd0ad0eb15f", alt: "Jongen met een groen masker" },
  "ruimte-feestje": { id: "1636819488537-a9b1ffb315ce", alt: "Speelgoedraket op een blauwe achtergrond" },
  "zeemeermin-feestje": { id: "1539781996425-68043f54d0c1", alt: "Zeemeerminkostuum aan het water" },
  "voetbal-kinderfeestje": { id: "1622659097509-4d56de14539e", alt: "Kinderen voetballen op een grasveld" },
  "jungle-safari-feestje": { id: "1772795242974-ea41aa3d0de5", alt: "Speelgoedleeuw met andere dieren" },
  "boerderij-feestje": { id: "1454179083322-198bb4daae41", alt: "Koeien op de boerderij" },
  "brandweer-feestje": { id: "1770231417745-9c7e8166520a", alt: "Rode speelgoedauto van de hulpdiensten" },
  "ridders-en-draken-feestje": { id: "1737991743588-b1db5e1bbcd2", alt: "Speelgoedridders naast elkaar" },
  "circus-feestje": { id: "1759193590377-49774e455d44", alt: "Rood-witte circustent" },
  "tovenaars-feestje": { id: "1498673394965-85cb14905c89", alt: "Handen met brandende sterretjes" },
  "disco-kinderfeestje": { id: "1560987617-6de57e3d0574", alt: "Glinsterende discoballen" },
  "wetenschap-feestje": { id: "1633828763399-e29f1cd3f4c1", alt: "Meisje in labjas met veiligheidsbril" },
  "bakfeestje": { id: "1486427944299-d1955d23e34d", alt: "Cupcakes met glazuur en sprinkles" },
  "sportdag-feestje": { id: "1706374503312-7a4a4c030d2d", alt: "Rij gouden medailles" },
  "cadeau-30-jaar": { id: "1770135005669-0094609c733e", alt: "Vrienden proosten op een feest" },
  "cadeau-40-jaar": { id: "1580657274234-7339717f4541", alt: "Champagne wordt in glazen geschonken" },
  "cadeau-abraham-sarah": { id: "1791600158462-ab9a93c248d4", alt: "Gouden ballonnen in de vorm van 50" },
  "cadeau-18-jaar": { id: "1758870041148-31d28fdf34d9", alt: "Verlicht cijfer 18 met ballonnen" },
  "cadeau-21-jaar": { id: "1689601535474-195d10eca664", alt: "Ballonnen met Happy Birthday" },
  "cadeau-60-jaar": { id: "1545696563-af8f6ec2295a", alt: "Kaarsjes op een verjaardagstaart aansteken" },
  "cadeau-kinderfeestje": { id: "1657804864154-7a95a5fc1d17", alt: "Stapel ingepakte cadeautjes" },
  "cadeau-eerste-verjaardag": { id: "1774041553363-91587c367692", alt: "Mandje met slinger en knuffelbeer" },
  "kraamcadeau": { id: "1635874714425-c342060a4c58", alt: "Kraamcadeau met babyspullen" },
  "cadeau-tiener": { id: "1505740106531-4243f3831c78", alt: "Zwarte draadloze koptelefoon" },
  "cadeau-communie": { id: "1592903297149-37fb25202dfa", alt: "Wit cadeaupapier met bloemen" },
  "huwelijkscadeau": { id: "1625552187571-7ee60ac43d2b", alt: "Handen geven een ingepakt cadeau" },
  "cadeau-huwelijksjubileum": { id: "1606800052052-a08af7148866", alt: "Twee gouden trouwringen" },
  "cadeau-vrijgezellenfeest": { id: "1517263904808-5dc91e3e7044", alt: "Verlichte discoballen" },
  "valentijnscadeau": { id: "1587052755556-89808205c097", alt: "Rode roos op een envelop" },
  "schoencadeautjes-sinterklaas": { id: "1788100829907-9afa8a48397d", alt: "Pepernoten in een mandje" },
  "kerstcadeau": { id: "1761295142589-8dc02f83a514", alt: "Cadeaus onder de kerstboom" },
  "moederdag-cadeau": { id: "1612460394261-531774bf9910", alt: "Boeket met roze en witte bloemen" },
  "vaderdag-cadeau": { id: "1542948843-bf19f4f535cf", alt: "Vader met kind bij zonsondergang" },
  "cadeau-geslaagd": { id: "1636231945376-3d40fdcbc462", alt: "Geslaagdenhoed met kwast" },
  "cadeau-pensioen": { id: "1473186578172-c141e6798cf4", alt: "Twee strandstoelen aan het water" },
  "housewarming-cadeau": { id: "1729838809728-48566c1ef0e9", alt: "Hand met een klein huisje" },
};

/** Unsplash-adres van de foto in de gevraagde breedte. */
export function shopGuidePhoto(slug: string, w = 1200): { src: string; alt: string } | null {
  const p = SHOP_GUIDE_PHOTOS[slug];
  return p ? { src: `https://images.unsplash.com/photo-${p.id}?auto=format&fit=crop&w=${w}&q=60`, alt: p.alt } : null;
}
