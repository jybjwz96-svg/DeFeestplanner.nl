import { Music } from "lucide-react";
import { musicFor, spotifyPlaylistUrl, spotifyUrl, youtubeUrl } from "@/data/music";

/** Knoppen naar een passende playlist op Spotify en YouTube. */
export function MusicLinks({ slug, name }: { slug: string; name: string }) {
  const m = musicFor(slug, name);
  return (
    <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sage-soft text-sage">
        <Music className="h-6 w-6" strokeWidth={1.7} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-semibold">Muziek bij je feest</h3>
        <p className="text-sm text-ink-soft">
          {m.playlist ? (
            <>
              Onze tip: de playlist <strong className="font-semibold text-ink">{m.playlist.title}</strong> op Spotify, vol {m.label}. Zet hem aan en je hoeft er de hele avond niet meer naar om te kijken.
            </>
          ) : (
            <>Kant-en-klare playlists met {m.label}. Zet hem aan en je hoeft er de hele avond niet meer naar om te kijken.</>
          )}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={m.playlist ? spotifyPlaylistUrl(m.playlist.id) : spotifyUrl(m.query)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
          {m.playlist ? "Open op Spotify" : "Spotify"}
        </a>
        <a href={youtubeUrl(m.query)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
          YouTube
        </a>
      </div>
    </div>
  );
}
