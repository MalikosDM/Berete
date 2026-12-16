/*
 * What the new engine draws for each layer of a jewel (16/12/2026): the same reading as the old stage (../Stage.tsx), the
 * jeweller's settings first, then the engine's own recognition (../auto.ts: a stone or a metal by its name, then by its
 * shape), then the client's choices; each turned into the new engine's terms. A metal: its alloy's colour (./scene.ts,
 * metalColor), polished as in their scene unless a finish is set. A stone: their stone of the same kind (white diamond,
 * sapphire, ruby, emerald…), at their default values (index 2.42, 5 bounces, 8 for the step cuts); a setting the
 * jeweller wrote for a stone is kept, unless it is only the old engine's default saved with the rest.
 */
import { Color } from "three";
import type { Choices } from "../Stage";
import type { LayerSetting, MetalId, ModelSettings } from "@/data/models";
import { DEFAULT_DIAMOND, type DiamondParams } from "@/data/scene3d";
import { autoLayer, type LayerAnalysis } from "../auto";
import type { DiamondSettings } from "../gems/DiamondMaterial";
import { GEMS, metalColor, type GemPreset } from "./scene";

export type DrawnRole =
  | { role: "metal"; metal: MetalId; color: Color; roughness: number }
  | { role: "gem"; settings: DiamondSettings; mapSize?: number }
  | { role: "enamel"; color: Color }
  | { role: "hide" };

/** Roughness of each finish (theirs is polished: 0). */
const FINISH_ROUGHNESS: Record<NonNullable<LayerSetting["finish"]>["kind"], number> = { polished: 0, satin: 0.3, brushed: 0.22, hammered: 0.12, aged: 0.4 };

/** The stones of the library (the configurator's chips) as their kinds of stone. */
const LIBRARY_GEMS: Record<string, { preset: GemPreset; tint?: string }> = {
  "gem/diamond": { preset: "diamond" },
  "gem/diamond-no-fire": { preset: "diamond" },
  "gem/diamond-yellow": { preset: "diamond", tint: "#f4cc48" },
  "gem/diamond-pink": { preset: "diamond", tint: "#efa0b4" },
  "gem/diamond-champagne": { preset: "diamond", tint: "#d6ae86" },
  "gem/diamond-black": { preset: "black-diamond" },
  "gem/sapphire-blue": { preset: "sapphire" },
  "gem/sapphire-pink": { preset: "sapphire", tint: "#e2558f" },
  "gem/ruby": { preset: "ruby" },
  "gem/emerald": { preset: "emerald" },
};

/** The colours a coloured stone can take on the site (../materials.ts, STONE_COLORS) as their kinds of stone. */
const COLOUR_GEMS: Record<string, GemPreset> = { "#ffffff": "diamond", "#9b111e": "ruby", "#0b6e4f": "emerald", "#f2c14e": "yellow-sapphire", "#1c1c1c": "black-diamond" };

/** A tint of their stones' kind: the colour half-way to white (their coloured stones are light tints darkened by the path inside). */
function tintOf(hex: string): number {
  const c = new Color(hex);
  return new Color().setRGB((c.r + 1) / 2, (c.g + 1) / 2, (c.b + 1) / 2).getHex();
}

/** A stone of their kind `preset`, tinted if asked. */
function stone(preset: GemPreset, tint?: string): DiamondSettings {
  const base = GEMS[preset];
  const s: DiamondSettings = { ...base, boostFactors: { ...base.boostFactors } };
  if (tint) {
    s.color = tintOf(tint);
    s.envMapIndex = 1;
    s.boostFactors = { x: 1, y: 1, z: 1 };
    if (preset === "diamond") s.absorptionFactor = 1.2;
  }
  return s;
}

/** A stone of a free colour: their kind for the site's colours, else a sapphire of that colour. */
function stoneOfColour(hex: string): DiamondSettings {
  const key = hex.toLowerCase();
  const preset = COLOUR_GEMS[key];
  return preset ? stone(preset) : stone("sapphire", key);
}

