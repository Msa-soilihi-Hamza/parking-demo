import { headers } from "next/headers";
import { connection } from "next/server";
import { SiteDock } from "@/components/site-nav";
import { auth } from "@/server/auth";

/**
 * The public pages' dock, its account icon leading to the right place: signed out, the
 * sign-in form (which links to the sign-up form); signed in, the customer's space.
 */
export async function AccountDock() {
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  return <SiteDock accountHref={session ? "/compte" : "/connexion"} />;
}
