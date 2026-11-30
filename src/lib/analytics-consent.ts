"use client";

import posthog from "posthog-js";

// The visitor's choice about the audience-measurement cookie (PostHog). PostHog starts
// opted out with no storage (instrumentation-client.ts) and keeps the choice itself;
// this module is the one place the site reads or changes it.

/** Fired when the choice changes, or when the visitor asks to see the banner again. */
export const CONSENT_EVENT = "escale:analytics-consent";

export type ConsentStatus = "granted" | "denied" | "pending";

/** "pending" also while PostHog is not set up (no key): then there is nothing to ask. */
export function analyticsEnabled() {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN && process.env.NEXT_PUBLIC_POSTHOG_HOST);
}

export function consentStatus(): ConsentStatus {
  if (!analyticsEnabled() || !posthog.__loaded) return "pending";
  return posthog.get_explicit_consent_status();
}

export function acceptAnalytics() {
  // PostHog then counts the page the visitor is on by itself (a "$pageview" after "$opt_in").
  posthog.opt_in_capturing();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));
}

export function refuseAnalytics() {
  posthog.opt_out_capturing();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));
}

/** The footer's "Gérer les cookies": shows the banner again. */
export function openConsentBanner() {
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { open: true } }));
}

/**
 * On sign-out: a new anonymous visitor for PostHog. reset() also forgets the consent,
 * so a visitor who had accepted is opted back in (without a new "$opt_in" event).
 */
export function resetAnalytics() {
  if (!analyticsEnabled() || !posthog.__loaded) return;
  const granted = posthog.get_explicit_consent_status() === "granted";
  posthog.reset();
  if (granted) posthog.opt_in_capturing({ captureEventName: false });
}
