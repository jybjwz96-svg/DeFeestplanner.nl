import type { MetadataRoute } from "next";

/** Zodat de site als app op het beginscherm van een telefoon kan, met eigen naam en icoon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeFeestplanners.nl",
    short_name: "Feestplanners",
    description: "Plan elk feest van begin tot eind: checklist, takenlijst en ideeën.",
    id: "/",
    start_url: "/?utm_source=app",
    scope: "/",
    display: "standalone",
    background_color: "#fcfaf6",
    theme_color: "#c2643c",
    lang: "nl-NL",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/app-icoon/192.png", sizes: "192x192", type: "image/png" },
      { src: "/app-icoon/512.png", sizes: "512x512", type: "image/png" },
      { src: "/app-icoon/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
