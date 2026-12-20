import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AnimationMixer, Box3, Color, Euler, Matrix4, OrthographicCamera, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import ts from "typescript";

const registrySource = await readFile(
  new URL("../src/lib/dinosaurs/models.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(registrySource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { dinosaurModels } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const species = await Promise.all(
  Object.entries(dinosaurModels).map(async ([key, definition]) => {
    const data = await readFile(new URL(`../public${definition.url}`, import.meta.url));
    const gltf = await new GLTFLoader().parseAsync(
      data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
      "",
    );
    return { key, definition, data, gltf };
  }),
);

const rigSource = await readFile(
  new URL("../src/lib/dinosaurs/rig.ts", import.meta.url),
  "utf8",
);
const rigModule = ts.transpileModule(rigSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { createJointOffsets, applyJointOffsets, removeJointOffsets } =
  await import(
    `data:text/javascript;base64,${Buffer.from(rigModule.outputText).toString("base64")}`
  );

const wireSource = await readFile(new URL('../src/lib/dinosaurs/wireframe.ts', import.meta.url), 'utf8');
const wireModule = ts.transpileModule(wireSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText.replaceAll('"three"', JSON.stringify(import.meta.resolve('three')));
const { createWireGeometry, createDinosaurWireframe } = await import(`data:text/javascript;base64,${Buffer.from(wireModule).toString('base64')}`);

const framingSource = await readFile(new URL('../src/lib/dinosaurs/framing.ts', import.meta.url), 'utf8');
const rigUrl = `data:text/javascript;base64,${Buffer.from(rigModule.outputText).toString('base64')}`;
const framingCode = ts.transpileModule(framingSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
  .replaceAll('"three"', JSON.stringify(import.meta.resolve('three')))
  .replaceAll('"./rig"', JSON.stringify(rigUrl));
const { measureAnimationBounds, fitDinosaurCamera, measureGaitSpeed, trimFrozenTail, createFootLock } = await import(`data:text/javascript;base64,${Buffer.from(framingCode).toString('base64')}`);

for (const { key, definition, data, gltf } of species) {
test(`${key}: with foot locking the planted foot stays put while the body travels (no moonwalk)`, () => {
  const model = clone(gltf.scene);
  const walk = trimFrozenTail(gltf.animations.find((clip) => clip.name === definition.clips.walk).clone());
  const speed = measureGaitSpeed(model, walk, definition.feet);
  const mixer = new AnimationMixer(model);
  mixer.clipAction(walk).play();
  const feet = definition.feet.map((name) => model.getObjectByName(name));
  // Height band that counts as touching the ground, per foot.
  const band = feet.map((foot) => {
    const heights = [];
    for (let step = 0; step <= 120; step++) {
      mixer.setTime(walk.duration * step / 120);
      model.updateMatrixWorld(true);
      heights.push(foot.getWorldPosition(new Vector3()).y);
    }
    const low = Math.min(...heights);
    return low + (Math.max(...heights) - low) * 0.015;
  });
  const run = (lock) => {
    const dt = 1 / 30;
    let slip = 0;
    let contact = 0;
    let travel = 0;
    let previous = null;
    for (let frame = 0; frame < 30 * walk.duration * 4; frame++) {
      mixer.setTime(frame * dt);
      model.updateMatrixWorld(true);
      const samples = feet.map((foot) => { const p = foot.getWorldPosition(new Vector3()); return { x: p.z, y: p.y }; });
      const offset = lock ? lock.step(dt, samples, speed) : 0;
      travel += speed * dt;
      const ground = samples.map((sample) => sample.x + travel + offset);
      if (previous && frame > 45) {
        samples.forEach((sample, index) => {
          if (sample.y > band[index] || previous.samples[index].y > band[index]) return;
          slip += Math.abs(ground[index] - previous.ground[index]);
          contact += speed * dt;
        });
      }
      previous = { samples, ground };
    }
    // Ground travel of feet in contact, as a share of the body travel meanwhile.
    return slip / contact;
  };
  const locked = run(createFootLock());
  const unlocked = run(null);
  // Skating is the planted foot's ground travel as a share of the body's.
  // What remains is touchdown/lift-off in the source clips; the sauropod's
  // short front legs cannot match its hind stride (see public/models/README.md).
  assert.ok(locked < (key === "apatosaurus" ? 0.15 : 0.1), `${key}: locked slip ${locked.toFixed(3)}`);
  assert.ok(locked < unlocked / 3, `${key}: ${locked.toFixed(3)} vs ${unlocked.toFixed(3)}`);
});

test(`${key}: the walk cycle has a measurable ground speed and leaves the rig untouched`, () => {
  const model = clone(gltf.scene);
  const before = [];
  model.traverse((node) => before.push(node.quaternion.clone()));
  const walk = gltf.animations.find((clip) => clip.name === definition.clips.walk);
  const speed = measureGaitSpeed(model, walk, definition.feet);
  const length = new Box3().setFromObject(model, true).getSize(new Vector3()).z;
  // Between 0.03 (a sauropod's slow gait) and 2 body lengths per second.
  assert.ok(speed > length * 0.03 && speed < length * 2, `${speed} vs ${length}`);
  let index = 0;
  model.traverse((node) => assert.ok(node.quaternion.toArray().every((value, axis) => Math.abs(value - before[index].toArray()[axis]) < 1e-6), `${node.name} ${index++}`));
});

test(`${key}: the local GLB stays compact and self-contained`, () => {
  assert.equal(data.toString("ascii", 0, 4), "glTF");
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  assert.ok(data.length < 450_000);
  const jsonLength = data.readUInt32LE(12);
  const json = JSON.parse(data.toString("utf8", 20, 20 + jsonLength));
  assert.ok(json.buffers.every((buffer) => !buffer.uri));
  assert.equal(json.images?.length ?? 0, 0);
  const triangles = json.meshes
    .flatMap((mesh) => mesh.primitives)
    .reduce(
      (total, primitive) => total + json.accessors[primitive.indices].count / 3,
      0,
    );
  assert.ok(triangles > 500 && triangles < 2000);
});

test(`${key}: every configurable pose and joint exists in the real rig`, () => {
  for (const name of Object.values(definition.clips)) {
    const clip = gltf.animations.find((animation) => animation.name === name);
    assert.ok(clip, `Missing animation ${name}`);
    assert.ok(clip.duration > 0);
    assert.ok(clip.tracks.length > 0);
  }
  for (const name of Object.values(definition.joints)) {
    assert.ok(gltf.scene.getObjectByName(name)?.isBone, `Missing bone ${name}`);
  }
});

test(`${key}: instances can keep independent animation poses`, () => {
  const idle = clone(gltf.scene);
  const roar = clone(gltf.scene);
  const mixerA = new AnimationMixer(idle);
  const mixerB = new AnimationMixer(roar);
  mixerA
    .clipAction(
      gltf.animations.find((clip) => clip.name === definition.clips.idle),
    )
    .play();
  mixerB
    .clipAction(
      gltf.animations.find((clip) => clip.name === definition.clips.attack),
    )
    .play();
  mixerA.setTime(0.8);
  mixerB.setTime(0.5);
  const headA = idle.getObjectByName(definition.joints.head);
  const headB = roar.getObjectByName(definition.joints.head);
  assert.notEqual(headA, headB);
  assert.ok(headA.quaternion.angleTo(headB.quaternion) > 0.05);
  const before = headA.quaternion.clone();
  headB.rotateZ(0.2);
  assert.ok(headA.quaternion.equals(before));
});

test(`${key}: moving a head bone deforms the skinned mesh`, () => {
  const instance = clone(gltf.scene);
  const head = instance.getObjectByName(definition.joints.head);
  const selected = [];
  instance.traverse((node) => {
    if (!node.isSkinnedMesh) return;
    const headIndex = node.skeleton.bones.indexOf(head);
    const joints = node.geometry.getAttribute("skinIndex");
    const weights = node.geometry.getAttribute("skinWeight");
    for (let i = 0; i < joints.count; i++) {
      if (joints.getX(i) === headIndex && weights.getX(i) > 0.5) selected.push({ mesh: node, index: i });
    }
  });
  assert.ok(
    selected.length,
    "The mesh must have vertices influenced by the head bone",
  );
  const positions = () => {
    instance.updateMatrixWorld(true);
    return selected.map(({ mesh, index }) =>
      mesh.getVertexPosition(index, new Vector3()).applyMatrix4(mesh.matrixWorld));
  };
  const before = positions();
  applyJointOffsets(
    createJointOffsets(instance, definition.joints, { head: [0, 0, 12] }),
  );
  const after = positions();
  // Species differ in scale, so compare against the model length (~0.3% of it).
  const length = new Box3().setFromObject(instance, true).getSize(new Vector3()).length();
  const moved = Math.max(...before.map((point, index) => point.distanceTo(after[index])));
  assert.ok(moved > length * 0.003, `${moved} vs ${length}`);
});

test(`${key}: joint overrides remain stable across an animated loop`, () => {
  const baseline = clone(gltf.scene);
  const posed = clone(gltf.scene);
  const baseMixer = new AnimationMixer(baseline);
  const poseMixer = new AnimationMixer(posed);
  const clip = gltf.animations.find(
    (animation) => animation.name === definition.clips.idle,
  );
  baseMixer.clipAction(clip).play();
  poseMixer.clipAction(clip).play();
  const offsets = createJointOffsets(posed, definition.joints, {
    head: [0, 0, -12],
    leftArm: [5, 0, 0],
  });
  applyJointOffsets(offsets);
  for (let frame = 0; frame < 180; frame++) {
    removeJointOffsets(offsets);
    baseMixer.update(1 / 30);
    poseMixer.update(1 / 30);
    applyJointOffsets(offsets);
    for (const offset of offsets) {
      const expected = baseline
        .getObjectByName(offset.bone.name)
        .quaternion.clone()
        .multiply(offset.offset)
        .normalize();
      assert.ok(
        expected.angleTo(offset.bone.quaternion) < 0.000001,
        `Joint drift at frame ${frame}`,
      );
    }
  }
});

test(`${key}: wire triangles retain skinning and provide independent barycentric edges`, () => {
  gltf.scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const source = mesh.geometry;
    const wire = createWireGeometry(source);
    assert.equal(wire.index, null);
    assert.equal(wire.getAttribute('position').count, source.index.count);
    const barycentric = wire.getAttribute('barycentric');
    for (let i = 0; i < barycentric.count; i++) {
      assert.deepEqual([barycentric.getX(i), barycentric.getY(i), barycentric.getZ(i)], [Number(i % 3 === 0), Number(i % 3 === 1), Number(i % 3 === 2)]);
      const original = source.index.getX(i);
      for (const attribute of ['skinIndex', 'skinWeight']) {
        for (let axis = 0; axis < 4; axis++) assert.equal(wire.getAttribute(attribute).getComponent(i, axis), source.getAttribute(attribute).getComponent(original, axis));
      }
    }
    assert.equal(createWireGeometry(source), wire);
    assert.equal(source.getAttribute('barycentric'), undefined);
  });
});

test(`${key}: wireframe and vertex markers deform with their own instance skeleton`, () => {
  const model = clone(gltf.scene);
  const wire = createDinosaurWireframe(model, new Color('green'), new Color('white'));
  model.updateMatrixWorld(true);
  wire.update();
  const positions = wire.points.geometry.getAttribute('position');
  assert.ok(positions.count > 20 && positions.count <= 150);
  const before = Array.from(positions.array);
  const mixer = new AnimationMixer(model);
  mixer.clipAction(gltf.animations.find(clip => clip.name === definition.clips.attack)).play();
  mixer.setTime(0.55);
  model.updateMatrixWorld(true);
  wire.update();
  assert.notDeepEqual(Array.from(positions.array), before);
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    if (mesh.name.endsWith('_wire')) {
      assert.equal(mesh.material.transparent, true);
      assert.ok(mesh.material.opacity < 1);
    } else assert.equal(mesh.material.colorWrite, false);
  });
  wire.dispose();
});

test(`${key}: anatomical parts map to real materials and teeth and claws stand out`, () => {
  const names = new Set();
  gltf.scene.traverse(mesh => { if (mesh.isSkinnedMesh) names.add(mesh.material.name); });
  for (const name of Object.keys(definition.parts)) assert.ok(names.has(name), `${key} lacks material ${name}`);
  const model = clone(gltf.scene);
  const body = new Color('#f87171');
  const wire = createDinosaurWireframe(model, body, new Color('#ededed'), definition.parts, new Color('#0a0a0a'));
  const materials = new Map();
  model.traverse(mesh => {
    if (mesh.isSkinnedMesh && mesh.name.endsWith('_wire')) materials.set(mesh.name, mesh.material);
  });
  const hide = [...materials.values()].find(material => material.color.equals(body));
  assert.ok(hide, 'the hide keeps the species colour');
  const highlighted = [...materials.entries()].filter(([, material]) => material.opacity > hide.opacity + 0.3);
  assert.ok(highlighted.length > 0, 'claws or teeth get their own brighter edges');
  for (const [, material] of highlighted) {
    assert.ok(material.color.getHSL({}).l > body.getHSL({}).l);
    assert.ok(material.opacity < 1);
  }
  assert.ok(wire.points.geometry.getAttribute('position').count <= 150);
  wire.dispose();
});

test(`${key}: the animation envelope includes the attack that extends beyond the idle pose`, () => {
  const model = clone(gltf.scene);
  const initial = new Map();
  model.traverse(node => initial.set(node.uuid, [...node.position.toArray(), ...node.quaternion.toArray(), ...node.scale.toArray()]));
  const clips = gltf.animations.filter(clip => Object.values(definition.clips).includes(clip.name));
  const joints = createJointOffsets(model, definition.joints, { head: [0, 0, -4] });
  const envelope = measureAnimationBounds(model, clips, joints);
  model.traverse(node => {
    const expected = initial.get(node.uuid);
    const actual = [...node.position.toArray(), ...node.quaternion.toArray(), ...node.scale.toArray()];
    assert.ok(actual.every((value, index) => Math.abs(value - expected[index]) < 0.000001), node.name);
  });
  const mixer = new AnimationMixer(model);
  const sample = new Box3();
  for (const clip of clips) {
    mixer.clipAction(clip).reset().play();
    for (let frame = 0; frame < 80; frame++) {
      mixer.setTime(clip.duration * frame / 80);
      applyJointOffsets(joints);
      model.updateMatrixWorld(true);
      sample.setFromObject(model, true);
      assert.ok(envelope.clone().expandByScalar(0.08).containsBox(sample), clip.name);
      removeJointOffsets(joints);
    }
    mixer.stopAllAction();
  }
});

test(`${key}: all animated poses stay inside the camera at every supported canvas aspect and heading`, () => {
  const model = clone(gltf.scene);
  const envelope = measureAnimationBounds(model, gltf.animations.filter(clip => Object.values(definition.clips).includes(clip.name)), []);
  const framing = new Box3();
  const matrix = new Matrix4();
  for (let degrees = -180; degrees <= 180; degrees += 10) {
    matrix.makeRotationFromEuler(new Euler(0, degrees * Math.PI / 180, 0));
    framing.union(envelope.clone().applyMatrix4(matrix));
  }
  framing.expandByScalar(5);
  for (const aspect of [560 / 240, 432 / 352, 544 / 368, 1.5, 0.7, 2.4]) {
    for (const [camera, padding] of [
      [new PerspectiveCamera(32, aspect, 0.1, 1000), 1.12],
      [new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000), 1.12],
      [new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000), 1.06],
    ]) {
    fitDinosaurCamera(camera, framing, aspect, false, padding);
    for (const x of [framing.min.x, framing.max.x]) {
      for (const y of [framing.min.y, framing.max.y]) {
        for (const z of [framing.min.z, framing.max.z]) {
          const point = new Vector3(x, y, z).project(camera);
          const limit = padding === 1.06 ? 0.95 : 0.9;
          assert.ok(Math.abs(point.x) < limit && Math.abs(point.y) < limit, `${aspect} / ${padding}: ${point.toArray()}`);
          assert.ok(point.z > -1 && point.z < 1);
        }
      }
    }
    }
  }
});
}

