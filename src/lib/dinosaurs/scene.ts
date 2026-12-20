import {
  AnimationAction, AnimationMixer, Box3, Color, Euler, Group, LoopOnce,
  LoopRepeat, MathUtils, OrthographicCamera, Quaternion, Scene, Vector3,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import type { Object3D } from "three";
import type { DinosaurConfig } from "@/content/types";
import { createDinosaurBehavior } from "./behavior";
import type { DinosaurBehavior, DinosaurBehaviorFrame } from "./behavior";
import { dinosaurModels } from "./models";
import type { DinosaurAction } from "./models";
import { createFootLock, fitDinosaurCamera, measureAnimationBounds, measureGaitSpeed, trimFrozenTail } from "./framing";
import { applyJointOffsets, createJointOffsets, removeJointOffsets } from "./rig";
import { createDinosaurWireframe } from "./wireframe";
import { ROAMING_PROFILE } from "./roaming";
import { acquireSharedRenderer, type SharedRenderer } from "./shared-renderer";
import type {
  DinosaurListeners, DinosaurPalette, DinosaurPointer,
  DinosaurSceneController, DinosaurViewport,
} from "./types";

const UP = new Vector3(0, 1, 0);

const assets = new Map<string, Promise<GLTF>>();

function loadModel(url: string) {
  let asset = assets.get(url);
  if (!asset) {
    asset = new GLTFLoader().loadAsync(url).then((gltf) => {
      gltf.animations.forEach(trimFrozenTail);
      return gltf;
    }).catch((error: unknown) => {
      assets.delete(url);
      throw error;
    });
    assets.set(url, asset);
  }
  return asset;
}

export async function createDinosaurScene(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  config: DinosaurConfig,
  palette: DinosaurPalette,
  viewport: DinosaurViewport,
  listeners: DinosaurListeners = {},
): Promise<DinosaurSceneController | null> {
  const onBehaviorChange = listeners.behavior;
  // Each scene paints a 2D canvas; the WebGL work happens in one shared context.
  const context2d = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!context2d) return null;
  const output: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D = context2d;

  const definition = dinosaurModels[config.model];
  const source = await loadModel(definition.url);
  const model = clone(source.scene);
  const jointOffsets = createJointOffsets(model, definition.joints, config.joints);
  const roarClip: string | undefined = "roar" in definition.clips ? definition.clips.roar : undefined;
  const framedClips = new Set([
    definition.clips[config.pose],
    ...(config.behavior ? [definition.clips.idle, definition.clips.walk, definition.clips.attack, roarClip] : []),
  ]);
  const animationBounds = config.animate ? measureAnimationBounds(
    model,
    source.animations.filter((clip) => framedClips.has(clip.name)),
    jointOffsets,
  ) : null;
  const walkClip = source.animations.find((clip) => clip.name === definition.clips.walk);
  const gaitSpeed = config.behavior && walkClip ? measureGaitSpeed(model, walkClip, definition.feet) : 0;
  const mixer = new AnimationMixer(model);
  const actions = new Map<DinosaurAction, AnimationAction>();
  const roarPose: DinosaurAction = roarClip ? "roar" : "attack";
  for (const [pose, name] of Object.entries(definition.clips)) {
    const clip = source.animations.find((animation) => animation.name === name);
    if (!clip) throw new Error(`Missing dinosaur pose: ${pose}`);
    actions.set(pose as DinosaurAction, mixer.clipAction(clip));
  }
  let currentAction = actions.get(config.pose)!;
  currentAction.play();
  mixer.setTime(MathUtils.clamp(config.phase, 0, 1) * currentAction.getClip().duration);
  applyJointOffsets(jointOffsets);
  model.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(model, true);
  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  model.position.sub(new Vector3(center.x, bounds.min.y, center.z));

  const normalized = new Group();
  normalized.scale.setScalar(6 / Math.max(size.x, size.y, size.z));
  normalized.add(model);
  const actor = new Group();
  actor.add(normalized);
  actor.rotation.set(...(config.rotation.map(MathUtils.degToRad) as [number, number, number]));
  actor.updateMatrixWorld(true);
  const forward = new Vector3(0, 0, 1).applyQuaternion(actor.quaternion);
  const framing = animationBounds
    ? animationBounds.clone().applyMatrix4(model.matrixWorld)
    : new Box3().setFromObject(actor, true);
  let baseHeading = actor.rotation.y;
  // Roaming turns sweep through the front view; pedestals may be spun freely.
  const headings = config.roaming ? Array.from({ length: 19 }, (_, index) => index * 10 - 90)
    : config.interactive ? Array.from({ length: 24 }, (_, index) => index * 15 - 180)
      : config.behavior ? [-30, -20, -10, 10, 20, 30] : [];
  if (animationBounds && config.animate) {
    for (const degrees of headings) {
      actor.rotation.y = config.roaming || config.interactive ? MathUtils.degToRad(degrees) : baseHeading + MathUtils.degToRad(degrees);
      actor.updateMatrixWorld(true);
      framing.union(animationBounds.clone().applyMatrix4(model.matrixWorld));
    }
    actor.rotation.y = baseHeading;
    actor.updateMatrixWorld(true);
  }
  if (config.animate && config.behavior) {
    // Reserve room for the procedural gaze and the forward lunge as well as clips.
    framing.expandByScalar(0.3);
    if (config.roaming) framing.expandByVector(new Vector3(0.42, 0, 0.42));
    else framing.union(framing.clone().translate(forward.clone().multiplyScalar(0.42)));
  }
  actor.position.set(...config.position);
  actor.scale.setScalar(config.scale);
  const worldGait = gaitSpeed * normalized.scale.x * config.scale;
  const origin = actor.position.clone();

  const scene = new Scene();
  scene.add(actor);
  const wireframe = createDinosaurWireframe(
    model, new Color(palette.body), new Color(palette.foreground),
    definition.parts, new Color(palette.background),
  );
  scene.add(wireframe.points);
  // Orthographic keeps the silhouette as large as the canvas allows; depth
  // would only shrink the model under a perspective fit.
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const acquired = acquireSharedRenderer();
  if (!acquired) return null;
  const renderer: SharedRenderer = acquired;
  let pixelWidth = 0;
  let pixelHeight = 0;

  const behavior = config.behavior ? createDinosaurBehavior(config.behavior, !!config.roaming) : null;
  let desiredHeading = actor.rotation.y;
  let paceTime = 0;
  let turnVelocity = 0;
  let dragging = false;
  let spin = 0;
  const head = model.getObjectByName(definition.joints.head);
  const neck = model.getObjectByName(definition.joints.neck);
  const tail = definition.tail.map((name) => model.getObjectByName(name)).filter((bone) => !!bone);
  const torso = model.getObjectByName(definition.torso);
  const posture: { bone: Object3D; offset: Quaternion }[] = [];
  const parentRotation = new Quaternion();
  const axisRotation = new Quaternion();
  let lead = 0;
  let follow = 0;
  const feet = definition.feet.map((name) => model.getObjectByName(name)).filter((bone) => !!bone);
  const footLock = createFootLock(2.5, 0.6);
  const footWorld = new Vector3();
  let surgeDirection = 1;
  const headOffset = new Quaternion();
  const neckOffset = new Quaternion();
  const inverse = new Quaternion();
  const euler = new Euler();
  const headWorld = new Vector3();
  const headScreen = new Vector3();
  const noseScreen = new Vector3();
  let gazeX = 0;
  let gazeY = 0;
  let pointer: DinosaurPointer | null = null;
  let travel = 0;
  let state: DinosaurBehavior = "idle";
  let visible = false;
  let reduced = true;
  let disposed = false;
  let ready = false;
  let cancelFrame = () => {};
  let previous = 0;

  function render() {
    if (!ready || disposed || renderer.lost) return;
    scene.updateMatrixWorld(true);
    wireframe.update();
    renderer.draw(scene, camera, output, pixelWidth, pixelHeight);
  }

  function resize(nextViewport: DinosaurViewport = viewport) {
    viewport = nextViewport;
    const { width, height } = viewport;
    if (!width || !height || disposed) return;
    // Museum models float without pedestals; centre their full animation
    // envelope and reserve a smaller margin than the roaming actors need.
    fitDinosaurCamera(camera, framing, width / height, !config.roaming && !config.interactive, config.interactive ? 1.06 : 1.12);
    const ratio = Math.min(viewport.pixelRatio, 1.5);
    pixelWidth = Math.round(width * ratio);
    pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    if (config.roaming && worldGait) {
      // Stride length on screen: the ground travel that keeps feet planted.
      const pixelsPerUnit = width / (camera.right - camera.left);
      listeners.gait?.(worldGait * config.roaming.tempo * pixelsPerUnit * Math.sin(MathUtils.degToRad(ROAMING_PROFILE)));
    }
    render();
  }

  /** Rotates a bone about a world axis through its pivot (rig-agnostic). */
  function rotateInWorld(bone: Object3D | undefined, axis: Vector3, angle: number) {
    if (!bone?.parent || Math.abs(angle) < 0.0005) return;
    bone.parent.getWorldQuaternion(parentRotation);
    axisRotation.setFromAxisAngle(axis, angle);
    const offset = parentRotation.clone().invert().multiply(axisRotation).multiply(parentRotation);
    bone.quaternion.premultiply(offset).normalize();
    posture.push({ bone, offset });
  }

  function removePosture() {
    for (let index = posture.length - 1; index >= 0; index--) {
      const { bone, offset } = posture[index];
      bone.quaternion.premultiply(offset.invert()).normalize();
    }
    posture.length = 0;
  }

  /**
   * Turning is led by the head and neck, the torso banks into the curve and
   * the tail lags behind, so a turn reads as the animal's own movement.
   */
  function applyPosture(delta: number, remaining: number) {
    const smoothing = 1 - Math.exp(-delta * 6);
    lead = MathUtils.lerp(lead, MathUtils.clamp(remaining, -0.9, 0.9), smoothing);
    follow = MathUtils.lerp(follow, MathUtils.clamp(-turnVelocity, -2.5, 2.5), smoothing);
    scene.updateMatrixWorld(true);
    rotateInWorld(neck, UP, lead * 0.32);
    rotateInWorld(head, UP, lead * 0.28);
    rotateInWorld(torso, forward, MathUtils.clamp(-turnVelocity * 0.05, -0.09, 0.09));
    tail.forEach((bone, index) => rotateInWorld(bone, UP, follow * 0.05 * (index + 1)));
  }

  function removeGaze() {
    head?.quaternion.multiply(inverse.copy(headOffset).invert()).normalize();
    neck?.quaternion.multiply(inverse.copy(neckOffset).invert()).normalize();
    headOffset.identity();
    neckOffset.identity();
  }

  function play(pose: DinosaurAction, restart = false) {
    const action = actions.get(pose)!;
    if (action === currentAction && !restart) return;
    const once = pose === "attack" || pose === "roar";
    action.reset().setLoop(once ? LoopOnce : LoopRepeat, once ? 1 : Infinity);
    action.clampWhenFinished = once;
    action.timeScale = once
      // Close to the authored tempo, bounded by the behavior's 1.25 s window.
      ? MathUtils.clamp(action.getClip().duration / 1.25, 0.8, 1.25)
      // Roaming travel is derived from this tempo, so the feet stay planted.
      : pose === "walk" ? config.roaming?.tempo ?? 0.8 : 0.85;
    if (action !== currentAction) currentAction.fadeOut(0.25);
    action.fadeIn(0.25).play();
    currentAction = action;
  }

  function changeState(frame: DinosaurBehaviorFrame, force = false) {
    if (state === frame.state && !force) return;
    state = frame.state;
    onBehaviorChange?.(state);
    if (state === "attacking") play("attack", true);
    if (state === "roaring") play(roarPose, true);
  }

  /** Locomotion clip for the moment: step while walking or turning on the spot. */
  function updateLocomotion(turning: boolean) {
    if (state === "attacking" || state === "roaring") return;
    play(state === "walking" || turning ? "walk" : "idle");
  }

  function updateBehavior(delta: number) {
    if (!behavior || !head) return;
    if (!config.roaming && !dragging) {
      if (spin) {
        // A released drag coasts to a stop; the model then paces around it.
        baseHeading += spin * delta;
        spin *= Math.exp(-delta * 2.5);
        if (Math.abs(spin) < 0.05) spin = 0;
      }
      // On a pedestal "walking" is pacing: a slow turn one way and back.
      desiredHeading = baseHeading + (state === "walking" ? Math.sin(paceTime * 0.9) * MathUtils.degToRad(28) : 0);
      paceTime = state === "walking" ? paceTime + delta : 0;
    }
    const remaining = MathUtils.euclideanModulo(desiredHeading - actor.rotation.y + Math.PI, Math.PI * 2) - Math.PI;
    // A critically damped spring: turns accelerate and settle like a body would.
    const stiffness = dragging || spin ? 60 : 9;
    turnVelocity += (stiffness * remaining - 2 * Math.sqrt(stiffness) * turnVelocity) * delta;
    const maxTurn = dragging || spin ? 12 : config.roaming ? 2.2 : 1.4;
    turnVelocity = MathUtils.clamp(turnVelocity, -maxTurn, maxTurn);
    actor.rotation.y += turnVelocity * delta;
    const turning = Math.abs(remaining) > 0.12 || Math.abs(turnVelocity) > 0.3;
    forward.set(0, 0, 1).applyQuaternion(actor.quaternion);
    scene.updateMatrixWorld(true);
    head.getWorldPosition(headWorld);
    headScreen.copy(headWorld).project(camera);
    noseScreen.copy(headWorld).addScaledVector(forward, 0.65).project(camera);
    const px = pointer ? (pointer.x - noseScreen.x) * viewport.width / 2 : Infinity;
    const py = pointer ? (pointer.y - noseScreen.y) * viewport.height / 2 : Infinity;
    const nearFront = Math.hypot(px, py) < config.behavior!.cursorRadius;
    const frame = behavior.step(delta, { nearFront: nearFront || dragging, travel });
    travel = 0;
    changeState(frame);
    updateLocomotion(turning);
    const targetX = pointer && nearFront ? MathUtils.clamp((pointer.x - headScreen.x) * 1.2, -0.28, 0.28) : state === "looking" ? Math.sin(frame.elapsed * 1.8) * 0.18 : 0;
    const targetY = pointer && nearFront ? MathUtils.clamp((pointer.y - headScreen.y) * 0.8, -0.15, 0.15) : state === "looking" ? Math.sin(frame.elapsed) * 0.06 : 0;
    const smoothing = 1 - Math.exp(-delta * 7);
    gazeX = MathUtils.lerp(gazeX, targetX, smoothing);
    gazeY = MathUtils.lerp(gazeY, targetY, smoothing);
    const emphasis = Math.sin(frame.progress * Math.PI);
    // A dedicated roar clip already lifts the head; only add a touch on top.
    const roar = state === "roaring" ? emphasis * (roarClip ? 0.25 : 1) : 0;
    const warning = state === "alert" ? Math.sin(frame.elapsed * 11) * 0.035 : 0;
    headOffset.setFromEuler(euler.set(-gazeY - roar * 0.12, gazeX + warning, state === "alert" ? -0.08 : 0));
    neckOffset.setFromEuler(euler.set(-roar * 0.14, gazeX * 0.3, 0));
    head.quaternion.multiply(headOffset).normalize();
    neck?.quaternion.multiply(neckOffset).normalize();
    const lunge = state === "attacking" ? Math.pow(emphasis, 2) * 0.42 : 0;
    // The page slides the canvas at constant speed; surge the body within it
    // so the planted foot stays on the ground (no moonwalking).
    let surge: number;
    if (config.roaming && state === "walking" && !turning && worldGait) {
      const direction = Math.sign(Math.sin(actor.rotation.y)) || 1;
      surgeDirection = direction;
      const samples = feet.map((foot) => {
        foot.getWorldPosition(footWorld);
        return { x: (footWorld.x - actor.position.x) * direction, y: footWorld.y };
      });
      const speed = worldGait * config.roaming.tempo * Math.sin(MathUtils.degToRad(ROAMING_PROFILE));
      surge = footLock.step(delta, samples, speed) * direction;
    } else surge = footLock.relax(delta) * surgeDirection;
    actor.position.copy(origin).addScaledVector(forward, lunge);
    actor.position.x += surge;
    wireframe.setActivity(state === "attacking" ? 1 : state === "roaring" ? roar * 0.6 : frame.agitation * 0.7);
    applyPosture(delta, remaining);
  }

  function tick(time: number) {
    if (disposed || !visible || reduced || !config.animate) return;
    if (time - previous >= 1000 / 30) {
      const delta = previous ? Math.min((time - previous) / 1000, 0.1) : 0;
      previous = time;
      removePosture();
      removeGaze();
      removeJointOffsets(jointOffsets);
      mixer.update(delta);
      applyJointOffsets(jointOffsets);
      updateBehavior(delta);
      render();
    }
    scheduleFrame();
  }

  function scheduleFrame() {
    if (typeof requestAnimationFrame === "function") {
      const frame = requestAnimationFrame(tick);
      cancelFrame = () => cancelAnimationFrame(frame);
    } else {
      const timer = setTimeout(() => tick(performance.now()), 1000 / 30);
      cancelFrame = () => clearTimeout(timer);
    }
  }

  function sync() {
    cancelFrame();
    previous = 0;
    if (!visible || disposed) return;
    render();
    if (!reduced && config.animate) scheduleFrame();
  }

  renderer.onRestored(() => { resize(); sync(); });
  resize();
  try {
    await renderer.compile(scene, camera);
  } catch (error) {
    renderer.release();
    throw error;
  }
  ready = true;
  render();

  return {
    resize,
    setVisible(value) {
      visible = value;
      if (!value) { pointer = null; travel = 0; }
      sync();
    },
    setReducedMotion(value) {
      if (!value && reduced && behavior) {
        changeState({ state: "idle", elapsed: 0, progress: 0, agitation: 0 }, true);
      }
      if (value && !reduced) {
        removePosture();
        removeGaze();
        turnVelocity = 0;
        spin = 0;
        dragging = false;
        behavior?.reset();
        state = "idle";
        onBehaviorChange?.(state);
        actor.position.copy(origin);
        if (!config.roaming) { actor.rotation.y = baseHeading; desiredHeading = baseHeading; paceTime = 0; }
        wireframe.setActivity(0);
        pointer = null;
        travel = 0;
      }
      reduced = value;
      sync();
    },
    setPointer(value) {
      if (reduced || !visible || !config.animate) return;
      if (value && pointer) travel += Math.hypot((value.x - pointer.x) * viewport.width / 2, (value.y - pointer.y) * viewport.height / 2);
      pointer = value;
      if (!value) travel = 0;
    },
    setHeading(degrees) {
      if (config.roaming) desiredHeading = MathUtils.degToRad(degrees);
    },
    drag(degrees) {
      if (!config.interactive || reduced || !visible) return;
      if (!dragging) { dragging = true; spin = 0; desiredHeading = actor.rotation.y; }
      desiredHeading += MathUtils.degToRad(degrees);
      // Being spun around is provoking: it counts like cursor passes.
      travel += Math.abs(degrees) * 0.6;
    },
    arrive(final) {
      behavior?.arrive(final);
    },
    release(degreesPerSecond) {
      if (!dragging) return;
      dragging = false;
      baseHeading = desiredHeading;
      paceTime = 0;
      spin = MathUtils.clamp(MathUtils.degToRad(degreesPerSecond), -9, 9);
    },
    rotate(degrees) {
      if (!config.interactive || !visible) return;
      dragging = false;
      spin = 0;
      turnVelocity = 0;
      actor.rotation.y = degrees === null ? MathUtils.degToRad(config.rotation[1]) : actor.rotation.y + MathUtils.degToRad(degrees);
      baseHeading = actor.rotation.y;
      desiredHeading = baseHeading;
      paceTime = 0;
      render();
    },
    dispose() {
      disposed = true;
      cancelFrame();
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      wireframe.dispose();
      renderer.release();
    },
  };
}
