import type { DinosaurConfig } from "@/content/types";
import { cn } from "@/lib/utils";

export interface DinosaurSceneProps {
  config: DinosaurConfig;
  className?: string;
}

/** Shared by the lazy shell and the runtime so swapping them never shifts layout. */
export function dinosaurSceneClassName(config: DinosaurConfig, className?: string) {
  return cn(
    "dinosaur-scene hidden select-none lg:block",
    // Only museum pedestals take pointer input; decoration never blocks content.
    config.interactive
      ? "cursor-grab touch-pan-y data-[dragging=true]:cursor-grabbing"
      : "pointer-events-none",
    className,
  );
}
