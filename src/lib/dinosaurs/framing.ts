import {
  AnimationMixer,
  Box3,
  LoopOnce,
  MathUtils,
  Matrix4,
  OrthographicCamera,
  Vector3,
} from "three";
import type { AnimationClip, Object3D, PerspectiveCamera, Quaternion } from "three";
import { applyJointOffsets, removeJointOffsets } from "./rig";
import type { JointOffset } from "./rig";

export function measureAnimationBounds(
  model: Object3D,
  clips: AnimationClip[],
  joints: JointOffset[],
) {
  const mixer = new AnimationMixer(model);
  const bounds = new Box3();
  const sample = new Box3();

  // A fixed envelope avoids camera movement when the head or tail changes pose.
  for (const clip of clips) {
    const action = mixer.clipAction(clip).setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    // 60 Hz catches fast sweeps such as the sauropod tail whip between samples.
    const steps = Math.ceil(clip.duration * 60);
    for (let step = 0; step <= steps; step++) {
      mixer.setTime(clip.duration * step / steps);
      applyJointOffsets(joints);
      model.updateMatrixWorld(true);
      bounds.union(sample.setFromObject(model, true));
      removeJointOffsets(joints);
    }
    action.stop();
  }
  mixer.uncacheRoot(model);
  model.updateMatrixWorld(true);
  return bounds;
}

export function fitDinosaurCamera(
  camera: PerspectiveCamera | OrthographicCamera,
  bounds: Box3,
  aspect = camera instanceof OrthographicCamera ? 1 : camera.aspect,
  /** Rest the feet near the bottom edge instead of centering vertically. */
  anchorBottom = false,
  padding = 1.12,
) {
  const target = bounds.getCenter(new Vector3());
  const direction = new Vector3(0, 0.1, 1).normalize();
  camera.position.copy(target).add(direction);
  camera.lookAt(target);
  const inverse = camera.quaternion.clone().invert();
  if (camera instanceof OrthographicCamera) {
    const viewBounds = bounds.clone().translate(target.clone().negate());
    viewBounds.applyMatrix4(new Matrix4().makeRotationFromQuaternion(inverse));
    const size = viewBounds.getSize(new Vector3());
    const halfHeight = Math.max(size.y / 2, size.x / (2 * aspect)) * padding;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    const distance = size.length() + 1;
    camera.far = Math.max(100, distance + size.z);
    camera.position.copy(target).addScaledVector(direction, distance);
    if (anchorBottom) {
      // Raising the camera lowers the subject onto its pedestal.
      const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(up, Math.max(0, halfHeight - size.y * 0.54));
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    return;
  }
  camera.aspect = aspect;
  const tangentY = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const tangentX = tangentY * camera.aspect;
  const corner = new Vector3();
  let distance = camera.near;

  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        corner.set(x, y, z).sub(target).applyQuaternion(inverse);
        distance = Math.max(
          distance,
          corner.z + Math.abs(corner.x) * padding / tangentX,
          corner.z + Math.abs(corner.y) * padding / tangentY,
          corner.z + camera.near,
        );
      }
    }
  }
  camera.position.copy(target).addScaledVector(direction, distance);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

/**
 * Drops a frozen tail at the end of a clip. Some exports hold the last pose
 * for half the loop (the Velociraptor walk stands still from 1.2 s to 2.4 s),
 * which reads as gliding when the body keeps travelling.
 */
export function trimFrozenTail(clip: AnimationClip) {
  let end = 0;
  for (const track of clip.tracks) {
    const size = track.getValueSize();
    const last = track.values.length / size - 1;
    let index = last;
    const differs = (a: number, b: number) => {
      for (let k = 0; k < size; k++) {
        if (Math.abs(track.values[a * size + k] - track.values[b * size + k]) > 1e-4) return true;
      }
      return false;
    };
    while (index > 0 && !differs(index - 1, last)) index--;
    end = Math.max(end, track.times[index]);
  }
  if (end > clip.duration * 0.25 && end < clip.duration - 1e-3) {
    clip.duration = end;
    clip.trim();
  }
  return clip;
}

/**
 * Ground speed of an in-place walk cycle, in model units per second.
 * While a foot is planted it slides backwards at the speed the body should
 * travel. A least-squares slope over each planted phase gives the constant
 * speed with the least visible skating.
 */
