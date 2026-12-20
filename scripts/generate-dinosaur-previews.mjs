import { readFile, writeFile } from 'node:fs/promises';
import { AnimationMixer, Box3, Group, OrthographicCamera, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const root = new URL('../', import.meta.url);
const tokens = await readFile(new URL('design/tokens.css', root), 'utf8');
// Mobile uses a static projection of the real rig instead of downloading WebGL.
for (const [species, heading, token] of [
  ['trex', -1.04, 'accent-red'],
  ['velociraptor', 1.1, 'accent-blue'],
  ['apatosaurus', -1.13, 'accent-green'],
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
  const edges = new Set();
  const dots = new Set();
  actor.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const geometry = mesh.geometry;
    const index = geometry.index;
    const count = index ? index.count : geometry.attributes.position.count;
    const world = Array.from({ length: geometry.attributes.position.count }, (_, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld));
    const points = world.map(point => { const p = point.clone().project(camera); return [(p.x + 1) * 370, (1 - p.y) * 200]; });
    for (let i = 0; i < count; i += 3) {
      const ids = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
      const [a, b, c] = ids.map(id => world[id]);
      if (b.clone().sub(a).cross(c.clone().sub(a)).dot(camera.position.clone().sub(a)) < 0) continue;
      for (const [j, k] of [[0, 1], [1, 2], [2, 0]]) {
        const p = points[ids[j]].map(x => x.toFixed(1)).join(',');
        const q = points[ids[k]].map(x => x.toFixed(1)).join(',');
        edges.add([p, q].sort().join(' '));
        dots.add(p);
      }
    }
  });
  const lines = [...edges].map(edge => { const [a, b] = edge.split(' '); return `M${a}L${b}`; }).join('');
  const nodes = [...dots].filter((_, i) => i % 9 === 0).map(p => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="1.3"/>`; }).join('');
  const color = tokens.match(new RegExp(`--${token}:\\s*([^;]+);`))[1];
  await writeFile(new URL(`public/models/previews/${species}.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 400" fill="none"><g stroke="${color}" stroke-width=".8" stroke-opacity=".72"><path d="${lines}"/></g><g fill="${color}" fill-opacity=".85">${nodes}</g></svg>`);
  // Fit the museum still to the projected silhouette, keeping the complete
  // head and tail while avoiding the space reserved for animated scenes.
  const projected = [...dots].map(point => point.split(',').map(Number));
  const minX = Math.min(...projected.map(point => point[0]));
  const maxX = Math.max(...projected.map(point => point[0]));
  const minY = Math.min(...projected.map(point => point[1]));
  const maxY = Math.max(...projected.map(point => point[1]));
  const padding = Math.max(maxX - minX, maxY - minY) * 0.025;
  const viewBox = [minX - padding, minY - padding, maxX - minX + padding * 2, maxY - minY + padding * 2].map(value => value.toFixed(1)).join(' ');
  await writeFile(new URL(`public/models/previews/${species}-museum.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" width="740" height="448" viewBox="${viewBox}" fill="none"><g stroke="${color}" stroke-width=".8" stroke-opacity=".72"><path d="${lines}"/></g><g fill="${color}" fill-opacity=".85">${nodes}</g></svg>`);
}
