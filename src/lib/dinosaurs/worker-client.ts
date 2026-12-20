import type { DinosaurConfig } from "@/content/types";
import type {
  DinosaurListeners,
  DinosaurPalette,
  DinosaurSceneController,
  DinosaurViewport,
  DinosaurWorkerRequest,
  DinosaurWorkerResponse,
} from "./types";

interface PendingScene {
  resolve: (supported: boolean) => void;
  reject: (error: Error) => void;
}

let worker: Worker | undefined;
let nextId = 0;
const pending = new Map<string, PendingScene>();
const listeners = new Map<string, DinosaurListeners>();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./render.worker.ts", import.meta.url), {
      type: "module",
      name: "portfolio-dinosaurs",
    });
    worker.onmessage = ({ data }: MessageEvent<DinosaurWorkerResponse>) => {
      if (data.type === "behavior") {
        listeners.get(data.id)?.behavior?.(data.state);
        return;
      }
      if (data.type === "gait") {
        listeners.get(data.id)?.gait?.(data.speed);
        return;
      }
      const scene = pending.get(data.id);
      if (!scene) return;
      pending.delete(data.id);
      if (data.type === "ready") scene.resolve(data.supported);
      else scene.reject(new Error(data.message));
    };
    worker.onerror = (event) => {
      for (const scene of pending.values())
        scene.reject(new Error(event.message));
      pending.clear();
      listeners.clear();
      worker?.terminate();
      worker = undefined;
    };
  }
  return worker;
}

export async function createDinosaurRenderer(
  canvas: HTMLCanvasElement,
  config: DinosaurConfig,
  palette: DinosaurPalette,
  viewport: DinosaurViewport,
  listenersForScene: DinosaurListeners = {},
): Promise<DinosaurSceneController | null> {
  if (typeof Worker === "undefined" || !canvas.transferControlToOffscreen) {
    const { createDinosaurScene } = await import("./scene");
    return createDinosaurScene(canvas, config, palette, viewport, listenersForScene);
  }

  const renderer = getWorker();
  const id = `dinosaur-${++nextId}`;
  listeners.set(id, listenersForScene);
  const offscreen = canvas.transferControlToOffscreen();
  const ready = new Promise<boolean>((resolve, reject) =>
    pending.set(id, { resolve, reject }),
  );
  renderer.postMessage(
    {
      type: "init",
      id,
      canvas: offscreen,
      config,
      palette,
      viewport,
    } satisfies DinosaurWorkerRequest,
    [offscreen],
  );
  try {
    if (!(await ready)) { listeners.delete(id); return null; }
  } catch (error: unknown) {
    listeners.delete(id);
    throw error;
  }

  const send = (message: DinosaurWorkerRequest) =>
    renderer.postMessage(message);
  return {
    resize(viewport) {
      send({ type: "resize", id, viewport });
    },
    setVisible(value) {
      send({ type: "visibility", id, value });
    },
    setReducedMotion(value) {
      send({ type: "motion", id, value });
    },
    setPointer(pointer) {
      send({ type: "pointer", id, pointer });
    },
    setHeading(degrees) {
      send({ type: "heading", id, degrees });
    },
    drag(degrees) {
      send({ type: "drag", id, degrees });
    },
    release(degrees) {
      send({ type: "release", id, degrees });
    },
    rotate(degrees) {
      send({ type: "rotate", id, degrees });
    },
    arrive(value) {
      send({ type: "arrive", id, value });
    },
    dispose() {
      listeners.delete(id);
      send({ type: "dispose", id });
    },
  };
}
