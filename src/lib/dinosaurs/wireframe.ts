import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SkinnedMesh,
  Vector3,
} from "three";
import type { Object3D } from "three";

interface VertexSample {
  mesh: SkinnedMesh;
  index: number;
}

const geometryCache = new WeakMap<BufferGeometry, BufferGeometry>();

export function createWireGeometry(source: BufferGeometry) {
  const cached = geometryCache.get(source);
  if (cached) return cached;
  const geometry = source.index ? source.toNonIndexed() : source.clone();
  const count = geometry.getAttribute("position").count;
  const barycentric = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) barycentric[i * 3 + i % 3] = 1;
  geometry.setAttribute("barycentric", new BufferAttribute(barycentric, 3));
  geometryCache.set(source, geometry);
  return geometry;
}

export function createDinosaurWireframe(
  model: Object3D,
  color: Color,
  foreground: Color,
) {
  const meshes: SkinnedMesh[] = [];
  model.traverse((node) => {
    if (node instanceof SkinnedMesh) meshes.push(node);
  });
  // Hide rear edges without painting faces, leaving the page visible inside.
  const depth = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wire = new MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    toneMapped: false,
  });
  wire.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute vec3 barycentric; varying vec3 vBarycentric;\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBarycentric = barycentric;");
    shader.fragmentShader = `varying vec3 vBarycentric;\n${shader.fragmentShader}`
      .replace("#include <opaque_fragment>", `
        vec3 edge = smoothstep(vec3(0.0), fwidth(vBarycentric) * 1.15, vBarycentric);
        float coverage = 1.0 - min(min(edge.x, edge.y), edge.z);
        if (coverage < 0.02) discard;
        diffuseColor.a *= coverage;
        #include <opaque_fragment>
      `);
  };
  wire.customProgramCacheKey = () => "dinosaur-network-wire";

  const unique = new Map<string, VertexSample>();
  for (const mesh of meshes) {
    const positions = mesh.geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      const key = [positions.getX(i), positions.getY(i), positions.getZ(i)]
        .map((coordinate) => coordinate.toFixed(4)).join(",");
      if (!unique.has(key)) unique.set(key, { mesh, index: i });
    }
    const outline = mesh.clone(false);
    outline.name = `${mesh.name}_wire`;
    outline.geometry = createWireGeometry(mesh.geometry);
    outline.material = wire;
    outline.renderOrder = 1;
    outline.frustumCulled = false;
    mesh.material = depth;
    mesh.renderOrder = 0;
    mesh.frustumCulled = false;
    mesh.parent?.add(outline);
  }

  const candidates = [...unique.values()];
  const stride = Math.max(1, Math.ceil(candidates.length / 150));
  const vertices = candidates.filter((_, index) => index % stride === 0);
  const positions = new Float32BufferAttribute(new Float32Array(vertices.length * 3), 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", positions);
  const dots = new PointsMaterial({
    color: color.clone().lerp(foreground, 0.1),
    size: 1.9,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    toneMapped: false,
  });
  dots.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      "#include <clipping_planes_fragment>\nif (length(gl_PointCoord - vec2(0.5)) > 0.5) discard;",
    );
  };
  dots.customProgramCacheKey = () => "dinosaur-network-vertices";
  const points = new Points(geometry, dots);
  points.renderOrder = 2;
  points.frustumCulled = false;
  const vertex = new Vector3();

  return {
    points,
    update() {
      for (let i = 0; i < vertices.length; i++) {
        const sample = vertices[i];
        sample.mesh.getVertexPosition(sample.index, vertex)
          .applyMatrix4(sample.mesh.matrixWorld);
        positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }
      positions.needsUpdate = true;
    },
    setActivity(value: number) {
      wire.opacity = 0.55 + value * 0.2;
      dots.opacity = 0.72 + value * 0.2;
      dots.size = 1.9 + value * 0.5;
    },
    dispose() {
      depth.dispose();
      wire.dispose();
      dots.dispose();
      geometry.dispose();
    },
  };
}
