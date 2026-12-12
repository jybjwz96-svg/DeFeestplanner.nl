import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAccount, googleEnabled, safeBack } from "@/lib/auth";
import { AccountPerks, NotRequiredNote } from "@/components/account/AccountPerks";
import { LoginBox } from "@/components/account/LoginBox";

export const metadata: Metadata = {
  title: "Gratis account: fotomuur, verjaardagen en meer",
  description: "Maak gratis een account met Google en krijg een fotomuur met QR-code, feest herhalen, verjaardagskalender, cadeau-geheugen en favorieten. Niet verplicht.",
  alternates: { canonical: "/inloggen" },
};

const FOUT: Record<string, string> = {
  geannuleerd: "Inloggen is afgebroken. Probeer het gerust opnieuw.",
  verlopen: "Het inloggen duurde te lang. Probeer het opnieuw.",
  google: "Google gaf een foutmelding. Probeer het over een paar minuten opnieuw.",
  opslag: "Er ging iets mis bij het bewaren van je account. Probeer het opnieuw.",
  uit: "Inloggen is nog niet beschikbaar. Alles werkt ook zonder account.",
};

export default async function InloggenPage({ searchParams }: { searchParams: Promise<{ terug?: string; fout?: string; uitgelogd?: string }> }) {
  const q = await searchParams;
  const back = safeBack(q.terug);
  if (await currentAccount()) redirect(back);
  return (
    <div className="container-page max-w-5xl pt-8 pb-12 sm:pt-12">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          <p className="eyebrow">Gratis account</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Nog meer uit je feest halen</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Met een gratis account krijg je extra&apos;s die je nergens anders op de site vindt. En al je feesten, lijsten en foto&apos;s staan veilig op elke telefoon of computer waar je inlogt.
          </p>
          <NotRequiredNote className="mt-5" />
          <div className="mt-6">
            <AccountPerks compact />
          </div>
        </div>
        <aside className="card p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Inloggen of account maken</h2>
          <p className="mt-1 text-sm text-ink-soft">Eén tik met je Google-account. Geen wachtwoord nodig.</p>
          {q.uitgelogd && <p className="mt-3 rounded-xl bg-sand-100 px-3 py-2 text-sm">Je bent uitgelogd. Je feesten staan veilig in je account.</p>}
          {q.fout && FOUT[q.fout] && <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm font-medium text-accent-dark">{FOUT[q.fout]}</p>}
          <div className="mt-4">
            <LoginBox back={back} enabled={googleEnabled()} />
          </div>
        </aside>
      </div>
    </div>
  );
}
