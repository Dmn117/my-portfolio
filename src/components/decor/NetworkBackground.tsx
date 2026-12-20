"use client";

import { useEffect, useRef } from "react";
import { isMotionPaused, subscribeMotion } from "@/lib/motion";

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Read from the canvas, not :root: the page accent follows the nearest
    // dinosaur and fades between colours (see AccentFollower).
    const style = getComputedStyle(canvas);
    let color = style.getPropertyValue("--accent").trim();
    let nodes: NetworkNode[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;

    function draw(step = 0) {
      if (!context) return;
      color = style.getPropertyValue("--accent").trim() || color;
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      context.strokeStyle = color;
      context.lineWidth = 0.6;

      for (const node of nodes) {
        node.x += node.vx * step;
        node.y += node.vy * step;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));
      }

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const neighbor = nodes[j];
          const distance = Math.hypot(node.x - neighbor.x, node.y - neighbor.y);
          if (distance < 155) {
            context.globalAlpha = (1 - distance / 155) * 0.15;
            context.beginPath();
            context.moveTo(node.x, node.y);
            context.lineTo(neighbor.x, neighbor.y);
            context.stroke();
          }
        }
        context.globalAlpha = 0.35;
        context.beginPath();
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    }

    function tick(time: number) {
      if (time - previous >= 1000 / 30) {
        const step = previous ? Math.min((time - previous) / 1000, 0.1) : 0;
        draw(step);
        previous = time;
      }
      frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (document.hidden) return;
      draw();
      if (!motion.matches && !isMotionPaused()) frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!canvas || !context) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // A fixed seed keeps the initial composition consistent across visits.
      let seed = 73;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      nodes = Array.from({ length: width < 768 ? 26 : 60 }, () => {
        const angle = random() * Math.PI * 2;
        const speed = 4 + random() * 5;
        return {
          x: random() * width,
          y: random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: random() * 0.8 + 0.8,
        };
      });
      syncAnimation();
    }

    // Start once the browser is idle so the decoration never competes with
    // hydration or the first paint of the content.
    function start() {
      resize();
      window.addEventListener("resize", resize);
      // With reduced motion nothing animates, so repaint when the accent changes.
      accentObserver.observe(document.body, { attributes: true, attributeFilter: ["data-accent", "style"] });
      document.addEventListener("visibilitychange", syncAnimation);
      motion.addEventListener("change", syncAnimation);
      unsubscribeMotion = subscribeMotion(syncAnimation);
    }
    let unsubscribeMotion: (() => void) | undefined;
    const accentObserver = new MutationObserver(() => { if (motion.matches || isMotionPaused()) draw(); });
    let cancelStart: () => void;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1200 });
      cancelStart = () => window.cancelIdleCallback(id);
    } else {
      const id = setTimeout(start, 200);
      cancelStart = () => clearTimeout(id);
    }
    return () => {
      cancelStart();
      accentObserver.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", syncAnimation);
      motion.removeEventListener("change", syncAnimation);
      unsubscribeMotion?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="layer-decor h-full w-full"
    />
  );
}