const siteSource = await readFile(new URL("../src/content/site.ts", import.meta.url), "utf8");
const { siteContent } = await import(
  `data:text/javascript;base64,${Buffer.from(ts.transpileModule(siteSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText).toString("base64")}`
);

test("museum technical sheets match the downloadable models", () => {
  const exhibits = siteContent.museum.exhibits;
  assert.deepEqual(exhibits.map((exhibit) => exhibit.dinosaur.model).sort(), Object.keys(dinosaurModels).sort());
  for (const exhibit of exhibits) {
    const entry = species.find((item) => item.key === exhibit.dinosaur.model);
    assert.equal(exhibit.model.file, entry.definition.url);
    assert.equal(exhibit.model.sizeKb, Math.round(entry.data.length / 1024));
    const json = JSON.parse(entry.data.toString("utf8", 20, 20 + entry.data.readUInt32LE(12)));
    const triangles = json.meshes.flatMap((mesh) => mesh.primitives)
      .reduce((total, primitive) => total + json.accessors[primitive.indices].count / 3, 0);
    assert.equal(exhibit.model.triangles, triangles);
    assert.equal(exhibit.model.animations, entry.gltf.animations.length);
    let bones = 0;
    entry.gltf.scene.traverse((node) => { if (node.isBone) bones++; });
    assert.equal(exhibit.model.bones, bones);
    assert.match(exhibit.model.downloadName, /\.glb$/);
  }
});

