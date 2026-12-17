/*
 * The stones' plugin of the new engine (16/12/2026), ours: up to three lightings of the stones (envMap, envMap2, envMap3,
 * chosen per stone by envMapIndex), and makeDiamond(mesh, options, settings) that turns a mesh into stones — the map of
 * its cut measured once and shared (cacheKey), copies drawn together (instancing), a large stone alone traced against
 * its own triangles. Settings by the names of the glTF extension WEBGI_materials_diamond (read and written by
 * ./gltf.ts).
 */
import { EquirectangularReflectionMapping, LinearFilter, LinearMipmapLinearFilter, Matrix3, Matrix4, type BufferGeometry, type InstancedMesh, type Mesh, type Texture } from "three";
import { AViewerPluginSync, type ThreeViewer } from "threepipe";
import { stoneShape } from "../gems";
import { JEWEL_RADIUS } from "../tp/scene";
import { cutKey, cutMap, mapSize, mapSizeBySize, releaseMap } from "./cube";
import { DIAMOND_DEFAULT, DiamondMaterial, type DiamondSettings, type GemWay } from "./DiamondMaterial";

export type MakeOptions = {
  /** Size of the cut's map (256, 512, 1024): by the number of stones when not given. */
  normalMapRes?: number;
  /** Stones of the same cut share one map. */
  cacheKey?: string;
  /** "fast": the map of the cut (by default, every stone); "trace": the stone's own triangles. */
  way?: GemWay;
};

export class DiamondPlugin extends AViewerPluginSync {
  static readonly PluginType = "BereteDiamond";
  enabled = true;
  /** The lightings of the stones (Gem Environment), by envMapIndex. */
  envMaps: (Texture | null)[] = [null, null, null];
  /** The turn of the stones' lighting (radians around the vertical, then X, Y, Z). */
  envRotation = 0;
  envRotationXYZ: [number, number, number] = [0, 0, 0];
  /** Bounces at most (phones: fewer; while the camera moves: fewer). */
  maxBounces = 16;
  readonly materials = new Set<DiamondMaterial>();
  /** Lab only: a turn (or mirror) of the stones' lighting given as it is, and whether it follows the view. */
  debugMatrix: number[] | null = null;
  debugFixed: boolean | null = null;
  /** The way every stone is drawn, whatever its shape (null: chosen per stone). */
  forceWay: GemWay | null = null;
  /** Lab only: one map per cacheKey for copies drawn together too (stones of their own mesh always share it). */
  shareCut = false;
  private maps = new Map<DiamondMaterial, { key: string; size: number }>();
  private rotation = new Matrix3();

  constructor() {
    super();
  }

  onAdded(viewer: ThreeViewer): void {
    super.onAdded(viewer);
    viewer.addEventListener("preRender", this.beforeRender);
  }

  onRemove(viewer: ThreeViewer): void {
    viewer.removeEventListener("preRender", this.beforeRender);
    super.onRemove(viewer);
  }

  /** A lighting for the stones: an equirectangular image, read sharp and, for the rays still inside, blurred (mipmaps). */
  setEnvMap(texture: Texture | null, index = 0): void {
    if (texture) {
      texture.mapping = EquirectangularReflectionMapping;
      texture.generateMipmaps = true;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.magFilter = LinearFilter;
      texture.needsUpdate = true;
    }
    this.envMaps[index] = texture;
    this._viewer?.setDirty();
  }

  /** Turns a mesh's material into a stone (its own material, kept by the mesh's copies). */
  makeDiamond(mesh: Mesh, options: MakeOptions = {}, settings: Partial<DiamondSettings> = {}): DiamondMaterial {
    const viewer = this._viewer!;
    const geometry = mesh.geometry as BufferGeometry;
    const copies = (mesh as InstancedMesh).isInstancedMesh ? (mesh as InstancedMesh).count : 1;
    const shape = stoneShape(geometry);
    // Every stone by the map of its cut, as their editor does (17/12/2026): the pavé of the VfB ring, one mesh per stone,
    // was traced and came out light where theirs is dark and sparkling; by its cut's map it matches, and runs faster.
    // "trace" stays for whoever asks for it.
    const way: GemWay = options.way ?? this.forceWay ?? "fast";
    const s = { ...DIAMOND_DEFAULT, ...settings };
    let cube = null;
    let key = "";
    let size = 0;
    if (way === "fast") {
      mesh.updateWorldMatrix(true, false);
      // Its size in the scene (a copy's own matrix may scale it down: their files keep a unit stone scaled per copy).
      let scale = mesh.matrixWorld.getMaxScaleOnAxis();
      if (copies > 1) {
        const m = new Matrix4();
        (mesh as InstancedMesh).getMatrixAt(0, m);
        scale *= m.getMaxScaleOnAxis();
      }
      const rel = (shape.radius * scale) / JEWEL_RADIUS;
      // Copies drawn together keep their geometry's map. Stones that are each their own mesh (a pavé saved stone by
      // stone, or row by row, each turned its own way) share one map per layer, as their editor shares one per cacheKey:
      // the VfB ring's 159 meshes, 4.7 GB of maps that way, 11 maps of 512 now, and the dark sparkling pavé of their picture.
      const shared = copies === 1 && !!options.cacheKey;
      size = options.normalMapRes ?? Math.min(mapSize(copies), mapSizeBySize(rel), shared ? 512 : 1024);
      key = cutKey(geometry, options.cacheKey ? (shared || this.shareCut ? options.cacheKey : options.cacheKey + ":" + geometry.uuid) : undefined);
      cube = cutMap(viewer.renderManager.webglRenderer, geometry, size, key);
    }
    const material = new DiamondMaterial(geometry, way, s, cube, this.envMaps[s.envMapIndex] ?? this.envMaps[0] ?? null);
    // A block of several stones under one map: their pavé, measured against theirs (VfB ring, 17/12/2026), stones median
    // 0.25 where theirs is 0.50; × 1.55 brings it to 0.41 and the ring's likeness up (0.817 → 0.827, face).
    if (way === "fast" && stonesIn(geometry) > 2) material.gain = BLOCK_GAIN;
    material.name = (Array.isArray(mesh.material) ? mesh.material[0]?.name : mesh.material?.name) ?? "";
    material.apply({}, this.maxBounces);
    this.materials.add(material);
    if (way === "fast") this.maps.set(material, { key, size });
    mesh.material = material;
    viewer.setDirty();
    return material;
  }

