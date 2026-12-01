import { redirect } from "next/navigation";

/** De losse configurator is opgegaan in de feestpagina zelf; oude links blijven werken. */
export default async function PlannenPage({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/feesten/${(await params).slug}#instellingen`);
}
