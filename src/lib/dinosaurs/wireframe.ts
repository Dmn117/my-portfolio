import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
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

/** Anatomical regions that the GLB materials already separate. */
export type DinosaurPart = "body" | "belly" | "mouth" | "teeth" | "claws" | "eye";

/**
 * A material shared by small detached pieces (nails, claws) and a larger
 * patch of hide: islands up to `maxVertices` take `small`, the rest `large`.
 */
export interface DinosaurPartSplit {
  small: DinosaurPart;
  large: DinosaurPart;
  maxVertices: number;
}

export type DinosaurPartRule = DinosaurPart | DinosaurPartSplit;

interface PartStyle {
  /** Mix of the species colour towards the foreground (+) or background (-). */
  tone: number;
  opacity: number;
  /** Edge width relative to the body. */
  width: number;
  /** Extra opacity when roaring or attacking. */
  flare: number;
  /** Vertex markers reserved for the part, so small pieces stay visible. */
  dots: number;
  /**
   * Solid fill for an enclosed zone (the eye socket), in the species hue at
   * full saturation: a neon glow. Every other part stays hollow, so the page
   * shows through the body. `lightness` is the HSL lightness at rest and
   * `alert` the one reached at full activity, when the socket burns hotter.
   */
  fill?: { lightness: number; alert: number; opacity: number };
}

// Teeth and claws read as bone: lighter, denser and wider than the hide,
// so the anatomy stands out while the whole figure stays in one hue.
const PART_STYLES: Record<DinosaurPart, PartStyle> = {
  body: { tone: 0, opacity: 0.46, width: 1.1, flare: 0.24, dots: 0 },
  belly: { tone: -0.35, opacity: 0.34, width: 0.9, flare: 0.12, dots: 0 },
  mouth: { tone: 0.18, opacity: 0.78, width: 1.25, flare: 0.2, dots: 8 },
  teeth: { tone: 0.7, opacity: 0.95, width: 1.6, flare: 0.07, dots: 14 },
  claws: { tone: 0.62, opacity: 0.92, width: 1.5, flare: 0.08, dots: 14 },
  // The hollow socket glows in the species colour, well above the hide: a
  // possessed stare rather than a drawn eye.
  eye: { tone: 0, opacity: 0.98, width: 1.5, flare: 0, dots: 4, fill: { lightness: 0.52, alert: 0.62, opacity: 1 } },
};

const MAX_DOTS = 150;

const splitCache = new WeakMap<BufferGeometry, Map<string, BufferGeometry>>();

function positionKey(attribute: BufferGeometry["attributes"][string], index: number) {
  return [attribute.getX(index), attribute.getY(index), attribute.getZ(index)]
    .map((coordinate) => coordinate.toFixed(4)).join(",");
}

/** Splits an indexed geometry into small detached islands and the rest. */
function splitIslands(source: BufferGeometry, maxVertices: number) {
  const cacheKey = String(maxVertices);
  const cached = splitCache.get(source)?.get(cacheKey);
  const cachedLarge = splitCache.get(source)?.get(`${cacheKey}:large`);
  if (cached && cachedLarge) return { small: cached, large: cachedLarge };
  const position = source.getAttribute("position");
  const index = source.index;
  const count = index ? index.count : position.count;
  const vertexAt = (corner: number) => index ? index.getX(corner) : corner;
  const parent = new Map<string, string>();
  const find = (key: string): string => {
    let root = key;
    while (parent.get(root) !== root) root = parent.get(root)!;
    parent.set(key, root);
    return root;
  };
  for (let i = 0; i < position.count; i++) {
    const key = positionKey(position, i);
    if (!parent.has(key)) parent.set(key, key);
  }
  for (let corner = 0; corner < count; corner += 3) {
    const a = find(positionKey(position, vertexAt(corner)));
    for (let k = 1; k < 3; k++) {
      const b = find(positionKey(position, vertexAt(corner + k)));
      if (a !== b) parent.set(b, a);
    }
  }
  const sizes = new Map<string, number>();
  for (let i = 0; i < position.count; i++) {
    const root = find(positionKey(position, i));
    sizes.set(root, (sizes.get(root) ?? 0) + 1);
  }
  const small: number[] = [];
  const large: number[] = [];
  for (let corner = 0; corner < count; corner += 3) {
    const root = find(positionKey(position, vertexAt(corner)));
    const target = sizes.get(root)! <= maxVertices ? small : large;
    target.push(vertexAt(corner), vertexAt(corner + 1), vertexAt(corner + 2));
  }
  const build = (indices: number[]) => {
    const geometry = source.clone();
    geometry.setIndex(indices);
    return geometry;
  };
  const result = { small: build(small), large: build(large) };
  const entry = splitCache.get(source) ?? new Map<string, BufferGeometry>();
  entry.set(cacheKey, result.small);
  entry.set(`${cacheKey}:large`, result.large);
  splitCache.set(source, entry);
  return result;
}

