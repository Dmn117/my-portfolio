"use client";

import { RotateCcw, RotateCw, Undo2, MoveHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DinosaurScene } from "@/components/decor/DinosaurScene";
import { DinosaurStill } from "@/components/decor/DinosaurStill";
import type { DinosaurConfig, SiteContent } from "@/content/types";

interface MuseumViewerProps {
  id: string;
  name: string;
  config: DinosaurConfig;
  labels: SiteContent["museum"]["labels"];
}

const buttonClass = "flex size-11 items-center justify-center rounded-md border border-border-strong bg-surface text-muted transition-colors hover:border-accent/40 hover:text-accent disabled:cursor-default disabled:opacity-40";

export function MuseumViewer({ id, name, config, labels }: MuseumViewerProps) {
  const viewer = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = viewer.current;
    if (!element) return;
    const observer = new MutationObserver(() => setReady(element.querySelector<HTMLElement>("[data-dinosaur]")?.dataset.dinosaurState === "ready"));
    observer.observe(element, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-dinosaur-state"] });
    return () => observer.disconnect();
  }, []);

  function rotate(degrees: number | null) {
    viewer.current?.querySelector("[data-dinosaur]")?.dispatchEvent(new CustomEvent("dinosaur:rotate", { detail: degrees }));
  }

  return (
    <div>
      <div ref={viewer} id={id} role="group" aria-label={`${labels.viewer} ${name}`} data-museum-ready={ready} className="museum-viewer relative">
        <DinosaurStill model={config.model} color={config.color} museum className="museum-still absolute inset-0 m-auto" />
        <DinosaurScene config={config} className="museum-display absolute inset-0" />
      </div>
      <div className="mt-3 hidden items-center justify-between gap-3 lg:flex">
        <p className="flex items-center gap-2 font-mono text-[10px] text-muted"><MoveHorizontal aria-hidden="true" className="size-3.5" />{labels.dragHint}</p>
        <div className="flex gap-2">
          <button type="button" aria-label={`${labels.rotateLeft}: ${name}`} aria-controls={id} title={labels.rotateLeft} disabled={!ready} className={buttonClass} onClick={() => rotate(-30)}><RotateCcw aria-hidden="true" className="size-4" /></button>
          <button type="button" aria-label={`${labels.resetView}: ${name}`} aria-controls={id} title={labels.resetView} disabled={!ready} className={buttonClass} onClick={() => rotate(null)}><Undo2 aria-hidden="true" className="size-4" /></button>
          <button type="button" aria-label={`${labels.rotateRight}: ${name}`} aria-controls={id} title={labels.rotateRight} disabled={!ready} className={buttonClass} onClick={() => rotate(30)}><RotateCw aria-hidden="true" className="size-4" /></button>
        </div>
      </div>
      <p className="mt-2 font-mono text-[10px] text-muted lg:hidden">{labels.staticView}</p>
    </div>
  );
}
