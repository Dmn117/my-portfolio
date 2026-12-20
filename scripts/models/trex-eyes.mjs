// Gives the Quaternius T. rex (CC0) its own eye material. Each eye is a flat
// inset of four triangles inside the Green hide; moving them into an `Eye`
// primitive that reuses the same vertices lets the renderer fill the socket
// with colour. Geometry, rig and clips stay untouched.
//
// Run once on the pristine file:
//   git checkout 119350b -- public/models/trex.glb
//   node scripts/models/trex-eyes.mjs
import { openGlb } from './glb-edit.mjs';

const { gltf, read, add, save } = openGlb(new URL('../../public/models/trex.glb', import.meta.url));
if (gltf.materials.some((material) => material.name === 'Eye')) {
  console.error('The eyes already exist. Restore the original GLB first.');
  process.exit(1);
}
const mesh = gltf.meshes[0];
const hide = mesh.primitives.find((primitive) => gltf.materials[primitive.material].name === 'Green');
// Triangle numbers inside Green: the left and right sockets.
const EYES = new Set([56, 57, 58, 59, 543, 544, 545, 546]);

const indices = read(hide.indices);
const kept = [], eyes = [];
for (let face = 0; face < indices.length / 3; face++) {
  (EYES.has(face) ? eyes : kept).push(...indices.subarray(face * 3, face * 3 + 3));
}
if (eyes.length !== EYES.size * 3) throw new Error('Eye faces not found');
hide.indices = add(new Uint16Array(kept), 'SCALAR', 34963);
const material = gltf.materials.push({
  name: 'Eye',
  pbrMetallicRoughness: { baseColorFactor: [0.95, 0.62, 0.1, 1], metallicFactor: 0, roughnessFactor: 0.6 },
}) - 1;
mesh.primitives.push({ ...hide, material, indices: add(new Uint16Array(eyes), 'SCALAR', 34963) });

const output = save('scripts/models/trex-eyes.mjs');
console.log({ bytes: output.length, eyeTriangles: eyes.length / 3 });
