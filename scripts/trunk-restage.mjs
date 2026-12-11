#!/usr/bin/env node
/**
 * The Dragon Ball Trunk and The Hand Cube on the staging of the others (1/12/2026; Yoni, 27/11/2026: « tout uniforme »), made from
 * their files as the site had them before (kept once in .local/trunks-prestaged/<box>/, never in Git: the originals of the disk
 * are not needed) by scripts/trunk-restage.py, then written as the files of the site, with a new version: closed and open images
 * (720, 1080, 1440, AVIF and WebP), opening and closing films (1080, H.264, silent). Its photos stay as they are.
 *
 *   node scripts/trunk-restage.mjs [--only=dragon-ball-trunk]
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUT = join(ROOT, "public", "media", "trunks");
const DATA = join(ROOT, "src", "data", "trunks.generated.json");
const KEEP = join(ROOT, ".local", "trunks-prestaged");
const TOOL = join(ROOT, ".local", "bin", "cutout-mask");
const REFERENCE = "butterfly-trunk";
// (10/12/2026, Yoni: the Dragon Ball Trunk was cut at the bottom by this restaging; it is now made whole from its originals
// by scripts/trunk-media.mjs, with its own frame, and is no longer restaged here.)
const BOXES = ["the-hand-cube"];
const WIDTHS = [720, 1080, 1440];
const only = (process.argv.find((a) => a.startsWith("--only=")) ?? "").slice(7).split(",").filter(Boolean);

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error(cmd + " failed");
};
const probe = (file) => Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).stdout.trim());
const data = JSON.parse(readFileSync(DATA, "utf8"));
const ref = data.trunks[REFERENCE];
const file = (slug, entry, name) => join(OUT, slug, readdirSync(join(OUT, slug)).find((f) => f.startsWith(name + "." + entry.version) || f === name + "." + entry.version + ".webp"));

for (const slug of BOXES) {
  if (only.length > 0 && !only.includes(slug)) continue;
  const entry = data.trunks[slug];
  const keep = join(KEEP, slug);
  // Its files before the staging, kept once (the very first run takes them from the site; later runs start again from them).
  if (!existsSync(join(keep, "entry.json"))) {
    if (entry.staged) throw new Error(slug + ": already staged, and its earlier files are not kept");
    mkdirSync(keep, { recursive: true });
    await sharp(file(slug, entry, "closed-1440").replace(/\.avif$/, ".webp")).png().toFile(join(keep, "closed.png"));
    await sharp(file(slug, entry, "open-1440").replace(/\.avif$/, ".webp")).png().toFile(join(keep, "open.png"));
    cpSync(join(ROOT, "public", entry.opening), join(keep, "ouverture.mp4"));
    cpSync(join(ROOT, "public", entry.closing), join(keep, "fermeture.mp4"));
    writeFileSync(join(keep, "entry.json"), JSON.stringify(entry, null, 1));
  }
  const before = JSON.parse(readFileSync(join(keep, "entry.json"), "utf8"));
  const work = mkdtempSync(join(tmpdir(), "berete-restage-"));
  const refPng = join(work, "ref.png");
  await sharp(join(OUT, REFERENCE, "closed-1440." + ref.version + ".webp")).png().toFile(refPng);
  run("python3", ["-I", join(ROOT, "scripts", "trunk-restage.py"), slug, keep, refPng, work, TOOL]);
  const meta = JSON.parse(readFileSync(join(work, "meta.json"), "utf8"));
  // Its files, written in a fresh folder with their version (its photos copied as they are).
  const tmp = join(OUT, "." + slug + ".tmp");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  for (const state of ["closed", "open"]) {
    for (const w of WIDTHS) {
      const img = sharp(join(work, state + ".jpg")).resize(w, w, { kernel: "lanczos3" });
      await img.clone().avif({ quality: 55, effort: 6 }).toFile(join(tmp, state + "-" + w + ".avif"));
      await img.clone().webp({ quality: 78, effort: 6 }).toFile(join(tmp, state + "-" + w + ".webp"));
    }
  }
  for (const [src, out] of [["ouverture.mp4", "opening.mp4"], ["fermeture.mp4", "closing.mp4"]]) {
    run("ffmpeg", ["-loglevel", "error", "-y", "-i", join(work, src), "-an", "-vf", "scale=1080:1080:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "2200k", "-bufsize", "4400k", "-profile:v", "high", "-movflags", "+faststart", "-map_metadata", "-1", join(tmp, out)]);
  }
  const made = readdirSync(tmp).sort();
  const hash = createHash("sha256");
  for (const f of made) hash.update(f + "\0").update(readFileSync(join(tmp, f)));
  const v = hash.digest("hex").slice(0, 10);
  for (const f of made) renameSync(join(tmp, f), join(tmp, f.replace(/^([^.]+)\./, "$1." + v + ".")));
  // Its photos go along, named with the new version (every name of a box carries its version), their loupe copies too.
  const renamed = {};
  for (const f of readdirSync(join(OUT, slug))) {
    if (!f.startsWith("photo-")) continue;
    const g = f.replace(/^(photo-\d+)\.[0-9a-f]{10}\./, "$1." + v + ".");
    cpSync(join(OUT, slug, f), join(tmp, g));
    renamed["/media/trunks/" + slug + "/" + f] = "/media/trunks/" + slug + "/" + g;
  }
  rmSync(join(OUT, slug), { recursive: true, force: true });
  renameSync(tmp, join(OUT, slug));
  // The places of its light and of its piece were measured on its original images: its former frame, carried into the staging.
  const f0 = before.frame ?? { x: 0, y: 0, size: 1 };
  const size = f0.size / meta.scale;
  const frame = { x: f0.x + f0.size * meta.x - size * meta.cx, y: f0.y + f0.size * meta.y - size * meta.base, size };
  const base = "/media/trunks/" + slug;
  data.trunks[slug] = {
    ...before,
    version: v,
    opening: base + "/opening." + v + ".mp4",
    closing: base + "/closing." + v + ".mp4",
    duration: Math.round(probe(join(OUT, slug, "opening." + v + ".mp4")) * 100) / 100,
    closingDuration: Math.round(probe(join(OUT, slug, "closing." + v + ".mp4")) * 100) / 100,
    marble: ref.marble,
    frame: Object.fromEntries(Object.entries(frame).map(([k, x]) => [k, Math.round(x * 10000) / 10000])),
    staged: REFERENCE,
    ...(before.photos ? { photos: before.photos.map((p) => ({ ...p, src: renamed[p.src] ?? p.src })) } : {}),
  };
  // The loupe copies of its photos, under their new names (src/data/loupe.generated.json).
  const loupePath = join(ROOT, "src", "data", "loupe.generated.json");
  const loupe = JSON.parse(readFileSync(loupePath, "utf8"));
  for (const [from, to] of Object.entries(renamed)) {
    if (!loupe[from]) continue;
    loupe[to] = { ...loupe[from], src: renamed[loupe[from].src] ?? loupe[from].src };
    delete loupe[from];
  }
  writeFileSync(loupePath, JSON.stringify(loupe, null, 1) + "\n");
  rmSync(work, { recursive: true, force: true });
  console.log("  + " + slug + " (" + v + ", on the staging of " + REFERENCE + ")");
}
writeFileSync(DATA, JSON.stringify(data, null, 1) + "\n");
console.log("  = src/data/trunks.generated.json");