test("every section dinosaur uses a registered model and a color token", async () => {
  const css = await readFile(new URL("../design/tokens.css", import.meta.url), "utf8");
  const tokens = { red: "--accent-red", indigo: "--accent-indigo", cyan: "--accent-cyan" };
  for (const config of [...Object.values(siteContent.decor.dinosaurs), ...siteContent.museum.exhibits.map((exhibit) => exhibit.dinosaur)]) {
    assert.ok(dinosaurModels[config.model], config.model);
    assert.match(css, new RegExp(`${tokens[config.color]}:\\s*#`));
  }
});

test("frozen clip tails are trimmed so the walk loops without standing still", () => {
  const raptor = species.find((item) => item.key === "velociraptor");
  const walk = raptor.gltf.animations.find((clip) => clip.name === raptor.definition.clips.walk).clone();
  const original = walk.duration;
  trimFrozenTail(walk);
  assert.ok(walk.duration < original * 0.6, `${walk.duration} of ${original}`);
  for (const item of species) {
    for (const clip of item.gltf.animations) {
      const copy = trimFrozenTail(clip.clone());
      assert.ok(copy.duration > clip.duration * 0.25, `${item.key} ${clip.name}`);
    }
  }
});

test("pedestal framing rests the model on the bottom edge without cropping it", () => {
  const { gltf, definition } = species[0];
  const model = clone(gltf.scene);
  const framing = measureAnimationBounds(model, gltf.animations.filter((clip) => Object.values(definition.clips).includes(clip.name)), []);
  for (const aspect of [475 / 336, 0.8, 2.4]) {
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
    fitDinosaurCamera(camera, framing, aspect, true);
    let lowest = Infinity;
    for (const x of [framing.min.x, framing.max.x]) {
      for (const y of [framing.min.y, framing.max.y]) {
        for (const z of [framing.min.z, framing.max.z]) {
          const point = new Vector3(x, y, z).project(camera);
          assert.ok(Math.abs(point.x) <= 0.95 && Math.abs(point.y) <= 0.95, `${aspect}: ${point.toArray()}`);
          lowest = Math.min(lowest, point.y);
        }
      }
    }
    assert.ok(lowest < -0.8, `${aspect}: bottom at ${lowest}`);
  }
});

