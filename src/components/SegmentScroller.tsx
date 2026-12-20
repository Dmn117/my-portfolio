"use client";

import { useEffect } from "react";

/** Sticky nav height (h-16); segments align right below it. */
const NAV_OFFSET = 64;
/** Wheel events closer than this keep the current step locked (touchpad inertia). */
const INERTIA_MS = 180;
/** Share of the screen a page moves inside a segment taller than the screen. */
const PAGE = 0.85;
/** A segment this much taller than the screen still counts as one screen. */
const SLACK = 24;
/** Fallback when the browser never fires `scrollend`. */
const GLIDE_LIMIT_MS = 1500;

/**
 * Paged landing: one wheel tick (or PageUp/PageDown/Space) glides to the
 * next or previous `[data-segment]`. A segment taller than the screen is
 * paged through first, so content is never skipped or cut in half.
 */
export function SegmentScroller() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lockedUntil = 0;
    // Destination of the glide in progress; steps are computed from it.
    let goal: number | null = null;
    let fallback: ReturnType<typeof setTimeout> | undefined;

    function stops() {
      const tops = [...document.querySelectorAll<HTMLElement>("[data-segment]")].map((segment) =>
        Math.round(segment.getBoundingClientRect().top + window.scrollY - NAV_OFFSET),
      );
      return [...new Set(tops)].sort((a, b) => a - b);
    }

    function target(down: boolean) {
      const tops = stops();
      if (!tops.length) return null;
      const y = goal ?? window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const view = window.innerHeight - NAV_OFFSET;
      let index = -1;
      tops.forEach((top, position) => { if (top <= y + 2) index = position; });

      let next: number;
      if (down) {
        // Where the current segment ends: the next one's top, or the page end.
        const end = index + 1 < tops.length ? tops[index + 1] : max + view;
        const lastFullView = end - view;
        if (index >= 0 && y < lastFullView - SLACK) next = Math.min(y + view * PAGE, lastFullView);
        else if (index + 1 < tops.length) next = tops[index + 1];
        else next = max;
      } else {
        if (index < 0) return null;
        if (y > tops[index] + SLACK) next = Math.max(tops[index], y - view * PAGE);
        else if (index === 0) next = 0;
        else {
          const previous = tops[index - 1];
          // A tall previous segment is entered from its bottom, then paged up.
          next = tops[index] - previous <= view + SLACK ? previous : tops[index] - view;
        }
      }
      next = Math.round(Math.min(Math.max(next, 0), max));
      return Math.abs(next - y) < 2 ? null : next;
    }

    function settle() {
      if (goal === null) return;
      goal = null;
      clearTimeout(fallback);
      // Keep absorbing the tail of a touchpad gesture for a moment.
      lockedUntil = performance.now() + INERTIA_MS;
    }

    function step(event: Event, down: boolean) {
      const now = performance.now();
      if (goal !== null || now < lockedUntil) {
        // Swallow the rest of the gesture while the step glides.
        event.preventDefault();
        lockedUntil = Math.max(lockedUntil, now + INERTIA_MS);
        return;
      }
      const top = target(down);
      if (top === null) return;
      event.preventDefault();
      const smooth = !motion.matches;
      window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
      if (smooth) {
        goal = top;
        clearTimeout(fallback);
        fallback = setTimeout(settle, GLIDE_LIMIT_MS);
      } else lockedUntil = now + INERTIA_MS;
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      if (goal === null && performance.now() >= lockedUntil && Math.abs(event.deltaY) < 2) return;
      step(event, event.deltaY > 0);
    }

    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const page = event.key === "PageDown" || event.key === "PageUp";
      const space = event.key === " ";
      if (!page && !space) return;
      // Space keeps its meaning on controls and fields.
      const element = event.target instanceof Element ? event.target : null;
      if (element?.closest("a, button, input, textarea, select, summary, [contenteditable]")) return;
      step(event, event.key === "PageDown" || (space && !event.shiftKey));
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scrollend", settle);
    return () => {
      clearTimeout(fallback);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return null;
}