/** Part of each vertex of a mesh, honouring island splits. */
function vertexParts(mesh: SkinnedMesh, rule: DinosaurPartRule) {
  const count = mesh.geometry.getAttribute("position").count;
  if (typeof rule === "string") return new Array<DinosaurPart>(count).fill(rule);
  const parts = new Array<DinosaurPart>(count).fill(rule.large);
  const { small } = splitIslands(mesh.geometry, rule.maxVertices);
  const index = small.index!;
  for (let i = 0; i < index.count; i++) parts[index.getX(i)] = rule.small;
  return parts;
}

function toneOf(color: Color, foreground: Color, background: Color, tone: number) {
  return color.clone().lerp(tone >= 0 ? foreground : background, Math.abs(tone));
}

const hsl = { h: 0, s: 0, l: 0 };
/** The same hue at full saturation: the neon version of a species colour. */
function neonOf(color: Color, lightness: number) {
  color.getHSL(hsl);
  return new Color().setHSL(hsl.h, 1, lightness);
}

function createWireMaterial(part: DinosaurPart, color: Color) {
  const style = PART_STYLES[part];
  const wire = new MeshBasicMaterial({
    color,
    transparent: true,
    opacity: style.opacity,
    depthWrite: false,
    toneMapped: false,
  });
  wire.onBeforeCompile = (shader) => {
    shader.uniforms.edgeWidth = { value: style.width };
    shader.vertexShader = `attribute vec3 barycentric; varying vec3 vBarycentric; varying float vFacing;\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vBarycentric = barycentric;
        #ifdef USE_SKINNING
          vFacing = abs(normalize(transformedNormal).z);
        #else
          vFacing = abs(normalize(normalMatrix * normal).z);
        #endif`);
    shader.fragmentShader = `uniform float edgeWidth; varying vec3 vBarycentric; varying float vFacing;\n${shader.fragmentShader}`
      .replace("#include <opaque_fragment>", `
        vec3 edge = smoothstep(vec3(0.0), fwidth(vBarycentric) * edgeWidth, vBarycentric);
        float coverage = 1.0 - min(min(edge.x, edge.y), edge.z);
        if (coverage < 0.02) discard;
        // Faces turned away from the camera trace the contour of each limb,
        // so they glow more than those seen head-on.
        float rim = 0.5 + 0.75 * pow(1.0 - vFacing, 1.5);
        diffuseColor.a = min(1.0, diffuseColor.a * coverage * rim);
        #include <opaque_fragment>
      `);
  };
  wire.customProgramCacheKey = () => `dinosaur-network-wire-${part}`;
  return wire;
}

