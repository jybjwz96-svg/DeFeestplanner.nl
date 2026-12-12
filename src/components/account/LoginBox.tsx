import Link from "@/components/SmartLink";

/**
 * Inloggen met Google. Een gewoon formulier (werkt ook zonder JavaScript).
 * Het nieuwsbrief-vinkje is vrijwillig en staat standaard UIT.
 */
export function LoginBox({ back = "/account", enabled }: { back?: string; enabled: boolean }) {
  if (!enabled) {
    return (
      <div className="rounded-2xl border border-sand-200 bg-sand-50 p-5 text-sm text-ink-soft">
        Inloggen wordt op dit moment klaargezet en kan binnenkort. Tot die tijd werkt alles gewoon zonder account.
      </div>
    );
  }
  return (
    <form action="/api/auth/google" method="get" className="space-y-4">
      <input type="hidden" name="terug" value={back} />
      <button type="submit" className="btn w-full justify-center gap-3 border border-sand-300 bg-white py-3 text-base font-semibold text-ink shadow-sm hover:border-ink">
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Inloggen met Google
      </button>
      <label className="flex items-start gap-3 rounded-2xl border border-sand-200 bg-white p-3 text-sm text-ink">
        <input type="checkbox" name="nieuwsbrief" value="1" className="mt-0.5 h-5 w-5 shrink-0 accent-accent" />
        <span>
          <span className="font-semibold">Ja, stuur me de maandelijkse nieuwsbrief</span> (vrijwillig)
          <span className="block text-ink-soft">Eén keer per maand feestideeën en handige tips. Afmelden kan altijd met één klik in je account.</span>
        </span>
      </label>
      <p className="text-xs leading-relaxed text-ink-muted">
        We krijgen van Google alleen je naam en e-mailadres. Door in te loggen ga je akkoord met de{" "}
        <Link href="/voorwaarden" className="underline">
          gebruiksvoorwaarden
        </Link>{" "}
        en lees je in de{" "}
        <Link href="/privacy" className="underline">
          privacyverklaring
        </Link>{" "}
        wat we bewaren.
      </p>
    </form>
  );
}
