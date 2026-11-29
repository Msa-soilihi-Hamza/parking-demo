"use client";

import Autoplay from "embla-carousel-autoplay";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import parkingOrly from "../../public/images/hero-parking.jpg";
import parkingRoissy from "../../public/images/parking-roissy.jpg";

const SLIDES: {
  code: string;
  name: string;
  image: StaticImageData;
  alt: string;
}[] = [
  {
    code: "ORY",
    name: "Escale Orly",
    image: parkingOrly,
    alt: "Le parking d'Orly vu du ciel : allées, places marquées et arbres",
  },
  {
    code: "CDG",
    name: "Escale Roissy-CDG",
    image: parkingRoissy,
    // Photo by engin akyurt on Unsplash (Unsplash License: free, credit not required).
    alt: "Le parking de Roissy-CDG : des rangées de voitures le long d'allées bordées d'arbres",
  },
];

/**
 * The hero's pictures (reui's c-carousel-5: shadcn's carousel with Embla's autoplay):
 * one car park per slide, each named. It turns every 5 s, pauses under the pointer and
 * stays still when the visitor reduces motion.
 */
export function HeroCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  // The plugin is made once: a new one on every render would restart the timer.
  const autoplay = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true }),
  );
  const [plugins, setPlugins] = useState<ReturnType<typeof Autoplay>[]>([]);

  useEffect(() => {
    // Turning on its own only once we know the visitor does not reduce motion.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      setPlugins([autoplay.current]);
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      plugins={plugins}
      aria-label="Nos deux parkings"
    >
      <div className="relative">
        {/* The block in the buttons' red, offset behind the pictures (it stays while they slide) */}
        <div
          className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl bg-primary sm:translate-x-6 sm:translate-y-6"
          aria-hidden
        />
        <CarouselContent className="relative">
          {SLIDES.map((slide, i) => (
            <CarouselItem
              key={slide.code}
              aria-label={`${i + 1} sur ${SLIDES.length} : ${slide.name}`}
            >
              <div className="relative overflow-hidden rounded-3xl shadow-2xl ring-1 shadow-black/15 ring-black/5">
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  sizes="(min-width: 1024px) 576px, 100vw"
                  placeholder="blur"
                  {...(i === 0
                    ? {
                        loading: "eager" as const,
                        fetchPriority: "high" as const,
                      }
                    : {})}
                  className="aspect-[4/3] w-full object-cover object-center"
                />
                {/* The car park's name, on the picture */}
                <p className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-neutral-950/70 py-1.5 pr-4 pl-1.5 text-sm font-semibold text-white backdrop-blur-md">
                  <span className="rounded-full bg-primary px-2.5 py-1 font-mono text-xs text-primary-foreground">
                    {slide.code}
                  </span>
                  {slide.name}
                </p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="top-auto bottom-4 left-auto right-16 my-0 border-white/20 bg-neutral-950/70 text-white backdrop-blur-md hover:bg-neutral-950/85 hover:text-white" />
        <CarouselNext className="top-auto right-4 bottom-4 my-0 border-white/20 bg-neutral-950/70 text-white backdrop-blur-md hover:bg-neutral-950/85 hover:text-white" />
      </div>

      {/* Which slide is showing */}
      <div className="mt-9 flex justify-center gap-2 sm:mt-11">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.code}
            type="button"
            onClick={() => api?.scrollTo(i)}
            aria-label={`Voir ${slide.name}`}
            aria-current={i === current}
            className={cn(
              "h-2 rounded-full transition-all",
              i === current
                ? "w-6 bg-primary"
                : "w-2 bg-foreground/20 hover:bg-foreground/40",
            )}
          />
        ))}
      </div>
    </Carousel>
  );
}
