import { goTo, clearAdminCookie } from "@/lib/admin";

export async function POST() {
  await clearAdminCookie();
  return goTo("/beheer");
}