test("velociraptor: the jaw opens to roar and bite while the feet stay planted", () => {
  const raptor = species.find((item) => item.key === "velociraptor");
  const materials = new Set();
  raptor.gltf.scene.traverse((node) => { if (node.isSkinnedMesh) materials.add(node.material.name); });
  for (const name of ["Gum", "Enamel", "Eye"]) {
    assert.ok(materials.has(name), name);
    assert.ok(raptor.definition.parts[name], name);
  }
  const model = clone(raptor.gltf.scene);
  const mixer = new AnimationMixer(model);
  const jaw = model.getObjectByName("Jaw");
  const foot = model.getObjectByName("BackFootL");
  const sample = (name, phase) => {
    const clip = raptor.gltf.animations.find((item) => item.name === raptor.definition.clips[name]);
    mixer.stopAllAction();
    mixer.clipAction(clip).play();
    mixer.setTime(phase * clip.duration);
    model.updateMatrixWorld(true);
    return { gape: jaw.quaternion.angleTo(new Quaternion()), foot: foot.getWorldPosition(new Vector3()) };
  };
  const rest = sample("idle", 0);
  assert.ok(rest.gape < 0.1);
  // Open wide while drawing back, shut on contact.
  assert.ok(sample("attack", 0.38).gape > 0.6 && sample("attack", 0.5).gape < 0.15);
  assert.ok(sample("roar", 0.55).gape > 0.7);
  for (let step = 0; step <= 40; step++) {
    assert.ok(sample("roar", step / 40).foot.distanceTo(rest.foot) < 0.005);
  }
  assert.ok(sample("roar", 1).gape < 0.1);
});

test("eyes are filled zones in the T. rex and the Velociraptor", async () => {
  const source = await readFile(new URL("../src/lib/dinosaurs/wireframe.ts", import.meta.url), "utf8");
  assert.match(source, /eye: \{[^}]*fill: \{ lightness: [\d.]+, alert: [\d.]+, opacity: [\d.]+ \}/);
  for (const key of ["trex", "velociraptor"]) {
    const { gltf, definition } = species.find((item) => item.key === key);
    const eyes = [];
    gltf.scene.traverse((node) => { if (node.isSkinnedMesh && node.material.name === "Eye") eyes.push(node); });
    assert.equal(eyes.length, 1, key);
    assert.equal(definition.parts.Eye, "eye", key);
    // Two sockets: one on each side of the head.
    const position = eyes[0].geometry.getAttribute("position");
    const index = eyes[0].geometry.index;
    const sides = new Set();
    for (let i = 0; i < index.count; i++) sides.add(Math.sign(position.getX(index.getX(i))));
    assert.deepEqual([...sides].sort(), [-1, 1], key);
  }
});
