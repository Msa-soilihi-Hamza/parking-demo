"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import posthog from "posthog-js";
import { authClient } from "@/lib/auth-client";

/**
 * Light, dark or the system's choice, saved in localStorage. next-themes puts a small
 * script in the page that sets the `dark` class on <html> before the first paint.
 */
/**
 * Ties a signed-in visitor's PostHog events to their account id, so returning visits
 * count as one person. No e-mail or name leaves for PostHog: the id and role suffice.
 */
function PostHogIdentity() {
  const { data: session } = authClient.useSession();
  const userId = session?.user.id;
  const role = session?.user.role;

  useEffect(() => {
    if (!userId || !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || !process.env.NEXT_PUBLIC_POSTHOG_HOST) return;
    posthog.identify(userId, role ? { role } : {});
  }, [userId, role]);

  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      // The script only has to run once, from the server HTML. On the client React would
      // warn about a <script> tag, so it gets a type that is never executed there.
      scriptProps={{ type: typeof window === "undefined" ? "text/javascript" : "text/plain" }}
    >
      <PostHogIdentity />
      {children}
    </NextThemesProvider>
  );
}
