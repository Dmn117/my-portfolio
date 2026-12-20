"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, type ReactNode, useEffect, useRef, useState } from "react";
import { siteContent } from "@/content/site";
import { cn } from "@/lib/utils";

interface ProjectCarouselProps {
  children: ReactNode;
}

/**
 * One project at a time, so the section fits a single screen and leaves room
 * for the dinosaur. Native horizontal scroll-snap keeps swipe and trackpad
 * gestures; the buttons and dots drive the same track.
 */
export function ProjectCarousel({ children }: ProjectCarouselProps) {
  const { carousel } = siteContent.ui;
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    function sync() {
      if (!element) return;
      setActive(Math.round(element.scrollLeft / Math.max(1, element.clientWidth)));
    }
    element.addEventListener("scroll", sync, { passive: true });
    return () => element.removeEventListener("scroll", sync);
  }, []);

  function go(index: number) {
    const element = track.current;
    if (!element) return;
    const next = (index + slides.length) % slides.length;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: next * element.clientWidth, behavior: smooth ? "smooth" : "auto" });
  }

  const buttonClass =
    "flex size-8 items-center justify-center rounded-md border border-border bg-surface-2 text-muted transition-colors duration-200 hover:border-accent hover:text-accent";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={carousel.label} data-dinosaur-obstacle="box">
      <div
        ref={track}
        className="carousel-track flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") { event.preventDefault(); go(active + 1); }
          if (event.key === "ArrowLeft") { event.preventDefault(); go(active - 1); }
        }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} ${carousel.of} ${slides.length}`}
            aria-hidden={index !== active}
            inert={index !== active}
            className="w-full shrink-0 snap-start"
          >
            {slide}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex gap-2">
          <button type="button" aria-label={carousel.previous} onClick={() => go(active - 1)} className={buttonClass}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label={carousel.next} onClick={() => go(active + 1)} className={buttonClass}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
        <ol className="flex items-center gap-2">
          {slides.map((_, index) => (
            <li key={index}>
              <button
                type="button"
                aria-label={`${carousel.goTo} ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => go(index)}
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300",
                  index === active ? "w-6 bg-accent" : "w-1.5 bg-border-strong hover:bg-muted",
                )}
              />
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="font-mono text-xs text-muted">
          {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}
