/*
 * The 3D engine the site shows (16/12/2026): « new » (threepipe and its realistic rendering, set as the iJewel3D editor's
 * default scene: src/viewer/tp/) or « old » (our first engine, src/viewer/Stage.tsx), during the change from one to the
 * other. Chosen in the admin (3D → Moteur 3D), kept in ServerSetting (key 3d.engine), given with each model
 * (PublicModel.engine). Read once, then again at most every 30 s (a change made on another server process shows soon).
 */
import { prisma } from "../db.js";

export type Engine3D = "new" | "old";

const KEY = "3d.engine";
let current: Engine3D = "new";
let readAt = 0;

export async function refreshEngine(): Promise<Engine3D> {
  try {
    const row = await prisma.serverSetting.findUnique({ where: { key: KEY } });
    current = row?.value === "old" ? "old" : "new";
    readAt = Date.now();
  } catch {
    // The base not reached: the last value known (the new engine at first).
  }
  return current;
}

/** The engine of the moment (never waits: the value read last). */
export function engine3d(): Engine3D {
  if (Date.now() - readAt > 30_000) {
    readAt = Date.now();
    void refreshEngine();
  }
  return current;
}

export async function setEngine3d(engine: Engine3D): Promise<void> {
  if (engine === "new") await prisma.serverSetting.deleteMany({ where: { key: KEY } });
  else await prisma.serverSetting.upsert({ where: { key: KEY }, create: { key: KEY, value: engine }, update: { value: engine } });
  current = engine;
  readAt = Date.now();
}
