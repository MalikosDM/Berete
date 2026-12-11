// The film of The Bespoke Journey, one per language of the site (Yoni, 10/12/2026: a voice-over film of the whole journey, up to
// the client space where the client receives the 3D and approves it, made apart in several languages). Drop each film in
// .local/journey-films/ (or JOURNEY_FILMS_DIR) named by its language: en.mp4, fr.mov, es.mp4, de.mp4, nl.mp4, ar.mp4. Then:
//   node scripts/journey-film.mjs            (every film found; a film already made from the same file is skipped)
//   node scripts/journey-film.mjs --only=fr  (one language)
// Each becomes, in public/media/journey/: a computer copy (H.264, 1080p at most, its sound in AAC), a light phone copy (720p) and
// its poster (POSTER_AT seconds, 2 by default), versioned by the content of the file; src/data/journey-films.generated.json tells
// the page (src/pages/Process.tsx) which languages have their film. A page without its film shows the English one, else the six
// steps in images. Needs ffmpeg and ffprobe on the PATH.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = process.env.JOURNEY_FILMS_DIR || join(ROOT, ".local/journey-films");
const OUT = join(ROOT, "public/media/journey");
const JSON_OUT = join(ROOT, "src/data/journey-films.generated.json");
const LANGS = ["en", "fr", "es", "de", "nl", "ar"];
const POSTER_AT = Number(process.env.POSTER_AT || 2);
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",") ?? null;

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(cmd + " failed: " + String(r.stderr).slice(-800));
  return String(r.stdout);
};
const probe = (file) => {
  const info = JSON.parse(run("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", file]));
  const v = info.streams.find((s) => s.codec_type === "video");
  const rotated = Math.abs(Number(v?.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? v?.tags?.rotate ?? 0)) % 180 === 90;
  return { width: rotated ? v.height : v.width, height: rotated ? v.width : v.height, audio: info.streams.some((s) => s.codec_type === "audio") };
};
// Fit inside a box (short side, long side), never larger than the original, even sizes.
const fit = (short, long) => "scale=w='trunc(iw*min(1,min(" + short + "/min(iw,ih)," + long + "/max(iw,ih)))/2)*2':h=-2:flags=lanczos";
const COPIES = { desktop: { short: 1080, long: 1920, crf: 22, maxrate: 5000, audio: "160k" }, mobile: { short: 720, long: 1280, crf: 24, maxrate: 1500, audio: "96k" } };
const encode = (src, out, copy, audio) =>
  run("ffmpeg", [
    "-y", "-v", "error", "-i", src, "-map", "0:v:0", ...(audio ? ["-map", "0:a:0"] : []),
    "-vf", fit(copy.short, copy.long) + ",format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-crf", String(copy.crf), "-maxrate", copy.maxrate + "k", "-bufsize", copy.maxrate * 2 + "k",
    ...(audio ? ["-c:a", "aac", "-b:a", copy.audio, "-ac", "2"] : ["-an"]),
    "-map_metadata", "-1", "-movflags", "+faststart", out,
  ]);

const films = existsSync(JSON_OUT) ? JSON.parse(readFileSync(JSON_OUT, "utf8")) : {};
mkdirSync(OUT, { recursive: true });
const found = existsSync(SRC) ? readdirSync(SRC).filter((f) => /\.(mp4|mov|m4v)$/i.test(f)) : [];
if (found.length === 0) console.log("No film in " + SRC + " (named en.mp4, fr.mov…): nothing to do.");
for (const file of found) {
  const lang = file.replace(/\.[^.]+$/, "").toLowerCase();
  if (!LANGS.includes(lang)) {
    console.log("Skipped " + file + ": the name must be a language of the site (" + LANGS.join(", ") + ").");
    continue;
  }
  if (only && !only.includes(lang)) continue;
  const src = join(SRC, file);
  const hash = createHash("sha256").update(readFileSync(src)).update(String(POSTER_AT)).digest("hex").slice(0, 10);
  const base = "film-" + lang + "." + hash;
  if (films[lang]?.video === "/media/journey/" + base + ".mp4" && existsSync(join(OUT, base + ".mp4"))) {
    console.log(lang + ": already made.");
    continue;
  }
  // The copies made from an older file of this language go.
  for (const old of readdirSync(OUT)) if (old.startsWith("film-" + lang + ".") && !old.startsWith(base)) rmSync(join(OUT, old));
  const info = probe(src);
  console.log(lang + ": " + file + " (" + info.width + " × " + info.height + (info.audio ? ", with sound" : ", silent") + ", " + Math.round(statSync(src).size / 1e6) + " MB)");
  encode(src, join(OUT, base + ".mp4"), COPIES.desktop, info.audio);
  encode(src, join(OUT, base + ".720.mp4"), COPIES.mobile, info.audio);
  run("ffmpeg", ["-y", "-v", "error", "-ss", String(POSTER_AT), "-i", src, "-frames:v", "1", "-vf", fit(1080, 1920), "-c:v", "libwebp", "-quality", "82", join(OUT, base + ".poster.webp")]);
  const out = probe(join(OUT, base + ".mp4"));
  films[lang] = {
    video: "/media/journey/" + base + ".mp4",
    mobile: "/media/journey/" + base + ".720.mp4",
    poster: "/media/journey/" + base + ".poster.webp",
    width: out.width,
    height: out.height,
    audio: info.audio,
  };
}
// A language whose film was taken away from the folder keeps its film until its files are removed by hand: nothing is lost.
writeFileSync(JSON_OUT, JSON.stringify(films, null, 2) + "\n");
console.log("Films of The Bespoke Journey: " + (Object.keys(films).join(", ") || "none yet") + ".");
