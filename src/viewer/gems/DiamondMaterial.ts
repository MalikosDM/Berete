/*
 * A stone's material in the new engine (16/12/2026): our shader (./shaders.ts) in a material of the engine, with the
 * settings named as jewellers' renderers name them (the glTF extension WEBGI_materials_diamond keeps the same names).
 */
import { Color, Matrix3, Matrix4, Quaternion, Vector3, type BufferGeometry, type CubeTexture, type Texture } from "three";
import { ShaderMaterial2 } from "threepipe";
import { MeshBVH, MeshBVHUniformStruct, SAH } from "three-mesh-bvh";
import { hullOrCopy, stoneShape } from "../gems";
import { GEM_VERTEX, gemFragment } from "./shaders";

/** The settings of a stone, by the names of the WEBGI_materials_diamond extension. */
export type DiamondSettings = {
  color: number;
  envMapIntensity: number;
  envMapIndex: number;
  dispersion: number;
  squashFactor: number;
  geometryFactor: number;
  gammaFactor: number;
  absorptionFactor: number;
  reflectivity: number;
  refractiveIndex: number;
  rayBounces: number;
  diamondOrientedEnvMap: number;
  boostFactors: { x: number; y: number; z: number };
  transmission: number;
  /** Turn of the stone's lighting, degrees around the vertical then X, Y, Z (our editor's "Env Rotation"). */
  envRotation?: number;
  envRotationXYZ?: [number, number, number];
  /** Our improvement: the ray set on the facet's plane (distance kept in the map), not only on the sphere around the stone. */
  exact?: boolean;
};

/** Their default diamond (scenesettings.vjson, Diamond Plugin presets): white, index 2.42, five bounces. */
export const DIAMOND_DEFAULT: DiamondSettings = {
  color: 0xffffff,
  envMapIntensity: 1.3,
  envMapIndex: 0,
  dispersion: 0,
  squashFactor: 0.98,
  geometryFactor: 0.5,
  gammaFactor: 1,
  absorptionFactor: 1,
  reflectivity: 0.5,
  refractiveIndex: 2.42,
  rayBounces: 5,
  diamondOrientedEnvMap: 0,
  boostFactors: { x: 1, y: 1, z: 1 },
  transmission: 0,
  // Measured against their pictures (16/12/2026): the pavés of the OKA and of the octagon nearer theirs (SSIM 0.67 → 0.69
  // and 0.70 → 0.72). Phones turn it off (src/viewer/tp/engine.ts).
  exact: true,
};

export type GemWay = "fast" | "trace";

const bvhCache = new WeakMap<BufferGeometry, MeshBVHUniformStruct>();

export class DiamondMaterial extends ShaderMaterial2 {
  readonly isDiamondMaterial = true;
  readonly way: GemWay;
  settings: DiamondSettings;

  constructor(geometry: BufferGeometry, way: GemWay, settings: DiamondSettings, cube: CubeTexture | null, env: Texture | null) {
    const shape = stoneShape(geometry);
    const uniforms: Record<string, { value: unknown }> = {
      gemEnv: { value: env },
      envRot: { value: new Matrix3() },
      tableUp: { value: new Matrix3() },
      orientedLighting: { value: 0 },
      envMapIntensity: { value: 1.3 },
      refractiveIndex: { value: 2.42 },
      dispersion: { value: 0 },
      absorptionFactor: { value: 1 },
      gammaFactor: { value: 1 },
      boostFactors: { value: new Vector3(1, 1, 1) },
      gemColor: { value: new Color(1, 1, 1) },
      reflectivity: { value: 0.5 },
      transmission: { value: 0 },
      rayBounces: { value: 5 },
      squashFactor: { value: 0.98 },
      geometryFactor: { value: 0.5 },
      stoneSize: { value: shape.size },
      epsilon: { value: shape.epsilon },
      exposureK: { value: 1 },
    };
    if (way === "fast") {
      uniforms.gemCube = { value: cube };
      uniforms.gemCenter = { value: shape.center.clone() };
      uniforms.gemRadius = { value: shape.radius };
    } else {
      let bvh = bvhCache.get(geometry);
      if (!bvh) {
        bvh = new MeshBVHUniformStruct();
        bvh.updateFrom(new MeshBVH(hullOrCopy(geometry), { strategy: SAH }));
        bvhCache.set(geometry, bvh);
      }
      uniforms.bvh = { value: bvh };
    }
    super({ uniforms, vertexShader: GEM_VERTEX, fragmentShader: gemFragment(way) });
    this.way = way;
    this.settings = { ...DIAMOND_DEFAULT };
    this.userData.gem = true;
    // The engine sets FIX_ENV_DIRECTION on materials that have an envMap; a stone's lighting is its own uniform, so the
    // define is kept here, from the scene's setting (DiamondPlugin).
    this.defines = { ...this.defines };
    // Oriented Lighting: the turn that brings the stone's table (its largest facet) up.
    const turn = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(shape.table, new Vector3(0, 1, 0)));
    (this.uniforms.tableUp!.value as Matrix3).setFromMatrix4(turn);
    this.apply(settings);
  }

  /**
   * More light for a mesh that holds several stones (a row of a pavé saved as one block, as the VfB ring's): drawn by one
   * map of the whole block, its stones send back less light than each by its own map would (measured 17/12/2026).
   */
  gain = 1;

  /** Puts the settings on the shader (live). Bounces limited to `maxBounces` (phones, or while the camera moves). */
  apply(s: Partial<DiamondSettings>, maxBounces = 16): void {
    this.settings = { ...this.settings, ...s };
    const p = this.settings;
    const u = this.uniforms;
    (u.gemColor!.value as Color).setHex(p.color);
    u.envMapIntensity!.value = p.envMapIntensity * this.gain;
    u.refractiveIndex!.value = Math.max(1.01, p.refractiveIndex);
    u.dispersion!.value = Math.max(0, p.dispersion);
    u.absorptionFactor!.value = Math.max(0, p.absorptionFactor);
    u.gammaFactor!.value = Math.max(0.1, p.gammaFactor);
    (u.boostFactors!.value as Vector3).set(p.boostFactors.x, p.boostFactors.y, p.boostFactors.z);
    u.reflectivity!.value = Math.max(0, p.reflectivity);
    u.transmission!.value = Math.min(1, Math.max(0, p.transmission));
    u.rayBounces!.value = Math.min(maxBounces, Math.max(1, Math.round(p.rayBounces)));
    u.squashFactor!.value = p.squashFactor;
    u.geometryFactor!.value = p.geometryFactor;
    u.orientedLighting!.value = Math.min(1, Math.max(0, p.diamondOrientedEnvMap));
    const exact = !!p.exact && this.way === "fast";
    if (exact !== (this.defines.GEM_EXACT !== undefined)) {
      if (exact) this.defines.GEM_EXACT = "";
      else delete this.defines.GEM_EXACT;
      this.needsUpdate = true;
    }
    this.setDirty?.();
  }

  setBounces(max: number): void {
    this.uniforms.rayBounces!.value = Math.min(max, Math.max(1, Math.round(this.settings.rayBounces)));
  }

  setEnv(env: Texture | null, rotation: Matrix3 | null, fixed: boolean): void {
    this.uniforms.gemEnv!.value = env;
    if (rotation) (this.uniforms.envRot!.value as Matrix3).copy(rotation);
    const had = this.defines.FIX_ENV_DIRECTION !== undefined;
    if (fixed !== had) {
      if (fixed) this.defines.FIX_ENV_DIRECTION = "1";
      else delete this.defines.FIX_ENV_DIRECTION;
      this.needsUpdate = true;
    }
  }
}