/** The jeweller's own settings of a stone, in the new engine's names (a value equal to the old engine's default is not a choice: skipped). */
function ownGem(own: Partial<DiamondParams> | undefined): Partial<DiamondSettings> {
  const out: Partial<DiamondSettings> = {};
  if (!own) return out;
  const d = DEFAULT_DIAMOND;
  const set = <K extends keyof DiamondParams>(k: K) => own[k] !== undefined && JSON.stringify(own[k]) !== JSON.stringify(d[k]);
  if (set("envIntensity")) out.envMapIntensity = own.envIntensity!;
  if (set("dispersion")) out.dispersion = own.dispersion!;
  if (set("absorption")) out.absorptionFactor = own.absorption!;
  if (set("refractiveIndex")) out.refractiveIndex = own.refractiveIndex!;
  if (set("gamma")) out.gammaFactor = own.gamma!;
  if (set("boost")) out.boostFactors = { x: own.boost![0], y: own.boost![1], z: own.boost![2] };
  if (set("transmission")) out.transmission = own.transmission!;
  if (set("reflectivity")) out.reflectivity = own.reflectivity!;
  if (set("rayBounces")) out.rayBounces = own.rayBounces!;
  if (set("orientedLighting")) out.diamondOrientedEnvMap = own.orientedLighting!;
  if (set("envRotation")) out.envRotation = own.envRotation!;
  if (set("envRotationXYZ")) out.envRotationXYZ = own.envRotationXYZ!;
  return out;
}

/** The metal and finish a library id names ("metal/rose-gold/brushed"), or null. */
function metalOfId(id: string | undefined): { metal: MetalId; finish: NonNullable<LayerSetting["finish"]>["kind"] } | null {
  if (!id?.startsWith("metal/")) return null;
  const [, metal, kind] = id.split("/");
  return { metal: metal as MetalId, finish: (kind ?? "polished") as NonNullable<LayerSetting["finish"]>["kind"] };
}

/**
 * What each layer is drawn as. `phone`: fewer bounces and the simpler way of the stones (no plane of the facet kept).
 * A layer lying apart from the jewel (the import's « apart ») is hidden unless the jeweller shows it.
 */
export function drawnRoles(names: string[], settings: ModelSettings, analysis: Record<string, LayerAnalysis>, choices: Choices, guesses: Record<string, string> | undefined, phone: boolean): Record<string, DrawnRole> {
  const out: Record<string, DrawnRole> = {};
  for (const name of names) {
    const a = analysis[name];
    const layer: LayerSetting = settings.layers[name] ?? autoLayer(a, guesses?.[name]);
    if (layer.role === "hide" || (a?.apart && !layer.showApart)) {
      out[name] = { role: "hide" };
      continue;
    }
    const chosen = choices.materials?.[name] ?? layer.material;
    if (layer.role === "metal") {
      const lib = metalOfId(chosen);
      const metal = lib?.metal ?? choices.metals[name] ?? layer.metal ?? "rose-gold";
      const finish = lib?.finish ?? layer.finish?.kind ?? "polished";
      const roughness = layer.roughness !== undefined && layer.roughness > 0.05 ? layer.roughness : FINISH_ROUGHNESS[finish];
      out[name] = { role: "metal", metal, color: metalColor(metal, layer.metalColor), roughness };
      continue;
    }
    if (layer.role === "enamel") {
      out[name] = { role: "enamel", color: new Color(choices.colors[name] ?? layer.color ?? "#ffffff") };
      continue;
    }
    // A stone: the library's chip, else its colour (coloured stones), else a white diamond.
    const lib = chosen ? LIBRARY_GEMS[chosen] : undefined;
    let s: DiamondSettings;
    if (lib) s = stone(lib.preset, lib.tint);
    else if (layer.role === "stone") s = stoneOfColour(choices.colors[name] ?? layer.color ?? "#ffffff");
    else s = stone("diamond");
    // Their default: 5 bounces; 8 for the step cuts (long facets, long paths inside), as the brief of the house asks.
    s.rayBounces = a?.cut === "step" ? 8 : 5;
    Object.assign(s, ownGem(layer.diamond));
    if (layer.role === "stone" && layer.diamond?.color && layer.diamond.color !== DEFAULT_DIAMOND.color && !lib) s.color = tintOf(layer.diamond.color);
    s.exact = !phone;
    const cube = layer.diamond?.cubeSize;
    out[name] = { role: "gem", settings: s, mapSize: typeof cube === "number" ? cube : phone ? 256 : undefined };
  }
  return out;
}
