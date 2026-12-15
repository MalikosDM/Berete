/*
 * A file of the site itself (/media/…: a photo or a film of a piece), read on the server: the macro of a technique sent in a
 * thread, the real making photos of the demonstration. Only under /media, never a twisted path.
 */
import fs from "node:fs";
import path from "node:path";

export function siteFile(src: string): Buffer | null {
  if (!/^\/media\/[A-Za-z0-9_./-]+$/.test(src) || src.includes("..")) return null;
  for (const root of [path.resolve(process.env.STATIC_DIR ?? "dist"), path.resolve("public")]) {
    try {
      return fs.readFileSync(path.join(root, src));
    } catch {
      /* the next place */
    }
  }
  return null;
}
