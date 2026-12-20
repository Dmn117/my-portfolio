"use client";

import { useEffect } from "react";
import type { DinosaurColor } from "@/content/types";
import { speciesTokens } from "@/lib/accent";
import { isMotionPaused, isSystemMotionReduced, subscribeMotion } from "@/lib/motion";

/** Sticky nav height (h-16). */
const NAV_OFFSET = 64;
/** Share of the viewport height over which two species blend, centred on their boundary. */
const BLEND_BAND = 0.4;

interface Stop {
  top: number;
  bottom: number;
  color: DinosaurColor;
}

function isSpecies(value: string | undefined): value is DinosaurColor {
  return !!value && value in speciesTokens;
}

function rectStop(element: HTMLElement, color: DinosaurColor): Stop {
  const rect = element.getBoundingClientRect();
  return { top: rect.top, bottom: rect.bottom, color };
}

function visibleSpecies(scope: ParentNode) {
  for (const host of scope.querySelectorAll<HTMLElement>("[data-dinosaur-color]")) {
    // Follow the visible representation, including mobile stills.
    if (!host.offsetWidth || getComputedStyle(host).visibility !== "visible") continue;
    if (isSpecies(host.dataset.dinosaurColor)) return host.dataset.dinosaurColor;
  }
  return null;
}

/**
 * Where each species owns the screen, top to bottom. A section takes the
 * colour of its dinosaur over its whole height, or red, the default, when it
 * has none; elements with `data-zone` (Contact, each museum exhibit) pin
 * their own. Neighbours of the same colour merge, so nothing blends between
 * two halves of one species.
 */
function collectStops() {
  const stops: Stop[] = [];
  for (const zone of document.querySelectorAll<HTMLElement>("[data-zone]")) {
    if (isSpecies(zone.dataset.zone)) stops.push(rectStop(zone, zone.dataset.zone));
  }
  for (const section of document.querySelectorAll<HTMLElement>("main section[id]")) {
    if (section.matches("[data-zone]") || section.querySelector("[data-zone]")) continue;
    stops.push(rectStop(section, visibleSpecies(section) ?? "red"));
  }
  stops.sort((a, b) => a.top - b.top);
  const merged: Stop[] = [];
  for (const stop of stops) {
    const last = merged.at(-1);
    if (last?.color === stop.color) last.bottom = Math.max(last.bottom, stop.bottom);
    else merged.push({ ...stop });
  }
  return merged;
}

/** Colour at `probe`: pure inside a species, blended near each boundary. */
function zoneAt(stops: Stop[], probe: number, half: number) {
  if (!stops.length) return { from: "red" as DinosaurColor, to: "red" as DinosaurColor, amount: 0 };
  const boundaries = stops.slice(1).map((stop, index) => (stops[index].bottom + stop.top) / 2);
  const own = boundaries.filter((boundary) => boundary < probe).length;
  for (const index of [own - 1, own]) {
    const boundary = boundaries[index];
    if (boundary === undefined || Math.abs(probe - boundary) >= half) continue;
    return {
      from: stops[index].color,
      to: stops[index + 1].color,
      amount: (probe - (boundary - half)) / (2 * half),
    };
  }
  return { from: stops[own].color, to: stops[own].color, amount: 0 };
}

/**
 * Writes the ambient `--zone` colour (network background and the nav's
 * active-section mark) from the scroll position alone: stopping halfway stops
 * the blend, scrolling back reverses it, and nothing can lag behind. The brand
 * `--accent` never moves; each section's `--species` is fixed in CSS.
 */
export function ZoneFollower() {
  useEffect(() => {
    let frame = 0;
    let written = "";
    let activeId = "";

    function update() {
      frame = 0;
      const probe = (NAV_OFFSET + window.innerHeight) / 2;
      const still = isMotionPaused() || isSystemMotionReduced();
      const half = still ? 0 : (window.innerHeight * BLEND_BAND) / 2;
      const { from, to, amount } = zoneAt(collectStops(), probe, half);
      const tokens = getComputedStyle(document.documentElement);
      const a = tokens.getPropertyValue(speciesTokens[from]).trim();
      const b = tokens.getPropertyValue(speciesTokens[to]).trim();
      // The shorter OKLCH hue path between any two species runs through
      // magenta, violet or blue, never through yellow-green.
      const value = from === to || amount <= 0 ? a : amount >= 1 ? b
        : `color-mix(in oklch, ${b} ${(amount * 100).toFixed(1)}%, ${a})`;
      if (value !== written) {
        written = value;
        document.body.style.setProperty("--zone", value);
      }

      let current = "";
      for (const section of document.querySelectorAll<HTMLElement>("main section[id]")) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) current = section.id;
      }
      if (current !== activeId) {
        activeId = current;
        for (const link of document.querySelectorAll<HTMLAnchorElement>("header nav a[href^='#']")) {
          if (current && link.hash === `#${current}`) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Models fading in and opened project cards move the boundaries.
    const layout = new ResizeObserver(schedule);
    layout.observe(document.body);
    const unsubscribeMotion = subscribeMotion(schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      layout.disconnect();
      unsubscribeMotion();
      document.body.style.removeProperty("--zone");
      for (const link of document.querySelectorAll("header nav a[aria-current]")) link.removeAttribute("aria-current");
    };
  }, []);

  return null;
}