export function measureGaitSpeed(model: Object3D, clip: AnimationClip, feet: string[]) {
  const bones = feet.map((name) => model.getObjectByName(name)).filter((bone) => !!bone);
  if (!bones.length) return 0;
  // Stopping an action does not reliably restore every bone; snapshot instead.
  const rest: [Object3D, Vector3, Quaternion, Vector3][] = [];
  model.traverse((node) => rest.push([node, node.position.clone(), node.quaternion.clone(), node.scale.clone()]));
  const mixer = new AnimationMixer(model);
  const action = mixer.clipAction(clip);
  action.play();
  const steps = Math.ceil(clip.duration * 60);
  const samples = bones.map(() => [] as Vector3[]);
  for (let step = 0; step <= steps; step++) {
    mixer.setTime(clip.duration * step / steps);
    model.updateMatrixWorld(true);
    bones.forEach((bone, index) => samples[index].push(bone.getWorldPosition(new Vector3())));
  }
  action.stop();
  mixer.uncacheRoot(model);
  for (const [node, position, quaternion, scale] of rest) {
    node.position.copy(position);
    node.quaternion.copy(quaternion);
    node.scale.copy(scale);
  }
  model.updateMatrixWorld(true);
  const dt = clip.duration / steps;
  let weighted = 0;
  let weight = 0;
  for (const points of samples) {
    const low = Math.min(...points.map((point) => point.y));
    const high = Math.max(...points.map((point) => point.y));
    let run: number[] = [];
    const flush = () => {
      if (run.length >= 4) {
        // Slope of -z over time (forward is +z, so a planted foot moves to -z).
        const n = run.length;
        const meanT = run.reduce((sum, index) => sum + index * dt, 0) / n;
        const meanZ = run.reduce((sum, index) => sum - points[index].z, 0) / n;
        let covariance = 0;
        let variance = 0;
        for (const index of run) {
          covariance += (index * dt - meanT) * (-points[index].z - meanZ);
          variance += (index * dt - meanT) ** 2;
        }
        const slope = covariance / variance;
        if (slope > 0) { weighted += slope * n; weight += n; }
      }
      run = [];
    };
    points.forEach((point, index) => {
      if (point.y <= low + (high - low) * 0.1) run.push(index);
      else flush();
    });
    flush();
  }
  return weight ? weighted / weight : 0;
}

export interface FootSample {
  /** Position along the travel axis, in the body's own frame. */
  x: number;
  /** Height above the ground. */
  y: number;
}

/**
 * Foot locking: the page moves the creature at a constant speed, but a real
 * stride surges and eases. The returned offset nudges the body along the
 * travel axis so the planted foot stays fixed on the ground. Recentring
 * follows a slow running mean rather than zero, so it barely shows as slip.
 */
export function createFootLock(recentre = 2.5, limit = Infinity) {
  let offset = 0;
  let centre = 0;
  let lift = 0;
  let planted = -1;
  let previous: number[] | null = null;
  let walked = 0;
  return {
    step(delta: number, feet: FootSample[], velocity: number) {
      const heights = feet.map((foot) => foot.y);
      lift = Math.max(lift, Math.max(...heights) - Math.min(...heights));
      let lowest = 0;
      feet.forEach((foot, index) => { if (foot.y < feet[lowest].y) lowest = index; });
      // During double support keep the foot already locked instead of flickering.
      if (planted < 0 || feet[planted].y > feet[lowest].y + lift * 0.05) planted = lowest;
      if (previous) offset -= feet[planted].x - previous[planted] + velocity * delta;
      previous = feet.map((foot) => foot.x);
      // Settle the centre quickly while setting off, then let it drift slowly.
      walked += delta;
      centre += (offset - centre) * (1 - Math.exp(-delta / (walked < 1.2 ? 0.3 : recentre)));
      return Math.min(limit, Math.max(-limit, offset - centre));
    },
    /** Eases back to the centre when not walking. */
    relax(delta: number) {
      previous = null;
      planted = -1;
      walked = 0;
      centre += (offset - centre) * (1 - Math.exp(-delta * 4));
      return offset - centre;
    },
  };
}
