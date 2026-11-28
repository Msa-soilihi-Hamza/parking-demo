"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatEuros, PRICE_TIERS, quote } from "@/lib/pricing";
import { parisDay } from "@/lib/time";

export type SimulatorParking = { slug: string; code: string; label: string; dailyRateCents: number };

const MAX_DAYS = 30;
const TICKS = [1, 7, 14, 21, 30];
const DAY_MS = 24 * 3600_000;
// A fixed reference week, only to count whole days (no time change inside).
const REFERENCE_START = new Date("2026-01-05T08:00:00Z");

const percent = (days: number) => ((days - 1) / (MAX_DAYS - 1)) * 100;

/** The booking form, opened on this parking for this stay: from tomorrow 08:00 (Paris), `days` days. */
function stayHref(slug: string, days: number) {
  const [y, m, d] = parisDay(new Date()).split("-").map(Number);
  const at8 = (offset: number) => {
    const day = new Date(Date.UTC(y, m - 1, d + offset));
    return `${day.toISOString().slice(0, 10)}T08:00`;
  };
  return `/reserver?parking=${slug}&dropoffAt=${at8(1)}&returnAt=${at8(1 + days)}`;
}

/**
 * The landing page's price board, styled as a dashboard card: the stay length is a
 * bar at the top (a transparent range input lies on it, so it drags and takes the
 * keyboard), the two prices follow.
 */
export function PriceSimulator({ parkings }: { parkings: SimulatorParking[] }) {
  const [days, setDays] = useState(7);
  const discount = PRICE_TIERS.find((t) => days >= t.fromDay && days <= t.toDay)?.discount ?? 0;
  const filled = percent(days);

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 text-white shadow-2xl dark:bg-card dark:border-border">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
        <p className="text-sm font-medium">
          <span className="text-white/45">Tarifs</span>
          <span className="mx-2 text-white/30">/</span>
          Durée du séjour
        </p>
        <span className="rounded-md bg-primary px-2.5 py-1 font-mono text-xs font-semibold tabular-nums">
          {days} jour{days > 1 ? "s" : ""}
        </span>
      </div>

      {/* The bar, at the top of the card */}
      <div className="px-5 pt-6 pb-7 sm:px-7">
        <label htmlFor="stay-days" className="font-mono text-xs tracking-[0.18em] text-white/50 uppercase">
          Faites glisser pour choisir vos jours
        </label>
        <div className="group relative mt-4 h-8 rounded-sm focus-within:ring-2 focus-within:ring-primary/60 focus-within:ring-offset-4 focus-within:ring-offset-neutral-950">
          <div
            className="absolute inset-0 rounded-sm bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.14)_0_3px,transparent_3px_7px)]"
            aria-hidden
          />
          <div
            className="absolute inset-y-0 left-0 rounded-sm bg-primary transition-[width] duration-150"
            style={{ width: `max(${filled}%, 0.75rem)` }}
            aria-hidden
          />
          <input
            id="stay-days"
            type="range"
            min={1}
            max={MAX_DAYS}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-valuetext={`${days} jour${days > 1 ? "s" : ""}`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="relative mt-3 h-4 font-mono text-xs text-white/45 tabular-nums">
          {TICKS.map((tick, i) => (
            <span
              key={tick}
              className="absolute"
              style={
                i === 0
                  ? { left: 0 }
                  : i === TICKS.length - 1
                    ? { right: 0 }
                    : { left: `${percent(tick)}%`, transform: "translateX(-50%)" }
              }
            >
              {tick} j
            </span>
          ))}
        </div>
      </div>

      {/* The two prices */}
      <div className="grid gap-6 border-t border-white/10 px-5 py-6 sm:grid-cols-2 sm:px-7">
        {parkings.map((p, i) => {
          const price = quote(p.dailyRateCents, REFERENCE_START, new Date(REFERENCE_START.getTime() + days * DAY_MS));
          if (!price.ok) return null;
          return (
            <div key={p.slug} className={i % 2 === 1 ? "sm:text-right" : ""}>
              <p className="font-mono text-xs tracking-[0.18em] text-white/50 uppercase">
                <span className="text-primary">{p.code}</span> · {p.label}
              </p>
              <p className="mt-2 text-5xl font-semibold tracking-[-0.04em] tabular-nums sm:text-6xl">
                {formatEuros(price.totalCents)}
              </p>
              <p className="mt-2 text-sm text-white/55 tabular-nums">
                soit {formatEuros(Math.round(price.totalCents / days))} par jour
              </p>
              <Link
                href={stayHref(p.slug, days)}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90"
              >
                Réserver {days} jour{days > 1 ? "s" : ""} à {p.label} <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4 sm:px-7">
        <p className="font-mono text-xs tracking-[0.12em] text-white/50 uppercase">
          Navette aller-retour comprise · -20 % du 4e au 7e jour · -40 % dès le 8e
        </p>
        <span
          className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold uppercase ${
            discount > 0 ? "border-primary/60 bg-primary/15 text-white" : "border-white/20 text-white/60"
          }`}
        >
          {discount > 0 ? `-${discount * 100} % par jour` : "Plein tarif"}
        </span>
      </div>
    </div>
  );
}
