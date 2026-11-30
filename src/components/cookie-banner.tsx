"use client";

import { CookieIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  acceptAnalytics,
  analyticsEnabled,
  CONSENT_EVENT,
  consentStatus,
  openConsentBanner,
  refuseAnalytics,
} from "@/lib/analytics-consent";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
};
// Nothing on the server: the choice lives in the visitor's browser.
const serverStatus = () => null;

/**
 * Asks once whether the site may measure its audience with PostHog (a cookie kept a
 * year). Refusing is as easy as accepting; the footer's "Gérer les cookies" reopens it.
 * On phones it sits above the navigation dock.
 */
export function CookieBanner() {
  const status = useSyncExternalStore(subscribe, consentStatus, serverStatus);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const onEvent = (event: Event) => setReopened(Boolean((event as CustomEvent).detail?.open));
    window.addEventListener(CONSENT_EVENT, onEvent);
    return () => window.removeEventListener(CONSENT_EVENT, onEvent);
  }, []);

  if (!analyticsEnabled() || status === null || (status !== "pending" && !reopened)) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-text"
      className="fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] z-50 rounded-2xl bg-neutral-950 p-5 text-white shadow-2xl ring-1 ring-white/10 md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md"
    >
      <p id="cookie-banner-title" className="flex items-center gap-2 font-bold">
        <CookieIcon className="size-4 text-red-400" aria-hidden /> Vos données, votre choix
      </p>
      <p id="cookie-banner-text" className="mt-2 text-sm leading-relaxed text-white/70">
        Avec votre accord, nous mesurons l&apos;audience du site avec PostHog (pages vues, clics) pour
        l&apos;améliorer. Le cookie se garde un an. Si vous refusez, rien n&apos;est déposé.{" "}
        <Link href="/confidentialite#cookies" className="font-medium text-white underline underline-offset-4">
          En savoir plus
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={refuseAnalytics}
          className="h-11 flex-1 rounded-full bg-white/10 text-sm font-semibold transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
        >
          Refuser
        </button>
        <button
          type="button"
          onClick={acceptAnalytics}
          className="h-11 flex-1 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none"
        >
          Accepter
        </button>
      </div>
    </div>
  );
}

/** The footer link that reopens the banner. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openConsentBanner} className={className}>
      Gérer les cookies
    </button>
  );
}
