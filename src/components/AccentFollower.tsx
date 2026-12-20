"use client";

import { useEffect } from "react";
import { isMotionPaused, isSystemMotionReduced, subscribeMotion } from "@/lib/motion";

/** Sticky nav height (h-16). */
const NAV_OFFSET = 64;
/** Length of the cross-fade between two accents. */
const FADE_MS = 1100;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Tints the page accent (focus, highlights, network background) with the
 * colour of the nearest dinosaur: the one on screen, or for a section without
 * one, the closest above or below. A section with `data-accent-zone` pins its
 * own colour while it holds the centre of the screen. Red, the default, needs
 * no attribute.
 *
 * The change is a cross-fade driven here rather than a CSS transition: the
 * browser blends a registered colour in sRGB, which turns red to blue through
 * a dull pink-grey. Mixing in OKLCH keeps the in-between hues vivid, and a
 * change of mind mid-fade starts from the colour on screen. While it runs,
 * `data-accent-fading` mutes the colour transitions of links and cards, which
 * would otherwise restart every frame and trail behind the rest of the page.
 */
export function AccentFollower() {
  useEffect(() => {
    let frame = 0;
    let fade = 0;
    let current: string | undefined;

    function stopFade() {
      cancelAnimationFrame(fade);
      fade = 0;
      document.body.style.removeProperty("--accent");
      delete document.body.dataset.accentFading;
    }

    function apply(next: string | undefined) {
      if (next === current) return;
      current = next;
      const body = document.body;
      // The colour on screen right now, possibly halfway through a fade.
      const from = getComputedStyle(body).getPropertyValue("--accent").trim();
      cancelAnimationFrame(fade);
      fade = 0;
      // Mute colour transitions before any restyle sees the new target.
      body.dataset.accentFading = "";
      if (next) body.dataset.accent = next;
      else delete body.dataset.accent;
      if (!from || isMotionPaused() || isSystemMotionReduced()) {
        stopFade();
        return;
      }
      // Resolve the target from the attribute rule, then hold the old colour.
      body.style.removeProperty("--accent");
      const to = getComputedStyle(body).getPropertyValue("--accent").trim();
      if (!to || to === from) {
        stopFade();
        return;
      }
      body.style.setProperty("--accent", from);
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / FADE_MS);
        if (progress >= 1) {
          stopFade();
          return;
        }
        const amount = (easeInOutCubic(progress) * 100).toFixed(2);
        body.style.setProperty("--accent", `color-mix(in oklch, ${to} ${amount}%, ${from})`);
        fade = requestAnimationFrame(step);
      };
      fade = requestAnimationFrame(step);
    }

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
      apply(!best || best === "red" ? undefined : best);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    current = document.body.dataset.accent;
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Pausing mid-fade jumps to the target, so the still network matches it.
    const unsubscribeMotion = subscribeMotion(() => { if (isMotionPaused()) stopFade(); });
    return () => {
      unsubscribeMotion();
      cancelAnimationFrame(frame);
      stopFade();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete document.body.dataset.accent;
    };
  }, []);

  return null;
}
