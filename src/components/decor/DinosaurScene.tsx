"use client";

import { type ComponentType, type Ref, useEffect, useRef, useState } from "react";
import { dinosaurModels } from "@/lib/dinosaurs/models";
import { dinosaurSceneClassName, type DinosaurSceneProps } from "./dinosaur-scene-shared";

function Placeholder({ config, className, ref }: DinosaurSceneProps & { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-dinosaur={config.model}
      data-dinosaur-color={config.color}
      data-dinosaur-state="idle"
      data-dinosaur-behavior="idle"
      className={dinosaurSceneClassName(config, className)}
    />
  );
}

const prefetched = new Set<string>();

function whenIdle(callback: () => void) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 200);
  return () => clearTimeout(id);
}

export function DinosaurScene(props: DinosaurSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The runtime (render loop, roaming, drag) is only downloaded and mounted
  // once its spot is close; until then the server-rendered box holds the space.
  const [Runtime, setRuntime] = useState<ComponentType<DinosaurSceneProps> | null>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || Runtime) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let near = false;
    let cancelIdle: (() => void) | undefined;
    let disposed = false;

    function sync() {
      cancelIdle?.();
      cancelIdle = undefined;
      // Below lg the 3D scene is never shown, so nothing is downloaded.
      if (!near || !desktop.matches) return;
      cancelIdle = whenIdle(() => {
        const { url } = dinosaurModels[props.config.model];
        // Warm the HTTP cache the render worker reads the GLB from.
        if (!prefetched.has(url)) {
          prefetched.add(url);
          void fetch(url, { priority: "low" }).catch(() => prefetched.delete(url));
        }
        void import("./DinosaurSceneRuntime").then((module) => {
          // Swap only once the code is here, so the box never disappears.
          if (!disposed) setRuntime(() => module.DinosaurSceneRuntime);
        }).catch(() => {
          if (!disposed && host) host.dataset.dinosaurState = "error";
        });
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        near = entries[0].isIntersecting;
        sync();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(host);
    desktop.addEventListener("change", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      desktop.removeEventListener("change", sync);
      cancelIdle?.();
    };
  }, [Runtime, props.config.model]);

  if (Runtime) return <Runtime {...props} />;
  return <Placeholder {...props} ref={ref} />;
}
