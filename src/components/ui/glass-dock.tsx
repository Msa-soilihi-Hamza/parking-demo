"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import * as React from "react";
import { cn } from "@/lib/utils";

// From the VengeanceUI registry (glass-dock), adapted for a site header: items are real
// links or buttons (so they also open menus), each has its name for screen readers, the
// name bubble slides under the dock, and the GSAP icon morphs (English icon names only)
// are left out.

type Hovered = { label: string; x: number; index: number } | null;

const DockContext = React.createContext<{
  hovered: Hovered;
  hover: (h: Hovered) => void;
} | null>(null);

/** The glass bar; put `DockItem`s (and `DockSeparator`s) inside. */
export function GlassDock({ className, children, ...props }: React.ComponentProps<"nav">) {
  const [hovered, setHovered] = React.useState<Hovered>(null);
  const [direction, setDirection] = React.useState(0);
  const hover = React.useCallback((next: Hovered) => {
    setHovered((prev) => {
      if (prev && next) setDirection(next.index > prev.index ? 1 : -1);
      return next;
    });
  }, []);

  return (
    <DockContext.Provider value={{ hovered, hover }}>
      <nav
        onMouseLeave={() => {
          setHovered(null);
          setDirection(0);
        }}
        className={cn(
          "relative flex items-center gap-0.5 rounded-2xl border border-black/5 bg-white/75 p-1.5 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-950/75 dark:shadow-black/40",
          className,
        )}
        {...props}
      >
        {children}

        {/* The hovered item's name, under the dock */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0, x: hovered.x }}
              exit={{ opacity: 0, scale: 0.92, y: -6 }}
              transition={{ type: "spring", stiffness: 160, damping: 20 }}
              className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 md:top-full md:bottom-auto md:mt-2 md:mb-0"
              aria-hidden
            >
              <div className="-translate-x-1/2 overflow-hidden rounded-lg bg-neutral-950 px-3 py-1.5 text-white shadow-md dark:bg-white dark:text-neutral-950">
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.span
                    key={hovered.label}
                    initial={{ x: direction > 0 ? 24 : -24, opacity: 0, filter: "blur(6px)" }}
                    animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ x: direction > 0 ? -24 : 24, opacity: 0, filter: "blur(6px)" }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="block text-xs font-medium whitespace-nowrap"
                  >
                    {hovered.label}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </DockContext.Provider>
  );
}

/** A thin line between groups of items. */
export function DockSeparator() {
  return <span className="mx-1 h-6 w-px bg-black/10 dark:bg-white/15" aria-hidden />;
}

type DockItemProps = {
  /** Its name: the bubble on hover, and what screen readers say. */
  label: string;
  index: number;
  href?: string;
  /** Visible text beside the icon (the dock's main action). */
  text?: string;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.ComponentProps<"button">, "children" | "className">;

/**
 * One icon of the dock: a link with `href`, otherwise a button (props and ref pass
 * through, so a menu can use it as its trigger). It lifts a little on hover.
 */
export const DockItem = React.forwardRef<HTMLElement, DockItemProps>(function DockItem(
  { label, index, href, text, className, children, onMouseEnter, onFocus, ...props },
  ref,
) {
  const dock = React.useContext(DockContext);
  const isHovered = dock?.hovered?.index === index;

  const show = (el: HTMLElement) =>
    dock?.hover({ label, index, x: el.offsetLeft + el.offsetWidth / 2 });

  const classes = cn(
    "relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-xl text-neutral-500 outline-none transition-colors hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-ring dark:text-neutral-400 dark:hover:text-white [&_svg]:size-[20px]",
    text && "px-3.5",
    className,
  );
  const content = (
    <motion.span
      className="flex items-center gap-2"
      animate={{ scale: isHovered ? 1.1 : 1, y: isHovered ? -2 : 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      {children}
      {text && <span className="text-sm font-semibold">{text}</span>}
    </motion.span>
  );

  if (href) {
    return (
      <Link
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        aria-label={text ? undefined : label}
        onMouseEnter={(e) => show(e.currentTarget)}
        onFocus={(e) => show(e.currentTarget)}
        className={classes}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      aria-label={label}
      onMouseEnter={(e) => {
        show(e.currentTarget);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        show(e.currentTarget);
        onFocus?.(e);
      }}
      className={classes}
      {...props}
    >
      {content}
    </button>
  );
});
