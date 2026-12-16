/*
 * The perfect setting of the new engine (16/12/2026): every value of the default jewellery scene of the iJewel3D
 * editor (their published scene file, scenesettings.vjson, read 16/12/2026), in the format the engine reads. Only numbers
 * and switches are taken; their lighting files are not: ours are drawn by our own code (src/viewer/hdri/ijewel.ts, files
 * made by scripts/hdri-library.ts: « studio-ref » for the metal, « gem-salon » for the stones) to the same measures. The
 * background alone changes from page to page (the black of the house, a universe…); the light stays this one. All the
 * values, setting by setting, with ours beside them: docs/3d-reglages-ijewel.md.
 */
import { Color } from "three";
import type { MetalId } from "@/data/models";
import { METAL_LOOKS } from "../materials";

/** Their camera: field of view 25°, orbit controls. */
export const CAMERA = {
  fov: 25,
  controls: {
    enableDamping: true,
    dampingFactor: 0.08,
    zoomSpeed: 0.15,
    maxZoomSpeed: 0.2,
    rotateSpeed: 2,
    panSpeed: 1,
    minDistance: 0.35,
    maxDistance: 1000,
    screenSpacePanning: true,
  },
} as const;

/** The jewel is set to this radius (their editor scales every model to it); the effects' distances are for it. */
export const JEWEL_RADIUS = 2;

/** Their scene: lighting fixed to the view, intensity 1, white background. */
export const SCENE = { envMapIntensity: 1, fixedEnvMapDirection: true, backgroundIntensity: 1 } as const;

/** Their metals (MeshStandardMaterial, polished: roughness 0, metalness 1), colours as they write them. */
export const METALS = {
  "white-gold": 0xc8c8c8,
  "yellow-gold": 0xfac484,
  "rose-gold": 0xeaaa80,
} as const;

/** The family each metal of the site is drawn from (its 18 ct colour above, then moved as our measured alloys differ). */
const FAMILY: Record<MetalId, keyof typeof METALS> = {
  "yellow-gold": "yellow-gold",
  "yellow-gold-14": "yellow-gold",
  "rose-gold": "rose-gold",
  "rose-gold-14": "rose-gold",
  "white-gold": "white-gold",
  "white-gold-14": "white-gold",
  platinum: "white-gold",
  palladium: "white-gold",
  silver: "white-gold",
  "black-rhodium": "white-gold",
};

/**
 * The colour of a metal of the site in the new engine (linear): the three golds of their scene as they are (measured
 * against their pictures, 16/12/2026: ΔE 2.6 on average), the other alloys moved from their family's colour as our
 * calibrated alloys differ (../materials.ts: 14 ct, platinum, palladium, silver, black rhodium). `own`: the jeweller's
 * own colour (#rrggbb) over the alloy's.
 */
