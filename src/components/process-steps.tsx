"use client";

import { ArrowRightIcon, CalendarDaysIcon, LuggageIcon, MapPinIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import heroParking from "../../public/images/hero-parking.jpg";

/**
 * The landing page's "how it works": the steps listed on the left, the car park framed
 * in the middle with what the customer sees at that step, the step's words on the right.
 * A red bar fills under the current step, then the next one shows; a click picks a step.
 */

const STEPS = [
  {
    title: "Réservez",
    heading: "Choisissez vos dates",
    text: "Votre parking, vos jours de départ et de retour : le prix total s'affiche avant le paiement. La réduction selon la durée s'applique toute seule.",
    pill: "Navette aller-retour comprise",
  },
  {
    title: "Déposez",
    heading: "Garez-vous, on prend vos bagages",
    text: "À l'accueil, on scanne votre QR code et on note votre place. Le chauffeur charge vos bagages, vous dépose devant votre terminal et vous aide à les décharger.",
    pill: "Aide aux bagages au départ",
  },
  {
    title: "Voyagez",
    heading: "Votre voiture reste surveillée",
    text: "Site clôturé, caméras et équipe sur place, jour et nuit. La place et l'heure du dépôt restent dans votre réservation.",
    pill: "Équipe sur place 24h/24",
  },
  {
    title: "Rentrez",
    heading: "La navette vient vous chercher",
    text: "Bagages en main, appuyez sur « J'ai mes bagages ». La navette vient au terminal, le chauffeur charge vos bagages et vous ramène à votre voiture.",
    pill: "Aide aux bagages au retour",
  },
];

const STEP_MS = 6000;

export function ProcessSteps() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const step = STEPS[active];

  // The red bar under the current step is the timer: it fills, then the next step shows.
  // A click shows that step and the bar starts again from there. Nothing turns on its own
  // when the visitor reduces motion.
  useEffect(() => {
    const el = bar.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fill = el.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: STEP_MS,
      easing: "linear",
      fill: "forwards",
    });
    fill.onfinish = () => setActive((i) => (i + 1) % STEPS.length);
    return () => fill.cancel();
  }, [active, run]);

  const pick = (i: number) => {
    setActive(i);
    setRun((r) => r + 1);
  };

  return (
    <div className="mt-10 grid gap-6 rounded-[2rem] bg-neutral-950 px-5 py-6 text-white sm:px-8 sm:py-8 lg:grid-cols-[10rem_minmax(0,24rem)_14rem] lg:items-center lg:justify-between lg:gap-8 lg:px-10 lg:py-8 dark:bg-card">
      {/* The steps */}
      <div role="tablist" aria-label="Les étapes" className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:gap-0 lg:border-t lg:border-white/10">
        {STEPS.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            id={`step-tab-${i}`}
            aria-selected={i === active}
            aria-controls="step-panel"
            onClick={() => pick(i)}
            className={`relative flex shrink-0 items-center justify-between gap-4 overflow-hidden rounded-full px-4 py-2 text-sm font-medium transition-colors lg:rounded-none lg:border-b lg:border-white/10 lg:px-1 lg:py-3 ${
              i === active ? "bg-white/10 text-white lg:bg-transparent" : "text-white/45 hover:text-white/80"
            }`}
          >
            {i === active && (
              <span
                ref={bar}
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary motion-reduce:hidden"
                style={{ transform: "scaleX(0)" }}
                aria-hidden
              />
            )}
            {s.title}
            <span
              className={`hidden size-1.5 rounded-full lg:block ${i === active ? "bg-primary" : "bg-white/20"}`}
              aria-hidden
            />
          </button>
        ))}
      </div>

      {/* The car park, with what the customer sees */}
      <div className="relative overflow-hidden rounded-2xl" aria-hidden>
        <Image
          src={heroParking}
          alt=""
          sizes="(min-width: 1024px) 384px, 100vw"
          placeholder="blur"
          className="aspect-[4/3] w-full object-cover sm:aspect-[16/10] lg:aspect-square"
        />
        <div className="absolute inset-0 bg-neutral-950/35" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5">
          <div key={active} className="w-full max-w-[16rem] animate-in text-sm fade-in-0 slide-in-from-bottom-2 duration-500">
            <div className="rounded-xl bg-white p-4 text-neutral-950 shadow-2xl">
              <StepCard index={active} />
            </div>
            <p className="mt-2 flex items-center gap-2 rounded-full bg-neutral-950/55 px-3.5 py-2 text-xs text-white backdrop-blur-md">
              <span className="size-1.5 shrink-0 rounded-full bg-primary" />
              {step.pill}
            </p>
          </div>
        </div>
      </div>

      {/* The step's words */}
      <div id="step-panel" role="tabpanel" aria-labelledby={`step-tab-${active}`} className="lg:flex lg:h-full lg:flex-col lg:justify-between lg:py-4">
        <div>
          <p className="text-sm text-white/45 tabular-nums">{String(active + 1).padStart(2, "0")}</p>
          <h3 className="mt-2 text-xl leading-tight font-extrabold tracking-[-0.03em] sm:text-2xl">{step.heading}</h3>
        </div>
        <div className="mt-3 lg:mt-0">
          <p className="text-sm leading-relaxed text-white/70">{step.text}</p>
          <Link
            href="/reserver"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Réserver ma place <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** An example of the screen at each step (made-up dates and place, for illustration). */
