import { createDinosaurScene } from "./scene";
import type {
  DinosaurSceneController,
  DinosaurWorkerRequest,
  DinosaurWorkerResponse,
} from "./types";

interface WorkerPort {
  onmessage: ((event: MessageEvent<DinosaurWorkerRequest>) => void) | null;
  postMessage: (message: DinosaurWorkerResponse) => void;
}

const port = globalThis as unknown as WorkerPort;
const controllers = new Map<string, DinosaurSceneController>();
const pending = new Set<string>();

port.onmessage = async ({ data }) => {
  if (data.type === "init") {
    pending.add(data.id);
    try {
      const controller = await createDinosaurScene(
        data.canvas,
        data.config,
        data.palette,
        data.viewport,
        {
          behavior: (state) => port.postMessage({ type: "behavior", id: data.id, state }),
          gait: (speed) => port.postMessage({ type: "gait", id: data.id, speed }),
        },
      );
      if (!pending.delete(data.id)) {
        controller?.dispose();
        return;
      }
      if (controller) controllers.set(data.id, controller);
      port.postMessage({
        type: "ready",
        id: data.id,
        supported: controller !== null,
      });
    } catch (error: unknown) {
      pending.delete(data.id);
      port.postMessage({
        type: "error",
        id: data.id,
        message: error instanceof Error ? error.message : String(error),
      });
    }
    return;
  }
  const controller = controllers.get(data.id);
  switch (data.type) {
    case "resize":
      controller?.resize(data.viewport);
      break;
    case "pointer":
      controller?.setPointer(data.pointer);
      break;
    case "heading":
      controller?.setHeading(data.degrees);
      break;
    case "drag":
      controller?.drag(data.degrees);
      break;
    case "release":
      controller?.release(data.degrees);
      break;
    case "rotate":
      controller?.rotate(data.degrees);
      break;
    case "arrive":
      controller?.arrive(data.value);
      break;
    case "visibility":
      controller?.setVisible(data.value);
      break;
    case "motion":
      controller?.setReducedMotion(data.value);
      break;
    case "dispose":
      pending.delete(data.id);
      controller?.dispose();
      controllers.delete(data.id);
      break;
  }
};