export function metalColor(id: MetalId, own?: string): Color {
  if (own && /^#[0-9a-f]{6}$/i.test(own)) return new Color(own);
  const family = FAMILY[id] ?? "rose-gold";
  const c = new Color(METALS[family]);
  const a = METAL_LOOKS[id]?.color;
  const b = METAL_LOOKS[family].color;
  if (a && id !== family) c.setRGB(Math.min(1, (c.r * a[0]) / b[0]), Math.min(1, (c.g * a[1]) / b[1]), Math.min(1, (c.b * a[2]) / b[2]));
  return c;
}

/** The plugins' settings, as their scene file writes them (the engine reads this format). */
export const PLUGINS: Record<string, unknown>[] = [
  { type: "GBuffer", enabled: true, pass: {} },
  { type: "Progressive", maxFrameCount: 32, jitter: true, passes: { progressive: { enabled: true } } },
  { type: "Tonemap", enabled: true, extension: { toneMapping: 4, tonemapBackground: false, clipBackground: false, exposure: 1, saturation: 1, contrast: 1.1 } },
  {
    type: "SSReflection",
    passes: {
      ssr: { intensity: 1, boost: { x: 1, y: 1, z: 1, isVector3: true }, objectRadius: 1, autoRadius: true, power: 1.1, tolerance: 0.5, stepCount: 16, lowQualityFrames: 0, maskFrontRays: true, maskFrontFactor: -0.2, enabled: true },
    },
  },
  {
    type: "SSAO",
    passes: {
      ssao: {
        bilateralPass: { smoothEnabled: true, edgeSharpness: 0.1, enabled: true },
        parameters: { intensity: 0.25, occlusionWorldRadius: 1, bias: 0.001, falloff: 1.3, edgeSharpness: 0.3, blurEnabled: true },
        enabled: true,
      },
    },
  },
  { type: "FrameFade", enabled: true, pass: { enabled: true } },
  { type: "TAA", enabled: true, pass: { feedBack: { x: 0.88, y: 0.97, isVector2: true }, enabled: true } },
  { type: "Bloom", enabled: true, pass: { threshold: 2, softThreshold: 0.5, intensity: 0.2, bloomIterations: 4, radius: 0.6, power: 1, enabled: true } },
];

/** Their ground: 8 units wide, a shadow baked from 400 images of a light moved at random above the jewel. */
export const GROUND = {
  size: 8,
  yOffset: 0,
  bakedShadows: true,
  groundReflection: false,
  physicalReflections: false,
  renderToDepth: true,
  tonemapGround: false,
  limitCameraAboveGround: true,
  material: { color: 0xffffff, roughness: 1, metalness: 0, opacity: 0.95, transparent: true },
  baker: { maxFrameNumber: 400, smoothShadow: false, groundMapMode: "map" as const, alphaVignette: false },
  light: {
    intensity: 10,
    shadowParams: { enabled: true, radius: 10, width: 1024, height: 1024, bias: 0, normalBias: 0, near: 1.5, far: 20, frustumSize: 4 },
    randomParams: { focus: 0.6400712089334843, spread: 1, distanceScale: 20, direction: { x: -0.00754991027012477, y: 0.9622504486493761, z: -0.00754991027012477 } },
  },
} as const;

/** Their three saved views (side, top, angle), 1 s, easeInOutSine, spherical. */
export const VIEWS = {
  duration: 1000,
  ease: "easeInOutSine",
  pause: 200,
  interpolation: "spherical",
  views: [
    { name: "side", position: [9.669723360065811, 2.5486284927922114, -0.030707418083113062] },
    { name: "top", position: [9.9986218919311e-6, 9.999999999994978, -1.6601283734219327e-7] },
    { name: "angle", position: [2.368909759505687, 9.41984089593972, 2.3779958045589686] },
  ],
} as const;

/** Their stones (Diamond plugin presets of the scene): the settings of WEBGI_materials_diamond. */
export const GEMS = {
  diamond: { color: 0xffffff, envMapIntensity: 1.3, envMapIndex: 0, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 1, reflectivity: 0.5, refractiveIndex: 2.42, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: 1, y: 1, z: 1 }, transmission: 0 },
  sapphire: { color: 0x6ab2e4, envMapIntensity: 1, envMapIndex: 1, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 1.6, reflectivity: 0.5, refractiveIndex: 1.77, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: 1, y: 1, z: 1.2 }, transmission: 0 },
  ruby: { color: 0xe14276, envMapIntensity: 1, envMapIndex: 1, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 1.8, reflectivity: 0.5, refractiveIndex: 1.77, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: 1.3, y: 0.16, z: 0.9 }, transmission: 0 },
  emerald: { color: 0x22dfa3, envMapIntensity: 1, envMapIndex: 1, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 1.6, reflectivity: 0.5, refractiveIndex: 1.58, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: -0.3, y: 1, z: 1 }, transmission: 0 },
  "yellow-sapphire": { color: 0xffeebc, envMapIntensity: 1.3, envMapIndex: 1, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 0.9, reflectivity: 0.3, refractiveIndex: 1.77, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: 1.5, y: 1.3, z: 0 }, transmission: 0 },
  "black-diamond": { color: 0x0d0d0d, envMapIntensity: 1.3, envMapIndex: 0, dispersion: 0, squashFactor: 0.98, geometryFactor: 0.5, gammaFactor: 1, absorptionFactor: 8, reflectivity: 0.5, refractiveIndex: 2.42, rayBounces: 5, diamondOrientedEnvMap: 0, boostFactors: { x: 1, y: 1, z: 1 }, transmission: 0 },
} as const;

export type GemPreset = keyof typeof GEMS;