function StepCard({ index }: { index: number }) {
  if (index === 0) {
    return (
      <>
        <p className="font-bold">Votre réservation</p>
        <p className="mt-4 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm">
          <MapPinIcon className="size-4 text-primary" /> Roissy-CDG
        </p>
        <p className="mt-2 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm">
          <CalendarDaysIcon className="size-4 text-primary" /> 12 déc. <ArrowRightIcon className="size-3.5 text-neutral-400" /> 19 déc.
        </p>
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-neutral-500">
            Total <span className="block text-lg font-bold text-neutral-950">99,20 €</span>
          </p>
          <span className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Payer</span>
        </div>
      </>
    );
  }
  if (index === 1) {
    return (
      <div className="flex items-center gap-4">
        <QrCode />
        <div>
          <p className="font-bold">Votre arrivée</p>
          <p className="mt-1 text-sm text-neutral-500">Montrez ce code à l&apos;accueil.</p>
          <p className="mt-3 inline-block rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">Place B-14</p>
        </div>
      </div>
    );
  }
  if (index === 2) {
    return (
      <>
        <div className="flex items-center justify-between">
          <p className="font-bold">Votre voiture</p>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" /> Surveillée
          </span>
        </div>
        <dl className="mt-4 divide-y text-sm">
          <div className="flex justify-between py-2.5">
            <dt className="text-neutral-500">Place</dt>
            <dd className="font-semibold">B-14</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-neutral-500">Déposée</dt>
            <dd className="font-semibold">12 déc., 7 h 40</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-neutral-500">Retour</dt>
            <dd className="font-semibold">19 déc.</dd>
          </div>
        </dl>
      </>
    );
  }
  return (
    <>
      <p className="font-bold">Bon retour !</p>
      <p className="mt-1 text-sm text-neutral-500">Terminal 2E, porte 10</p>
      <span className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/30">
        <LuggageIcon className="size-4" /> J&apos;ai mes bagages
      </span>
    </>
  );
}

/** A decorative QR-like square (not a real code). */
function QrCode() {
  const cells = "1110111010001010101110111000001000101110101111000011010110111011101010001110111".split("");
  return (
    <svg viewBox="0 0 9 9" className="size-20 shrink-0 rounded-md border p-1.5" shapeRendering="crispEdges">
      {cells.map((c, i) =>
        c === "1" ? <rect key={i} x={i % 9} y={Math.floor(i / 9)} width="1" height="1" fill="currentColor" /> : null,
      )}
    </svg>
  );
}
