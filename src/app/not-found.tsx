import Link from "@/components/SmartLink";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="font-display text-7xl font-semibold text-sand-300">404</p>
      <h1 className="mt-4 text-3xl font-semibold">Deze pagina kunnen we niet vinden</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">
        De link is misschien niet compleet, of de pagina, planning of lijst bestaat niet meer. Vraag bij een gedeelde link even om een nieuwe.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Naar home
        </Link>
        <Link href="/feesten" className="btn btn-secondary">
          Alle feesten
        </Link>
        <Link href="/mijn-planning" className="btn btn-secondary">
          Mijn planning
        </Link>
      </div>
    </div>
  );
}
