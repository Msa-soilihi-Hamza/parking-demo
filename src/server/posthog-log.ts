import { after } from "next/server";
import { posthogLogger, posthogLoggerProvider, SeverityNumber } from "../../instrumentation";

/**
 * A business event from the server, as a PostHog log (no personal data in `attributes`).
 * The exporter sends logs in batches: on Vercel the function may stop before the batch
 * leaves, so the batch is flushed once the response is sent.
 */
export function logToPostHog(body: string, attributes: Record<string, string | number | boolean | null>) {
  if (!posthogLogger) return;
  posthogLogger.emit({ body, severityNumber: SeverityNumber.INFO, attributes });
  const flush = () => posthogLoggerProvider?.forceFlush().catch((error) => console.error("PostHog log flush failed", error));
  try {
    after(flush);
  } catch {
    // Outside a request (a script): flush now.
    void flush();
  }
}
