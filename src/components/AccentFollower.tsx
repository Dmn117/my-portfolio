"use client";

import { useEffect } from "react";

/** Sticky nav height (h-16). */
const NAV_OFFSET = 64;

/**
 * Tints the page accent (focus, highlights, network background) with the
 * colour of the nearest dinosaur: the one on screen, or for a section without
 * one, the closest above or below. A section with `data-accent-zone` pins its
 * own colour while it holds the centre of the screen. Red, the default, needs
 * no attribute.
 */
export function AccentFollower() {
  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      // Middle of the visible area below the sticky nav.
      const centre = (NAV_OFFSET + window.innerHeight) / 2;
      let best: string | null = null;
      let nearest = Infinity;
      for (const zone of document.querySelectorAll<HTMLElement>("[data-accent-zone]")) {
        const rect = zone.getBoundingClientRect();
        if (rect.top <= centre && rect.bottom >= centre) {
          best = zone.dataset.accentZone ?? null;
          nearest = -1;
        }
      }
      for (const host of document.querySelectorAll<HTMLElement>("[data-dinosaur-color]")) {
        // Follow the visible representation, including mobile stills. Museum
        // fallbacks keep their dimensions when the ready 3D scene hides them.
        if (!host.offsetWidth || getComputedStyle(host).visibility !== "visible") continue;
        const rect = host.getBoundingClientRect();
        // Zero while the dinosaur's area spans the centre of the screen.
        const distance = Math.max(rect.top - centre, centre - rect.bottom, 0);
        if (distance < nearest) {
          nearest = distance;
          best = host.dataset.dinosaurColor ?? null;
        }
      }
      if (!best || best === "red") delete document.body.dataset.accent;
      else document.body.dataset.accent = best;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete document.body.dataset.accent;
    };
  }, []);

  return null;
}
