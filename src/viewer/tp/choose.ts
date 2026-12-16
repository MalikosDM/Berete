/*
 * Which 3D engine a viewer shows (16/12/2026): the admin's switch « Moteur 3D : nouveau / ancien », given with each model
 * (PublicModel.engine), the new one when nothing says otherwise. For comparing on the same page: ?moteur=ancien or
 * ?moteur=nouveau in the address. Kept apart from the engine itself, so that choosing never loads it.
 */
import type { PublicModel } from "@/data/models";

export type EngineChoice = "new" | "old";

export function engineOf(model: Pick<PublicModel, "engine">): EngineChoice {
  if (typeof window !== "undefined") {
    const asked = new URLSearchParams(window.location.search).get("moteur");
    if (asked === "ancien" || asked === "old") return "old";
    if (asked === "nouveau" || asked === "new") return "new";
  }
  return model.engine === "old" ? "old" : "new";
}

/** A phone or a small tablet: the light version, a lighter stone material, no glow, at most 1.5 pixels per point. */
export function isPhone(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  return coarse && Math.min(window.screen.width, window.screen.height) < 900;
}
