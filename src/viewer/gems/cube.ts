/*
 * The map of a cut (16/12/2026): from the centre of the stone's convex shape, in every direction, the facet met (its
 * normal, outward, in RGB) and its distance to the centre (A, in radii of the stone). Measured once per cut and size of
 * image (256, 512 or 1024), shared by every stone of that cut (cacheKey): a pavé of hundreds of stones costs little more
 * than one.
 */
import { CubeCamera, DoubleSide, HalfFloatType, Mesh, NearestFilter, RGBAFormat, Scene, ShaderMaterial, Vector3, WebGLCubeRenderTarget, type BufferGeometry, type CubeTexture, type WebGLRenderer } from "three";
import { hullOrCopy, stoneShape } from "../gems";
import { CUBE_FRAGMENT, CUBE_VERTEX } from "./shaders";

type Made = { target: WebGLCubeRenderTarget; users: number };
const made = new Map<string, Made>();
const keys = new WeakMap<BufferGeometry, string>();
let counter = 0;

const material = new ShaderMaterial({
  side: DoubleSide,
  uniforms: { center: { value: new Vector3() }, radius: { value: 1 } },
  vertexShader: CUBE_VERTEX,
  fragmentShader: CUBE_FRAGMENT,
});

/** Size of a cut's map by the number of its stones (their advice: 1024 for a few, 512 in general, 256 for a pavé). */
export function mapSize(stones: number): number {
  if (stones <= 4) return 1024;
  if (stones <= 400) return 512;
  return 256;
}

/**
 * Size of a stone's map by its size in the jewel (its radius over the jewel's): a pavé stone a few pixels wide needs
 * no 1024 map; a centre stone keeps it.
 */
export function mapSizeBySize(rel: number): number {
  if (rel >= 0.12) return 1024;
  if (rel >= 0.05) return 512;
  if (rel >= 0.02) return 256;
  return 128;
}

/** The cut's key: given, or one per geometry. */
export function cutKey(geometry: BufferGeometry, given?: string): string {
  if (given) return given;
  let k = keys.get(geometry);
  if (!k) {
    k = "cut-" + ++counter;
    keys.set(geometry, k);
  }
  return k;
}

export function cutMap(renderer: WebGLRenderer, geometry: BufferGeometry, size: number, key: string): CubeTexture {
  const id = key + "@" + size;
  const found = made.get(id);
  if (found) {
    found.users++;
    return found.target.texture;
  }
  const shape = stoneShape(geometry);
  const target = new WebGLCubeRenderTarget(size, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false, depthBuffer: true });
  const scene = new Scene();
  // Its convex shape: a stone cut finely by its file keeps a few hundred triangles (same facets).
  const mesh = new Mesh(hullOrCopy(geometry), material);
  scene.add(mesh);
  material.uniforms.center!.value.copy(shape.center);
  material.uniforms.radius!.value = shape.radius;
  const camera = new CubeCamera(shape.radius * 0.001, shape.radius * 4, target);
  camera.position.copy(shape.center);
  const before = renderer.getRenderTarget();
  const alpha = renderer.getClearAlpha();
  const autoClear = renderer.autoClear;
  renderer.autoClear = true;
  renderer.setClearAlpha(0);
  camera.update(renderer, scene);
  renderer.setRenderTarget(before);
  renderer.setClearAlpha(alpha);
  renderer.autoClear = autoClear;
  mesh.geometry.dispose();
  made.set(id, { target, users: 1 });
  return target.texture;
}

export function releaseMap(key: string, size: number): void {
  const id = key + "@" + size;
  const found = made.get(id);
  if (!found) return;
  if (--found.users <= 0) {
    found.target.dispose();
    made.delete(id);
  }
}
