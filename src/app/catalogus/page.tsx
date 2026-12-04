import { permanentRedirect } from "next/navigation";

/** De artikelencatalogus is weg; oude links gaan naar "Alles voor je feest". */
export default function CatalogusPage() {
  permanentRedirect("/alles-voor-je-feest");
}