  /** Lets a stone's material go (its cut's map freed when no stone uses it). */
  release(material: DiamondMaterial): void {
    const map = this.maps.get(material);
    if (map) releaseMap(map.key, map.size);
    this.maps.delete(material);
    this.materials.delete(material);
    material.dispose();
  }

  setBounces(max: number): void {
    this.maxBounces = max;
    for (const m of this.materials) m.setBounces(max);
  }

  private beforeRender = () => {
    const viewer = this._viewer;
    if (!viewer) return;
    const fixed = this.debugFixed ?? !!viewer.scene.fixedEnvMapDirection;
    const k = Math.PI / 180;
    const [rx, ry, rz] = this.envRotationXYZ;
    const turn = new Matrix4().makeRotationY(-this.envRotation);
    turn.multiply(new Matrix4().makeRotationFromEuler({ x: rx * k, y: ry * k, z: rz * k, order: "XYZ", isEuler: true } as never));
    this.rotation.setFromMatrix4(turn);
    if (this.debugMatrix) this.rotation.fromArray(this.debugMatrix);
    for (const m of this.materials) {
      const own = m.settings;
      let rot = this.rotation;
      if (own.envRotation || own.envRotationXYZ) {
        const [ox, oy, oz] = own.envRotationXYZ ?? [0, 0, 0];
        const t = new Matrix4().makeRotationY(-(own.envRotation ?? 0) * k).multiply(new Matrix4().makeRotationFromEuler({ x: ox * k, y: oy * k, z: oz * k, order: "XYZ", isEuler: true } as never));
        rot = new Matrix3().setFromMatrix4(turn.clone().multiply(t));
      }
      m.setEnv(this.envMaps[own.envMapIndex] ?? this.envMaps[0] ?? null, rot, fixed);
    }
  };
}

/** More light for a block of stones drawn by one map (see DiamondMaterial.gain). */
const BLOCK_GAIN = 1.55;

const pieces = new WeakMap<BufferGeometry, number>();

/** How many separate stones a geometry holds (vertices at the same place joined), counted up to 8. */
export function stonesIn(geometry: BufferGeometry): number {
  const known = pieces.get(geometry);
  if (known !== undefined) return known;
  const pos = geometry.getAttribute("position");
  if (!pos) return 1;
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const step = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z, 1e-9) * 1e-5;
  const ids = new Map<string, number>();
  const vertex = new Int32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const k = Math.round(pos.getX(i) / step) + "," + Math.round(pos.getY(i) / step) + "," + Math.round(pos.getZ(i) / step);
    let id = ids.get(k);
    if (id === undefined) ids.set(k, (id = ids.size));
    vertex[i] = id;
  }
  const parent = new Int32Array(ids.size).map((_, i) => i);
  const root = (a: number): number => {
    while (parent[a] !== a) a = parent[a] = parent[parent[a]!]!;
    return a;
  };
  const join = (a: number, b: number) => {
    const ra = root(a), rb = root(b);
    if (ra !== rb) parent[ra] = rb;
  };
  const index = geometry.getIndex();
  const n = index ? index.count : pos.count;
  for (let t = 0; t + 2 < n; t += 3) {
    const a = vertex[index ? index.getX(t) : t]!, b = vertex[index ? index.getX(t + 1) : t + 1]!, c = vertex[index ? index.getX(t + 2) : t + 2]!;
    join(a, b);
    join(b, c);
  }
  const roots = new Set<number>();
  for (let i = 0; i < parent.length && roots.size < 8; i++) roots.add(root(i));
  pieces.set(geometry, roots.size);
  return roots.size;
}
