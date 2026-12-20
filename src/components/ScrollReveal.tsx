"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = [
      ...document.querySelectorAll<HTMLElement>("[data-reveal]"),
    ];
    let observer: IntersectionObserver | undefined;

    function configure() {
      observer?.disconnect();
      for (const element of elements)
        element.removeAttribute("data-reveal-state");
      if (motion.matches || !("IntersectionObserver" in window)) return;

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              (entry.target as HTMLElement).dataset.revealState = "visible";
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.05 },
      );

      for (const element of elements) {
        // Keep the first viewport and the no-JavaScript page visible.
        if (element.getBoundingClientRect().top >= window.innerHeight) {
          element.dataset.revealState = "pending";
          observer.observe(element);
        }
      }
    }

    configure();
    motion.addEventListener("change", configure);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", configure);
      for (const element of elements)
        element.removeAttribute("data-reveal-state");
    };
  }, []);

  return null;
}
