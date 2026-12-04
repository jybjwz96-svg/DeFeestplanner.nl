import type { MetadataRoute } from "next";

/** Zodat de site als app op het beginscherm van een telefoon kan, met eigen naam en icoon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeFeestplanner.nl",
    short_name: "Feestplanner",
    description: "Plan elk feest van begin tot eind: checklist, takenlijst en ideeën.",
    start_url: "/",
    display: "standalone",
    background_color: "#fcfaf6",
    theme_color: "#c2643c",
    lang: "nl-NL",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
