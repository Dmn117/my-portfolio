"use client";

import { useEffect, useRef } from "react";
import type { DinosaurConfig } from "@/content/types";
import type { DinosaurSceneController } from "@/lib/dinosaurs/types";
import type { DinosaurRoamingStage } from "@/lib/dinosaurs/roaming-client";
import { dinosaurSceneClassName, type DinosaurSceneProps } from "./dinosaur-scene-shared";
import { isMotionPaused, subscribeMotion } from "@/lib/motion";

const colorTokens = {
  red: "--accent-red",
  green: "--accent-green",
  blue: "--accent-blue",
  orange: "--accent-orange",
} satisfies Record<DinosaurConfig["color"], string>;

export function DinosaurSceneRuntime({ config, className }: DinosaurSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const container = host;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    let intersecting = false;
    let initializing = false;
    let controller: DinosaurSceneController | null = null;
    let roaming: DinosaurRoamingStage | null = null;
    let lastPointerTime = 0;
    let pointerInside = false;

    function viewport() {
      const { width, height } = (roaming?.actor ?? container).getBoundingClientRect();
      return { width, height, pixelRatio: window.devicePixelRatio || 1 };
    }

    async function initialize() {
      if (
        initializing ||
        controller ||
        !desktop.matches ||
        !intersecting ||
        !active
      )
        return;
      initializing = true;
      container.dataset.dinosaurState = "loading";
      let canvas: HTMLCanvasElement | undefined;
      let stage: DinosaurRoamingStage | null = null;
      let restart = false;
      try {
        const [{ createDinosaurRenderer }, roamingModule] = await Promise.all([
          import("@/lib/dinosaurs/worker-client"),
          config.roaming ? import("@/lib/dinosaurs/roaming-client") : Promise.resolve(null),
        ]);
        if (!active || !desktop.matches) return;
        if (config.roaming && roamingModule) {
          stage = roamingModule.createDinosaurRoamingStage(container, config.roaming, config.rotation[1], (heading) => controller?.setHeading(heading), (final) => controller?.arrive(final));
          roaming = stage;
        }
        canvas = document.createElement("canvas");
        canvas.className = "h-full w-full";
        (stage?.actor ?? container).replaceChildren(canvas);
        const tokens = getComputedStyle(document.documentElement);
        const result = await createDinosaurRenderer(
          canvas,
          config,
          {
            body: tokens.getPropertyValue(colorTokens[config.color]).trim(),
            foreground: tokens.getPropertyValue("--foreground").trim(),
            background: tokens.getPropertyValue("--background").trim(),
          },
          viewport(),
          {
            behavior: (state) => {
              if (active) container.dataset.dinosaurBehavior = state;
              stage?.setWalking(state === "walking");
            },
            gait: (speed) => stage?.setSpeed(speed),
          },
        );
        if (!active || !desktop.matches || !canvas.isConnected) {
          result?.dispose();
          stage?.dispose();
          canvas.remove();
          restart = active && desktop.matches && intersecting;
          return;
        }
        controller = result;
        container.dataset.dinosaurState = result ? "ready" : "unsupported";
        result?.setReducedMotion(motion.matches || isMotionPaused());
        result?.resize(viewport());
        result?.setVisible(intersecting && !document.hidden);
        stage?.setReducedMotion(motion.matches || isMotionPaused());
        stage?.setVisible(intersecting && !document.hidden);
      } catch (error: unknown) {
        if (active) {
          container.dataset.dinosaurState = "error";
          console.warn("Unable to render dinosaur scene", error);
        }
        canvas?.remove();
        stage?.dispose();
      } finally {
        initializing = false;
        if (restart) void initialize();
      }
    }

    function sync() {
      if (!desktop.matches) {
        controller?.dispose();
        controller = null;
        roaming?.dispose();
        roaming = null;
        container.replaceChildren();
        container.dataset.dinosaurState = "idle";
        container.dataset.dinosaurBehavior = "idle";
        return;
      }
      const paused = motion.matches || isMotionPaused();
      controller?.setReducedMotion(paused);
      controller?.setVisible(intersecting && !document.hidden);
      roaming?.setReducedMotion(paused);
      roaming?.setVisible(intersecting && !document.hidden);
      if (!document.hidden) void initialize();
    }

    function clearPointer() {
      if (pointerInside) controller?.setPointer(null);
      pointerInside = false;
    }

    function onPointerMove(event: PointerEvent) {
      if (!controller || !intersecting || !desktop.matches || motion.matches || isMotionPaused() || document.hidden || event.pointerType === "touch") return;
      const now = performance.now();
      if (now - lastPointerTime < 1000 / 30) return;
      lastPointerTime = now;
      const rect = (roaming?.actor ?? container).getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < -100 || x > rect.width + 100 || y < -100 || y > rect.height + 100) { clearPointer(); return; }
      pointerInside = true;
      controller.setPointer({ x: x / rect.width * 2 - 1, y: 1 - y / rect.height * 2 });
    }

    // Museum pedestals: click-and-drag spins the model; a flick keeps it turning.
    let drag: { id: number; x: number; time: number; velocity: number } | null = null;
    function onDragStart(event: PointerEvent) {
      if (!controller || !config.interactive || motion.matches || isMotionPaused() || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, velocity: 0 };
      // Capture keeps the drag alive outside the canvas; it is best effort.
      try { container.setPointerCapture(event.pointerId); } catch { /* pointer already gone */ }
      container.dataset.dragging = "true";
    }
    function onDragMove(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const degrees = (event.clientX - drag.x) * 0.6;
      const elapsed = Math.max(event.timeStamp - drag.time, 1) / 1000;
      drag.velocity = drag.velocity * 0.6 + degrees / elapsed * 0.4;
      drag.x = event.clientX;
      drag.time = event.timeStamp;
      if (degrees) controller?.drag(degrees);
    }
    function onDragEnd(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      // A pause before letting go means no flick.
      const idle = event.timeStamp - drag.time > 80;
      controller?.release(idle ? 0 : Math.max(-720, Math.min(720, drag.velocity)));
      drag = null;
      delete container.dataset.dragging;
    }
    function onRotate(event: Event) {
      if (!(event instanceof CustomEvent) || !config.interactive) return;
      const degrees: unknown = event.detail;
      if (degrees !== null && (typeof degrees !== "number" || !Number.isFinite(degrees))) return;
      controller?.rotate(degrees);
    }
    if (config.interactive) {
      host.addEventListener("pointerdown", onDragStart);
      host.addEventListener("pointermove", onDragMove);
      host.addEventListener("pointerup", onDragEnd);
      host.addEventListener("pointercancel", onDragEnd);
      host.addEventListener("dinosaur:rotate", onRotate);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries[0].isIntersecting;
        sync();
      },
      { rootMargin: "100px" },
    );
    observer.observe(host);
    function resize() {
      if (!active) return;
      roaming?.resize();
      controller?.resize(viewport());
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const section = host.closest("section");
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    // Entrance and reveal animations move obstacles without resizing them:
    // re-measure once they settle so the ground line matches the final layout.
    function onSettled(event: Event) {
      const moving = event instanceof AnimationEvent || (event instanceof TransitionEvent && event.propertyName === "transform");
      if (!moving) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { if (active) roaming?.refresh(); }, 120);
    }
    if (config.roaming) {
      for (const element of section?.querySelectorAll("[data-dinosaur-obstacle]") ?? []) resizeObserver.observe(element);
      void document.fonts.ready.then(resize);
      section?.addEventListener("transitionend", onSettled);
      section?.addEventListener("animationend", onSettled);
    }
    desktop.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    const unsubscribeMotion = subscribeMotion(sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", clearPointer);
    window.addEventListener("blur", clearPointer);
    return () => {
      active = false;
      clearTimeout(settleTimer);
      section?.removeEventListener("transitionend", onSettled);
      section?.removeEventListener("animationend", onSettled);
      observer.disconnect();
      resizeObserver.disconnect();
      desktop.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      unsubscribeMotion();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      host.removeEventListener("pointerdown", onDragStart);
      host.removeEventListener("pointermove", onDragMove);
      host.removeEventListener("pointerup", onDragEnd);
      host.removeEventListener("pointercancel", onDragEnd);
      host.removeEventListener("dinosaur:rotate", onRotate);
      controller?.dispose();
      roaming?.dispose();
      container.replaceChildren();
    };
  }, [config]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-dinosaur={config.model}
      data-dinosaur-color={config.color}
      data-dinosaur-state="idle"
      data-dinosaur-behavior="idle"
      className={dinosaurSceneClassName(config, className)}
    />
  );
}
