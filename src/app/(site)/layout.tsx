import Link from "next/link";
import { Suspense } from "react";
import { AccountDock } from "@/components/account-link";
import { CookieSettingsButton } from "@/components/cookie-banner";
import { SiteDock } from "@/components/site-nav";
import { SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/contact";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* The navigation: a glass dock floating at the top of every public page, at the
          bottom of the screen on phones (in reach of the thumb, above the home bar). */}
      <header className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:sticky md:top-0 md:bottom-auto md:pt-3 md:pb-0">
        <div className="pointer-events-auto">
          <Suspense fallback={<SiteDock accountHref="/connexion" />}>
            <AccountDock />
          </Suspense>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      {/* pb: room for the dock at the bottom of phone screens */}
      <footer className="border-t pb-20 md:pb-0">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <span>
            Escale · Orly &amp; Roissy-CDG · Assistance 24h/24 :{" "}
            <a href={SUPPORT_PHONE_HREF} className="text-foreground hover:underline">
              {SUPPORT_PHONE}
            </a>
          </span>
          <span>
            Projet de démonstration · marque fictive · Stripe en mode test ·{" "}
            <Link href="/confidentialite" className="hover:text-foreground hover:underline">
              Confidentialité
            </Link>{" "}
            ·{" "}
            <Link href="/conditions" className="hover:text-foreground hover:underline">
              Conditions
            </Link>{" "}
            · <CookieSettingsButton className="hover:text-foreground hover:underline" />
          </span>
        </div>
      </footer>
    </>
  );
}
