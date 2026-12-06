/** Direct zichtbaar zodra je op een link tikt, terwijl de volgende pagina laadt. */
export default function Loading() {
  return (
    <div className="container-page grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-ink-soft">
        <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-sand-200 border-t-accent" aria-hidden />
        <span className="text-sm">Even laden…</span>
      </div>
    </div>
  );
}
