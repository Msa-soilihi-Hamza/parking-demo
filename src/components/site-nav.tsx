"use client";

import { CalendarCheckIcon, HouseIcon, MoonIcon, SunIcon, UserRoundIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { DockItem, DockSeparator, GlassDock } from "@/components/ui/glass-dock";

/**
 * The public pages' navigation: one glass dock with the logo, home, booking,
 * the account and the light / dark switch.
 */
export function SiteDock({ accountHref }: { accountHref: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <GlassDock aria-label="Principale">
      <DockItem index={0} label="Escale, accueil" href="/">
        <svg
          viewBox="0 0 256 256"
          fill="currentColor"
          className="!size-7 rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/30"
          aria-hidden
        >
          <rect x="64" y="48" width="32" height="160" rx="10" />
          <rect x="64" y="48" width="128" height="32" rx="10" />
          <rect x="64" y="176" width="128" height="32" rx="10" />
          <circle cx="146" cy="128" r="27" />
        </svg>
      </DockItem>

      <DockSeparator />

      <DockItem index={1} label="Accueil" href="/">
        <HouseIcon />
      </DockItem>
      <DockItem
        index={2}
        label="Réserver"
        href="/reserver"
        text="Réserver"
        className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground dark:text-primary-foreground dark:hover:text-primary-foreground"
      >
        <CalendarCheckIcon />
      </DockItem>
      <DockItem index={3} label="Mon compte" href={accountHref}>
        <UserRoundIcon />
      </DockItem>

      <DockSeparator />

      <DockItem
        index={4}
        label="Mode clair ou sombre"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        {/* Chosen by CSS, so the server HTML is right before React knows the theme. */}
        <SunIcon className="dark:hidden" />
        <MoonIcon className="hidden dark:block" />
      </DockItem>
    </GlassDock>
  );
}
