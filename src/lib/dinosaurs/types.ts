import type { DinosaurConfig } from "@/content/types";
import type { DinosaurBehavior } from "./behavior";

export interface DinosaurPointer {
  x: number;
  y: number;
}

export type DinosaurBehaviorListener = (state: DinosaurBehavior) => void;
/** Ground speed in CSS pixels per second that matches the walk cycle. */
export type DinosaurGaitListener = (pixelsPerSecond: number) => void;

export interface DinosaurListeners {
  behavior?: DinosaurBehaviorListener;
  gait?: DinosaurGaitListener;
}

export interface DinosaurViewport {
  width: number;
  height: number;
  pixelRatio: number;
}

export interface DinosaurPalette {
  body: string;
  foreground: string;
  background: string;
}

export interface DinosaurSceneController {
  resize: (viewport: DinosaurViewport) => void;
  setVisible: (visible: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPointer: (pointer: DinosaurPointer | null) => void;
  setHeading: (degrees: number) => void;
  /** Spins an interactive model by a pointer drag, in degrees. */
  drag: (degrees: number) => void;
  /** Ends a drag, leaving the given spin (degrees per second) to coast. */
  release: (degreesPerSecond: number) => void;
  /** An explicit step remains available with automatic motion paused. */
  rotate: (degrees: number | null) => void;
  /** The roaming stage reached a waypoint; `final` closes the lap. */
  arrive: (final: boolean) => void;
  dispose: () => void;
}

export type DinosaurWorkerRequest =
  | {
      type: "init";
      id: string;
      canvas: OffscreenCanvas;
      config: DinosaurConfig;
      palette: DinosaurPalette;
      viewport: DinosaurViewport;
    }
  | { type: "resize"; id: string; viewport: DinosaurViewport }
  | { type: "pointer"; id: string; pointer: DinosaurPointer | null }
  | { type: "heading" | "drag" | "release"; id: string; degrees: number }
  | { type: "rotate"; id: string; degrees: number | null }
  | { type: "visibility" | "motion" | "arrive"; id: string; value: boolean }
  | { type: "dispose"; id: string };

export type DinosaurWorkerResponse =
  | { type: "behavior"; id: string; state: DinosaurBehavior }
  | { type: "gait"; id: string; speed: number }
  | { type: "ready"; id: string; supported: boolean }
  | { type: "error"; id: string; message: string };
