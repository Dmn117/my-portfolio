// Opens the mouth of the Quaternius Velociraptor (CC0) without remeshing it.
// The lower jaw is already its own material (LightBrown) along the lip line,
// so moving those vertices to a new Jaw bone parts the lips. The script then
// adds a palate, a mouth floor, teeth, filled eye sockets, a jaw track for every clip
// and a Roar clip built on top of Idle. Everything else stays byte-identical.
//
// Run once on the pristine file:
//   git checkout 119350b -- public/models/velociraptor.glb
//   node scripts/models/velociraptor-jaw.mjs
import {
  AnimationMixer, Matrix4, PropertyBinding, Quaternion, Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { openGlb } from './glb-edit.mjs';

const { gltf, source, read, write, add, save } = openGlb(new URL('../../public/models/velociraptor.glb', import.meta.url));
if (gltf.nodes.some((node) => node.name === 'Jaw')) {
  console.error('The jaw already exists. Restore the original GLB first.');
  process.exit(1);
}

const skin = gltf.skins[0];
const HEAD = skin.joints.indexOf(gltf.nodes.findIndex((node) => node.name === 'Head'));
const JAW = skin.joints.length;
const mesh = gltf.meshes[0];
const material = (name) => mesh.primitives.find((p) => gltf.materials[p.material].name === name);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- snout ----
// A longer, narrower muzzle with the low, slightly concave top of a
// dromaeosaur. The edit depends on position only, so seams stay closed.
function reshape(x, y, z) {
  if (y < 4.4 || z < 4.45) return [x, y, z];
  const s = smooth(4.45, 5.16, z);
  const dip = y > 4.95 ? 0.045 * Math.sin(Math.PI * smooth(4.45, 5.1, z)) : 0;
  return [x * (1 - 0.14 * s), y - dip, z + 0.12 * s * s];
}
const surfaces = ['Brown', 'LightBrown', 'Black'].map((name) => {
  const primitive = material(name);
  const position = read(primitive.attributes.POSITION);
  const joints = read(primitive.attributes.JOINTS_0);
  const weights = read(primitive.attributes.WEIGHTS_0);
  for (let i = 0; i < position.length; i += 3) {
    const [x, y, z] = reshape(position[i], position[i + 1], position[i + 2]);
    position.set([x, y, z], i);
  }
  return { name, primitive, position, joints, weights };
});
const [brown, lower] = surfaces;
const headWeight = (surface, v) => {
  let w = 0;
  for (let k = 0; k < 4; k++) if (surface.joints[v * 4 + k] === HEAD) w += surface.weights[v * 4 + k];
  return w;
};

// ------------------------------------------------------------------ jaw ----
// The hinge sits behind the corner of the mouth; the corner itself stays on
// the skull so the lips meet there like a real gape.
const hinge = new Vector3(0, 4.82, 3.7);
function shiftToJaw(surface, v, share) {
  const slots = [0, 1, 2, 3].map((k) => [surface.joints[v * 4 + k], surface.weights[v * 4 + k]]);
  const head = slots.find(([joint]) => joint === HEAD);
  if (!head || share <= 0) return;
  const moved = head[1] * share;
  head[1] -= moved;
  slots.push([JAW, moved]);
  const kept = slots.filter(([, w]) => w > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = kept.reduce((sum, [, w]) => sum + w, 0);
  for (let k = 0; k < 4; k++) {
    surface.joints[v * 4 + k] = kept[k]?.[0] ?? 0;
    surface.weights[v * 4 + k] = kept[k] ? kept[k][1] / total : 0;
  }
}
for (let v = 0; v < lower.position.length / 3; v++) {
  const [, y, z] = lower.position.subarray(v * 3, v * 3 + 3);
  if (y < 4.95 && headWeight(lower, v) > 0.05) shiftToJaw(lower, v, smooth(3.72, 4.08, z));
}

// Lip line: positions both materials share in front of the hinge.
const key = (p) => p.map((c) => c.toFixed(4)).join();
const upperSeam = new Map();
for (let v = 0; v < brown.position.length / 3; v++) {
  const p = Array.from(brown.position.subarray(v * 3, v * 3 + 3));
  if (p[2] > 3.6 && p[1] > 4.6) upperSeam.set(key(p), { p, surface: brown, v });
}
const seam = [];
for (let v = 0; v < lower.position.length / 3; v++) {
  const p = Array.from(lower.position.subarray(v * 3, v * 3 + 3));
  const match = upperSeam.get(key(p));
  if (match && !seam.some((s) => key(s.p) === key(p))) seam.push({ p, upper: match, lower: { surface: lower, v } });
}
const tipPoint = seam.filter((s) => Math.abs(s.p[0]) < 1e-3).sort((a, b) => b.p[2] - a.p[2])[0];
const side = (sign) => seam.filter((s) => s.p[0] * sign > 1e-3).sort((a, b) => b.p[2] - a.p[2]);
if (!tipPoint || side(1).length < 4) throw new Error('Lip line not found');

// --------------------------------------------------------- new surfaces ----
const parts = new Map();
function partOf(name) {
  if (!parts.has(name)) parts.set(name, { positions: [], joints: [], weights: [], indices: [] });
  return parts.get(name);
}
const skinOf = ({ surface, v }) => ({
  joints: Array.from(surface.joints.subarray(v * 4, v * 4 + 4)),
  weights: Array.from(surface.weights.subarray(v * 4, v * 4 + 4)),
});
function vertex(name, position, binding) {
  const part = partOf(name);
  part.positions.push(...position);
  part.joints.push(...binding.joints);
  part.weights.push(...binding.weights);
  return part.positions.length / 3 - 1;
}
// Winding faces away from `outside`, so front-face culling keeps them visible.
function triangle(name, a, b, c, outside) {
  const { positions, indices } = partOf(name);
  const at = (i) => new Vector3().fromArray(positions, i * 3);
  const normal = at(b).sub(at(a)).cross(at(c).sub(at(a)));
  const toward = at(a).add(at(b)).add(at(c)).divideScalar(3).sub(new Vector3(...outside));
  indices.push(...(normal.dot(toward) >= 0 ? [a, b, c] : [a, c, b]));
}

// Palate and mouth floor close the head along the lip line. Each face is a
// strip between both sides, ending at the tip of the snout.
for (const [name, lift, half, outward] of [['Gum', 0.025, 'upper', [0, -50, 0]], ['Gum', -0.025, 'lower', [0, 50, 0]]]) {
  const point = (s) => vertex(name, [s.p[0] * 0.96, s.p[1] + lift, s.p[2]], skinOf(s[half]));
  const left = side(1).map(point), right = side(-1).map(point), tip = point(tipPoint);
  triangle(name, tip, left[0], right[0], outward);
  for (let i = 0; i + 1 < left.length; i++) {
    triangle(name, left[i], left[i + 1], right[i + 1], outward);
    triangle(name, left[i], right[i + 1], right[i], outward);
  }
}

// Velociraptor teeth: many small, evenly sized, widely spaced and strongly
// recurved blades (about 26–28 per side in the upper jaw). Low poly keeps
// fewer, but with the same even rhythm, not the stout fangs of a tyrannosaur.
function along(points, z) {
  const found = points.findIndex((s) => s.p[2] <= z);
  const k = found === -1 ? points.length - 1 : Math.max(1, found);
  const a = points[k - 1], b = points[k];
  const t = a === b ? 0 : (z - a.p[2]) / (b.p[2] - a.p[2]);
  return { p: a.p.map((c, i) => c + (b.p[i] - c) * t), nearest: t < 0.5 ? a : b };
}
for (const sign of [1, -1]) {
  const row = [tipPoint, ...side(sign)];
  for (const [half, count, first, last, size, inset, direction] of [
    ['upper', 14, 5.2, 3.86, 0.062, 0.92, -1],
    ['lower', 13, 5.12, 3.95, 0.052, 0.84, 1],
  ]) {
    for (let i = 0; i < count; i++) {
      const z = first + (last - first) * (i + 0.5) / count;
      const { p, nearest } = along(row, z);
      const x = Math.max(Math.abs(p[0]) * inset, 0.06) * sign;
      const y = p[1] - direction * 0.012;
      const length = size * (0.85 + 0.15 * Math.sin(Math.PI * (i + 0.5) / count));
      const binding = skinOf(nearest[half]);
      const base = [[x, y, z + 0.024], [x - 0.014 * sign, y, z - 0.022], [x + 0.012 * sign, y, z - 0.022]]
        .map((q) => vertex('Enamel', q, binding));
      const peak = vertex('Enamel', [x, y + direction * length, z - 0.036], binding);
      const inside = [x - 0.002 * sign, y + direction * length * 0.25, z - 0.008];
      triangle('Enamel', base[0], base[1], base[2], [x, y + direction * 9, z]);
      triangle('Enamel', base[0], base[1], peak, inside);
      triangle('Enamel', base[1], base[2], peak, inside);
      triangle('Enamel', base[2], base[0], peak, inside);
    }
  }
}

// Eye: the model already has a shallow socket on each cheek, five faces of
// the Brown hide (its floor and back wall; the long slivers around the rim
// stay hide, or the glow would streak out of the socket). They move to an `Eye` primitive that shares Brown's
// vertices, so the renderer can fill the hollow without new geometry.
const hide = surfaces.find((surface) => surface.name === 'Brown');
const hideIndices = read(hide.primitive.indices);
const faceMiddle = (face) => [0, 1, 2].reduce((sum, k) => sum.add(
  new Vector3().fromArray(hide.position, hideIndices[face * 3 + k] * 3)), new Vector3()).divideScalar(3);
const SOCKET = [340, 341, 343, 344, 345];
const sockets = new Set(SOCKET);
for (const face of SOCKET) {
  const mirror = faceMiddle(face).multiply(new Vector3(-1, 1, 1));
  let best = -1, distance = Infinity;
  for (let other = 0; other < hideIndices.length / 3; other++) {
    const d = faceMiddle(other).distanceTo(mirror);
    if (d < distance) { distance = d; best = other; }
  }
  if (distance > 1e-4) throw new Error(`No mirror for socket face ${face}`);
  sockets.add(best);
}

// ------------------------------------------------------- write geometry ----
for (const surface of surfaces) {
  write(surface.primitive.attributes.POSITION, surface.position);
  write(surface.primitive.attributes.JOINTS_0, surface.joints);
  write(surface.primitive.attributes.WEIGHTS_0, surface.weights);
  const accessor = gltf.accessors[surface.primitive.attributes.POSITION];
  for (let c = 0; c < 3; c++) {
    const values = surface.position.filter((_, i) => i % 3 === c);
    accessor.min[c] = Math.min(...values);
    accessor.max[c] = Math.max(...values);
  }
}
const colors = { Gum: [0.36, 0.05, 0.06, 1], Enamel: [0.92, 0.86, 0.7, 1] };
for (const [name, part] of parts) {
  const normals = new Float32Array(part.positions.length);
  for (let i = 0; i < part.indices.length; i += 3) {
    const [a, b, c] = part.indices.slice(i, i + 3).map((k) => new Vector3().fromArray(part.positions, k * 3));
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    for (const k of part.indices.slice(i, i + 3)) for (let d = 0; d < 3; d++) normals[k * 3 + d] += n.getComponent(d);
  }
  for (let i = 0; i < normals.length; i += 3) {
    const n = new Vector3().fromArray(normals, i).normalize();
    normals.set(n.toArray(), i);
  }
  const materialIndex = gltf.materials.push({
    name, doubleSided: false,
    pbrMetallicRoughness: { baseColorFactor: colors[name], metallicFactor: 0, roughnessFactor: 0.6 },
  }) - 1;
  mesh.primitives.push({
    material: materialIndex,
    indices: add(new Uint16Array(part.indices), 'SCALAR', 34963),
    attributes: {
      POSITION: add(new Float32Array(part.positions), 'VEC3', 34962, true),
      NORMAL: add(normals, 'VEC3', 34962),
      JOINTS_0: add(new Uint8Array(part.joints), 'VEC4', 34962),
      WEIGHTS_0: add(new Float32Array(part.weights), 'VEC4', 34962),
    },
  });
}

{
  const kept = [], eyes = [];
  for (let face = 0; face < hideIndices.length / 3; face++) {
    (sockets.has(face) ? eyes : kept).push(...hideIndices.subarray(face * 3, face * 3 + 3));
  }
  hide.primitive.indices = add(new Uint16Array(kept), 'SCALAR', 34963);
  const material = gltf.materials.push({
    name: 'Eye',
    pbrMetallicRoughness: { baseColorFactor: [0.95, 0.62, 0.1, 1], metallicFactor: 0, roughnessFactor: 0.6 },
  }) - 1;
  mesh.primitives.push({ ...hide.primitive, material, indices: add(new Uint16Array(eyes), 'SCALAR', 34963) });
  parts.set('Eye', { indices: eyes });
}

// ------------------------------------------------------------- the bone ----
const inverseBinds = read(skin.inverseBindMatrices);
const headWorld = new Matrix4().fromArray(inverseBinds, HEAD * 16).invert();
const local = hinge.clone().applyMatrix4(headWorld.clone().invert());
const headNode = gltf.nodes.findIndex((node) => node.name === 'Head');
const jawNode = gltf.nodes.push({ name: 'Jaw', translation: local.toArray() }) - 1;
(gltf.nodes[headNode].children ??= []).push(jawNode);
skin.joints.push(jawNode);
const jawInverse = new Matrix4().copy(headWorld).multiply(new Matrix4().makeTranslation(local.x, local.y, local.z)).invert();
skin.inverseBindMatrices = add(new Float32Array([...inverseBinds, ...jawInverse.toArray()]), 'MAT4');
// Opening turns the jaw about the skull's lateral axis.
const axis = new Vector3(1, 0, 0).transformDirection(headWorld.clone().invert()).normalize();
const jawRotation = (degrees) => new Quaternion().setFromAxisAngle(axis, degrees * Math.PI / 180).toArray();

// ------------------------------------------------------------ the clips ----
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const pulse = (t, a, b, c) => ease((t - a) / (b - a)) * ease((c - t) / (c - b));
const hold = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
const cycle = (t, n = 1) => 0.5 - 0.5 * Math.cos(2 * Math.PI * n * t);
// Degrees of gape over the normalised time of each clip. Loops close on
// themselves; the bite opens during the recoil and snaps shut on contact.
const gape = {
  Idle: (t) => 1.5 + 2.5 * cycle(t) + 6 * pulse(t, 0.55, 0.62, 0.72),
  Walk: (t) => 2 + 2 * cycle(t, 2),
  Run: (t) => 8 + 5 * cycle(t),
  Jump: (t) => 3 + 16 * pulse(t, 0.15, 0.4, 0.85),
  Death: (t) => 3 + 24 * ease(t / 0.55),
  Attack: (t) => 2 + 44 * hold(t, 0.1, 0.34, 0.42, 0.47) + 9 * pulse(t, 0.52, 0.6, 0.72),
};
const FPS = 30;
for (const animation of gltf.animations) {
  const clip = animation.name.replace('Velociraptor_', '');
  // Some takes freeze their last pose for a while and the renderer trims
  // that tail, so the jaw moves only within the active part of the clip.
  let duration = 0;
  for (const s of animation.samplers) {
    const times = read(s.input), values = read(s.output);
    const size = values.length / times.length, last = times.length - 1;
    let index = last;
    const differs = (a, b) => Array.from({ length: size }, (_, k) => k).some((k) => Math.abs(values[a * size + k] - values[b * size + k]) > 1e-4);
    while (index > 0 && !differs(index - 1, last)) index--;
    duration = Math.max(duration, times[index]);
  }
  const frames = Math.max(2, Math.round(duration * FPS) + 1);
  const times = Float32Array.from({ length: frames }, (_, i) => duration * i / (frames - 1));
  const values = Float32Array.from(Array.from(times, (time) => jawRotation(gape[clip](time / duration))).flat());
  const sampler = animation.samplers.push({ input: add(times, 'SCALAR', undefined, true), output: add(values, 'VEC4'), interpolation: 'LINEAR' }) - 1;
  animation.channels.push({ sampler, target: { node: jawNode, path: 'rotation' } });
}

// Roar: Idle underneath, a short breath in, then the neck rises, the chest
// lifts and the jaws open wide with a tremor before settling back.
const three = await new Promise((resolve, reject) => new GLTFLoader().parse(
  source.buffer.slice(source.byteOffset, source.byteOffset + source.length), '', resolve, reject));
const model = three.scene;
const mixer = new AnimationMixer(model);
mixer.clipAction(three.animations.find((clip) => clip.name === 'Velociraptor_Idle')).play();
const bones = skin.joints.slice(0, JAW).map((index) => ({
  index, object: model.getObjectByName(PropertyBinding.sanitizeNodeName(gltf.nodes[index].name)),
}));
const ROAR = 1.25;
const roarFrames = Math.round(ROAR * FPS) + 1;
const roarTimes = Float32Array.from({ length: roarFrames }, (_, i) => ROAR * i / (roarFrames - 1));
const tracks = new Map(bones.flatMap(({ index }) => ['translation', 'rotation', 'scale'].map((path) => [`${index}.${path}`, []])));
const jawTrack = [];
const lateral = new Vector3(1, 0, 0), vertical = new Vector3(0, 1, 0);
function turn(object, worldAxis, degrees) {
  const parent = object.parent.getWorldQuaternion(new Quaternion());
  const world = object.getWorldQuaternion(new Quaternion());
  const delta = new Quaternion().setFromAxisAngle(worldAxis, degrees * Math.PI / 180);
  object.quaternion.copy(parent.invert().multiply(delta.multiply(world)));
  object.updateMatrixWorld(true);
}
// The mixer skips properties whose value did not change, so restore the
// rest pose first; otherwise the offsets below would pile up frame by frame.
const rest = bones.map(({ object }) => [object.position.clone(), object.quaternion.clone(), object.scale.clone()]);
for (const time of roarTimes) {
  const t = time / ROAR;
  bones.forEach(({ object }, i) => {
    object.position.copy(rest[i][0]); object.quaternion.copy(rest[i][1]); object.scale.copy(rest[i][2]);
  });
  mixer.setTime(time);
  model.updateMatrixWorld(true);
  const inhale = pulse(t, 0, 0.12, 0.26);
  const rise = hold(t, 0.14, 0.36, 0.78, 1);
  const call = hold(t, 0.22, 0.4, 0.74, 0.94);
  const tremor = call * Math.sin(2 * Math.PI * 14 * time);
  const sweep = call * Math.sin(Math.PI * clamp((t - 0.3) / 0.55));
  // Negative turns about the lateral axis lift the snout.
  turn(model.getObjectByName('Shoulders'), lateral, 3 * inhale - 3 * rise);
  turn(model.getObjectByName('Neck'), lateral, 6 * inhale - 9 * rise);
  turn(model.getObjectByName('Neck'), vertical, 8 * sweep - 4 * call);
  turn(model.getObjectByName('Head'), lateral, 3 * inhale - 9 * rise + 1.5 * tremor);
  turn(model.getObjectByName('Head'), vertical, 1.2 * tremor);
  for (const { index, object } of bones) {
    tracks.get(`${index}.translation`).push(object.position.toArray());
    tracks.get(`${index}.rotation`).push(object.quaternion.toArray());
    tracks.get(`${index}.scale`).push(object.scale.toArray());
  }
  jawTrack.push(jawRotation(2 + 46 * call + 3 * tremor - 2 * inhale));
}
const roar = { name: 'Velociraptor_Roar', channels: [], samplers: [] };
const fullInput = add(roarTimes, 'SCALAR', undefined, true);
const stillInput = add(new Float32Array([0, ROAR]), 'SCALAR', undefined, true);
const channel = (node, path, frames) => {
  const still = frames.every((frame) => frame.every((value, i) => Math.abs(value - frames[0][i]) < 1e-6));
  const values = new Float32Array((still ? [frames[0], frames[0]] : frames).flat());
  const sampler = roar.samplers.push({
    input: still ? stillInput : fullInput,
    output: add(values, frames[0].length === 4 ? 'VEC4' : 'VEC3'),
    interpolation: still ? 'STEP' : 'LINEAR',
  }) - 1;
  roar.channels.push({ sampler, target: { node, path } });
};
for (const [track, frames] of tracks) {
  const [node, path] = track.split('.');
  channel(Number(node), path, frames);
}
channel(jawNode, 'rotation', jawTrack);
gltf.animations.push(roar);

// ---------------------------------------------------------------- write ----
const output = save('scripts/models/velociraptor-jaw.mjs');
const triangles = mesh.primitives.reduce((sum, p) => sum + gltf.accessors[p.indices].count / 3, 0);
console.log({ bytes: output.length, triangles, bones: skin.joints.length, animations: gltf.animations.length,
  seam: seam.length, parts: Object.fromEntries([...parts].map(([name, part]) => [name, part.indices.length / 3])) });