export function createDinosaurWireframe(
  model: Object3D,
  color: Color,
  foreground: Color,
  parts: Record<string, DinosaurPartRule> = {},
  background = new Color(0x000000),
) {
  const meshes: { mesh: SkinnedMesh; rule: DinosaurPartRule }[] = [];
  model.traverse((node) => {
    if (!(node instanceof SkinnedMesh)) return;
    const material = Array.isArray(node.material) ? node.material[0] : node.material;
    meshes.push({ mesh: node, rule: parts[material?.name ?? ""] ?? "body" });
  });
  // Hide rear edges without painting faces, leaving the page visible inside.
  const depth = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const wires = new Map<DinosaurPart, MeshBasicMaterial>();
  const wireFor = (part: DinosaurPart) => {
    let wire = wires.get(part);
    if (!wire) {
      const glow = PART_STYLES[part].fill;
      // A filled zone is outlined in its own neon, so the glow has no seam.
      wire = createWireMaterial(part, glow
        ? neonOf(color, glow.alert)
        : toneOf(color, foreground, background, PART_STYLES[part].tone));
      wires.set(part, wire);
    }
    return wire;
  };

  const fills = new Map<DinosaurPart, MeshBasicMaterial>();
  const fillFor = (part: DinosaurPart, style: NonNullable<PartStyle["fill"]>) => {
    let fill = fills.get(part);
    if (!fill) {
      fill = new MeshBasicMaterial({
        color: neonOf(color, style.lightness),
        transparent: style.opacity < 1,
        opacity: style.opacity,
        // The T. rex sockets face inwards in the source mesh: fill both sides.
        side: DoubleSide,
        // Pushed back like the depth pass, so its own edges stay on top.
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        toneMapped: false,
      });
      fills.set(part, fill);
    }
    return fill;
  };

  const unique = new Map<string, VertexSample & { part: DinosaurPart }>();
  for (const { mesh, rule } of meshes) {
    const positions = mesh.geometry.getAttribute("position");
    const partOf = vertexParts(mesh, rule);
    for (let i = 0; i < positions.count; i++) {
      const key = positionKey(positions, i);
      if (!unique.has(key)) unique.set(key, { mesh, index: i, part: partOf[i] });
    }
    const pieces: [BufferGeometry, DinosaurPart, string][] = typeof rule === "string"
      ? [[mesh.geometry, rule, ""]]
      : (() => {
        const split = splitIslands(mesh.geometry, rule.maxVertices);
        return [[split.large, rule.large, ""], [split.small, rule.small, `_${rule.small}`]];
      })();
    let fill: MeshBasicMaterial | undefined;
    for (const [geometry, part, suffix] of pieces) {
      const style = PART_STYLES[part].fill;
      if (style && typeof rule === "string") fill = fillFor(part, style);
      if (geometry.index && !geometry.index.count) continue;
      const outline = mesh.clone(false);
      outline.name = `${mesh.name}${suffix}_wire`;
      outline.geometry = createWireGeometry(geometry);
      outline.material = wireFor(part);
      outline.renderOrder = 1;
      outline.frustumCulled = false;
      mesh.parent?.add(outline);
    }
    mesh.material = fill ?? depth;
    mesh.renderOrder = 0;
    mesh.frustumCulled = false;
  }

  // Small parts get their own markers before the hide shares the rest.
  const candidates = [...unique.values()];
  const vertices: (VertexSample & { part: DinosaurPart })[] = [];
  for (const part of Object.keys(PART_STYLES) as DinosaurPart[]) {
    const quota = PART_STYLES[part].dots;
    const own = candidates.filter((sample) => sample.part === part);
    if (!quota || !own.length) continue;
    const stride = Math.max(1, Math.ceil(own.length / quota));
    vertices.push(...own.filter((_, index) => index % stride === 0));
  }
  const rest = candidates.filter((sample) => !PART_STYLES[sample.part].dots);
  const restStride = Math.max(1, Math.ceil(rest.length / (MAX_DOTS - vertices.length)));
  vertices.push(...rest.filter((_, index) => index % restStride === 0));
  vertices.length = Math.min(vertices.length, MAX_DOTS);

  const positions = new Float32BufferAttribute(new Float32Array(vertices.length * 3), 3);
  const colors = new Float32BufferAttribute(new Float32Array(vertices.length * 3), 3);
  vertices.forEach((sample, index) => {
    const tone = toneOf(color, foreground, background, Math.max(0.1, PART_STYLES[sample.part].tone));
    colors.setXYZ(index, tone.r, tone.g, tone.b);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", colors);
  const dots = new PointsMaterial({
    vertexColors: true,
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
      for (const [part, wire] of wires) {
        const style = PART_STYLES[part];
        wire.opacity = Math.min(0.98, style.opacity + value * style.flare);
      }
      for (const [part, fill] of fills) {
        const style = PART_STYLES[part].fill;
        if (style) fill.color.copy(neonOf(color, style.lightness + value * (style.alert - style.lightness)));
      }
      dots.opacity = 0.72 + value * 0.2;
      dots.size = 1.9 + value * 0.5;
    },
    dispose() {
      depth.dispose();
      for (const wire of wires.values()) wire.dispose();
      for (const fill of fills.values()) fill.dispose();
      dots.dispose();
      geometry.dispose();
    },
  };
}
