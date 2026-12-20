// Minimal in-place GLB editor: existing buffer data stays byte-identical and
// new data is appended, so a scripted change never disturbs the rest.
import { readFileSync, writeFileSync } from 'node:fs';

const TYPES = { 5126: Float32Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array };
const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export function openGlb(file) {
  const source = readFileSync(file);
  const jsonLength = source.readUInt32LE(12);
  const gltf = JSON.parse(source.toString('utf8', 20, 20 + jsonLength));
  const original = source.subarray(20 + jsonLength + 8);
  const chunks = [Buffer.from(original)];
  let byteLength = original.length;

  /** Typed copy of an accessor's data. */
  function read(index) {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    const Type = TYPES[accessor.componentType];
    const start = original.byteOffset + view.byteOffset + (accessor.byteOffset ?? 0);
    const length = accessor.count * SIZES[accessor.type];
    return new Type(original.buffer.slice(start, start + length * Type.BYTES_PER_ELEMENT));
  }

  /** Overwrites an accessor with data of the same size. */
  function write(index, data) {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    Buffer.from(data.buffer, data.byteOffset, data.byteLength)
      .copy(chunks[0], view.byteOffset + (accessor.byteOffset ?? 0));
  }

  /** Appends data in its own buffer view and returns the new accessor. */
  function add(data, type, target, bounds = false) {
    const padding = (4 - (byteLength % 4)) % 4;
    if (padding) { chunks.push(Buffer.alloc(padding)); byteLength += padding; }
    const view = gltf.bufferViews.push({
      buffer: 0, byteOffset: byteLength, byteLength: data.byteLength, ...(target ? { target } : {}),
    }) - 1;
    chunks.push(Buffer.from(data.buffer, data.byteOffset, data.byteLength));
    byteLength += data.byteLength;
    const componentType = Number(Object.entries(TYPES).find(([, Type]) => data instanceof Type)[0]);
    const accessor = { bufferView: view, componentType, count: data.length / SIZES[type], type };
    if (bounds) {
      const size = SIZES[type];
      accessor.min = Array.from({ length: size }, () => Infinity);
      accessor.max = Array.from({ length: size }, () => -Infinity);
      data.forEach((value, i) => {
        accessor.min[i % size] = Math.min(accessor.min[i % size], value);
        accessor.max[i % size] = Math.max(accessor.max[i % size], value);
      });
    }
    return gltf.accessors.push(accessor) - 1;
  }

  function save(generator) {
    gltf.asset.generator = `${gltf.asset.generator ?? 'glTF'} + ${generator}`;
    const binary = Buffer.concat(chunks);
    const bin = Buffer.concat([binary, Buffer.alloc((4 - (binary.length % 4)) % 4)]);
    gltf.buffers = [{ byteLength: bin.length }];
    const text = Buffer.from(JSON.stringify(gltf));
    const json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
    const chunk = (data, type) => {
      const head = Buffer.alloc(8);
      head.writeUInt32LE(data.length, 0);
      head.write(type, 4);
      return Buffer.concat([head, data]);
    };
    const header = Buffer.alloc(12);
    header.write('glTF', 0);
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
    const output = Buffer.concat([header, chunk(json, 'JSON'), chunk(bin, 'BIN\0')]);
    writeFileSync(file, output);
    return output;
  }

  return { gltf, source, read, write, add, save };
}
