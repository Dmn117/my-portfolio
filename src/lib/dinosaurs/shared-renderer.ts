import { SRGBColorSpace, WebGLRenderer } from "three";
import type { Camera, Scene } from "three";

type Output = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

interface SharedState {
  renderer: WebGLRenderer;
  canvas: OffscreenCanvas | HTMLCanvasElement;
  width: number;
  height: number;
  lost: boolean;
}

/** How long a lost context may stay lost before a fresh one replaces it. */
const RESTORE_TIMEOUT_MS = 1500;

let shared: SharedState | null = null;
let users = 0;
let restoreTimer: ReturnType<typeof setTimeout> | undefined;
const restoredListeners = new Set<() => void>();

function create(): SharedState | null {
  const canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1) : document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true }) as WebGL2RenderingContext | null;
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  const state: SharedState = { renderer, canvas, width: 1, height: 1, lost: false };
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    state.lost = true;
    clearTimeout(restoreTimer);
    // Contexts dropped for exceeding the browser limit are never restored:
    // replace this one so the dinosaurs keep animating.
    restoreTimer = setTimeout(() => {
      if (!state.lost || shared !== state) return;
      shared = create();
      if (shared) restoredListeners.forEach((listener) => listener());
    }, RESTORE_TIMEOUT_MS);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    state.lost = false;
    clearTimeout(restoreTimer);
    if (shared === state) restoredListeners.forEach((listener) => listener());
  });
  return state;
}

/**
 * One WebGL context for every dinosaur. Browsers cap active contexts and drop
 * the oldest ones when exceeded, which froze the first dinosaurs on screen
 * while the page kept sliding them. Each scene renders into a corner of this
 * shared canvas and copies the pixels to its own 2D canvas.
 */
export function acquireSharedRenderer() {
  if (!shared) shared = create();
  if (!shared) return null;
  users++;
  let released = false;
  const listeners = new Set<() => void>();

  return {
    get lost() {
      return !shared || shared.lost;
    },
    compile(scene: Scene, camera: Camera) {
      return shared?.renderer.compileAsync(scene, camera);
    },
    /** Renders into the shared canvas and copies the result to `output` (device pixels). */
    draw(scene: Scene, camera: Camera, output: Output, width: number, height: number) {
      const state = shared;
      if (!state || state.lost || width < 1 || height < 1) return;
      const { renderer } = state;
      if (width > state.width || height > state.height) {
        state.width = Math.max(state.width, width);
        state.height = Math.max(state.height, height);
        renderer.setSize(state.width, state.height, false);
      }
      // WebGL's viewport origin is the bottom-left corner.
      renderer.setViewport(0, 0, width, height);
      renderer.setScissor(0, 0, width, height);
      renderer.setScissorTest(true);
      renderer.clear();
      renderer.render(scene, camera);
      output.clearRect(0, 0, width, height);
      output.drawImage(state.canvas, 0, state.height - height, width, height, 0, 0, width, height);
    },
    /** Called when the context comes back (or is replaced) so the scene repaints. */
    onRestored(listener: () => void) {
      listeners.add(listener);
      restoredListeners.add(listener);
    },
    release() {
      if (released) return;
      released = true;
      listeners.forEach((listener) => restoredListeners.delete(listener));
      users--;
      if (users > 0 || !shared) return;
      clearTimeout(restoreTimer);
      shared.renderer.dispose();
      shared.renderer.forceContextLoss();
      shared = null;
    },
  };
}

export type SharedRenderer = NonNullable<ReturnType<typeof acquireSharedRenderer>>;
