import { readFile, writeFile } from 'node:fs/promises';
import { AnimationMixer, Box3, Color, Group, OrthographicCamera, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const root = new URL('../', import.meta.url);
const tokens = await readFile(new URL('design/tokens.css', root), 'utf8');
const token = name => tokens.match(new RegExp(`--${name}:\\s*([^;]+);`))[1].trim();
// Mirrors PART_STYLES and the `parts` registry of src/lib/dinosaurs: teeth and
// claws read as bone, the belly recedes, the hide keeps the species colour.
const PART_TONES = {
  body: { tone: 0, opacity: 0.66, width: 0.8 },
  belly: { tone: -0.35, opacity: 0.5, width: 0.7 },
  mouth: { tone: 0.18, opacity: 0.85, width: 0.9 },
  teeth: { tone: 0.7, opacity: 0.95, width: 1 },
  claws: { tone: 0.62, opacity: 0.95, width: 1 },
  eye: { tone: 0, opacity: 1, width: 1, fill: { lightness: 0.52, opacity: 1 } },
};
const PARTS = {
  trex: { LightYellow: 'teeth', Red: 'mouth', Black: 'claws', LightGreen: 'belly', Eye: 'eye' },
  velociraptor: { Black: 'claws', LightBrown: 'belly', Gum: 'mouth', Enamel: 'teeth', Eye: 'eye' },
  apatosaurus: { Material: { small: 'claws', large: 'belly', maxVertices: 60 } },
};
const order = ['belly', 'body', 'mouth', 'claws', 'teeth', 'eye'];

function islandParts(geometry, rule) {
  const position = geometry.attributes.position;
  if (typeof rule === 'string') return Array(position.count).fill(rule);
  const key = i => [position.getX(i), position.getY(i), position.getZ(i)].map(v => v.toFixed(4)).join();
  const parent = new Map();
  const find = k => { while (parent.get(k) !== k) k = parent.get(k); return k; };
  for (let i = 0; i < position.count; i++) parent.set(key(i), key(i));
  const index = geometry.index;
  for (let i = 0; i < index.count; i += 3) {
    const a = find(key(index.getX(i)));
    for (let k = 1; k < 3; k++) { const b = find(key(index.getX(i + k))); if (a !== b) parent.set(b, a); }
  }
  const sizes = new Map();
  for (let i = 0; i < position.count; i++) { const r = find(key(i)); sizes.set(r, (sizes.get(r) ?? 0) + 1); }
  return Array.from({ length: position.count }, (_, i) => sizes.get(find(key(i))) <= rule.maxVertices ? rule.small : rule.large);
}

function strokes(species, edges, dots, fills) {
  const base = new Color(token(`accent-${{ trex: 'red', velociraptor: 'indigo', apatosaurus: 'cyan' }[species]}`));
  const toned = tone => `#${base.clone().lerp(new Color(token(tone >= 0 ? 'foreground' : 'background')), Math.abs(tone)).getHexString()}`;
  // Same hue at full saturation, like the neon socket on screen.
  const neon = lightness => { const { h } = base.getHSL({}); return `#${new Color().setHSL(h, 1, lightness).getHexString()}`; };
  const groups = order.filter(part => edges[part]?.size).map(part => {
    const style = PART_TONES[part];
    const lines = [...edges[part]].map(edge => { const [a, b] = edge.split(' '); return `M${a}L${b}`; }).join('');
    const solid = style.fill && fills[part]?.length
      ? `<path fill="${neon(style.fill.lightness)}" fill-opacity="${style.fill.opacity}" d="${fills[part].join('')}"/>`
      : '';
    return `${solid}<g stroke="${style.fill ? neon(style.fill.lightness) : toned(style.tone)}" stroke-width="${style.width}" stroke-opacity="${style.opacity}"><path d="${lines}"/></g>`;
  }).join('');
  const nodes = order.flatMap(part => [...(dots[part] ?? [])].filter((_, i) => i % (part === 'body' || part === 'belly' ? 9 : 4) === 0)
    .map(p => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="1.3" fill="${toned(Math.max(0.1, PART_TONES[part].tone))}"/>`; })).join('');
  return `${groups}<g fill-opacity=".85">${nodes}</g>`;
}
// Mobile uses a static projection of the real rig instead of downloading WebGL.
for (const [species, heading] of [
  ['trex', -1.04],
  ['velociraptor', 1.1],
  ['apatosaurus', -1.13],
]) {
  const data = await readFile(new URL(`public/models/${species}.glb`, root));
  const gltf = await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), '');
  const model = gltf.scene;
  const idle = gltf.animations.find(clip => /Idle/.test(clip.name));
  const mixer = new AnimationMixer(model);
  mixer.clipAction(idle).play();
  mixer.setTime(idle.duration * 0.28);
  const actor = new Group();
  actor.add(model);
  actor.rotation.y = heading;
  actor.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(actor, true);
  const size = bounds.getSize(new Vector3());
  const centre = bounds.getCenter(new Vector3());
  const height = Math.max(size.y * 1.15, size.x / 1.85 * 1.1);
  const camera = new OrthographicCamera(-height * 1.85 / 2, height * 1.85 / 2, height / 2, -height / 2, 0.1, 1000);
  camera.position.copy(centre).add(new Vector3(0, size.y * 0.12, size.length() * 2));
  camera.lookAt(centre);
  camera.updateMatrixWorld(true);
  const headCentre = model.getObjectByName('Head').getWorldPosition(new Vector3());
  const edges = {};
  const dots = {};
  const fills = {};
  const seen = new Set();
  actor.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const geometry = mesh.geometry;
    const partOf = islandParts(geometry, PARTS[species][mesh.material.name] ?? 'body');
    const index = geometry.index;
    const count = index ? index.count : geometry.attributes.position.count;
    const world = Array.from({ length: geometry.attributes.position.count }, (_, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld));
    const points = world.map(point => { const p = point.clone().project(camera); return [(p.x + 1) * 370, (1 - p.y) * 200]; });
    for (let i = 0; i < count; i += 3) {
      const ids = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
      const [a, b, c] = ids.map(id => world[id]);
      const part = partOf[ids[0]];
      // Filled zones show from either side, like the double-sided fill on
      // screen, but only on the half of the head that faces the camera.
      const facing = b.clone().sub(a).cross(c.clone().sub(a)).dot(camera.position.clone().sub(a)) >= 0;
      const nearSide = a.distanceTo(camera.position) < headCentre.distanceTo(camera.position);
      if (PART_TONES[part].fill ? !nearSide : !facing) continue;
      if (PART_TONES[part].fill) {
        (fills[part] ??= []).push(`M${ids.map(id => points[id].map(x => x.toFixed(1)).join(',')).join('L')}Z`);
      }
      edges[part] ??= new Set();
      dots[part] ??= new Set();
      for (const [j, k] of [[0, 1], [1, 2], [2, 0]]) {
        const p = points[ids[j]].map(x => x.toFixed(1)).join(',');
        const q = points[ids[k]].map(x => x.toFixed(1)).join(',');
        const edge = [p, q].sort().join(' ');
        if (!seen.has(edge)) edges[part].add(edge);
        seen.add(edge);
        dots[part].add(p);
      }
    }
  });
  const art = strokes(species, edges, dots, fills);
  await writeFile(new URL(`public/models/previews/${species}.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 400" fill="none">${art}</svg>`);
  // Fit the museum still to the projected silhouette, keeping the complete
  // head and tail while avoiding the space reserved for animated scenes.
  const projected = Object.values(dots).flatMap(set => [...set]).map(point => point.split(',').map(Number));
  const minX = Math.min(...projected.map(point => point[0]));
  const maxX = Math.max(...projected.map(point => point[0]));
  const minY = Math.min(...projected.map(point => point[1]));
  const maxY = Math.max(...projected.map(point => point[1]));
  const padding = Math.max(maxX - minX, maxY - minY) * 0.025;
  const viewBox = [minX - padding, minY - padding, maxX - minX + padding * 2, maxY - minY + padding * 2].map(value => value.toFixed(1)).join(' ');
  await writeFile(new URL(`public/models/previews/${species}-museum.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" width="740" height="448" viewBox="${viewBox}" fill="none">${art}</svg>`);
}
