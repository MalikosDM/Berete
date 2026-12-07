#!/usr/bin/env node
/**
 * The two scenes of the call of 28/11/2026 (Yoni and Malik), made from their masters into the files of the site:
 *
 *   musee    the opening of the home page: the black room with its thin plinths (decor made by AI: a decor, never a piece), in two
 *            versions (Yoni chooses, 29/11/2026): A, the Safi Link on its bust on the central plinth; B, the room all black and the
 *            real Sirius trunk on the floor in the middle. The busts with Yoni's pieces, each in a layer of its own (a link, a bubble;
 *            the admin chooses which piece stands on which plinth among the busts made here). scripts/musee-compose.py makes the
 *            room (the same light, the same blacks, shadows, grain); scripts/musee-busts.py the busts (07/12/2026: remade by AI from
 *            the real photos of Yoni, validated by Malik, taken as they are: their outline without its white, the light of the room).
 *   atelier  the top of The Atelier (29/11/2026, Yoni: « quelque chose de sombre, qu'on ne voit pas trop les gens mais qu'on les voit
 *            derrière »): the dark atelier, a walnut bench in front, two craftsmen in the shadow behind (decor made by AI); its
 *            blurred, darkened copy behind every film that plays (the window of The Atelier), a frame of its bench for the pages
 *            of the pieces beside the way to The Atelier.
 *
 *   node scripts/scene-media.mjs [--only=musee,atelier]
 *
 * Masters (never in Git): .local/yoni-0212/ia/musee-socles-fins-ia.jpg and atelier-sombre-ia.jpg (MUSEE_DECOR, ATELIER_DECOR),
 * the photo of the Sirius trunk (the disk, else HERO_SOURCE), the busts of Malik (.local/hero-bustes-0712/, BUSTS_DIR: each its
 * cut-out and the same image in 4K on white). Without the master of the room, the room on the site is kept as it is (its files,
 * its plinths) and only the busts are made. Files: public/media/pages/{musee,atelier}/…<v>.webp, listed in
 * src/data/scenes.generated.json.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, rmSync, mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DISK = process.env.BERETE_DISK ?? "/Volumes/Disque externe";
const IA = join(ROOT, ".local", "yoni-2811", "ia");
// (2/12/2026) The room with the thin plinths Yoni asked for (« les socles doivent être beaucoup plus fins »).
const MUSEE_DECOR = process.env.MUSEE_DECOR ?? join(ROOT, ".local", "yoni-0212", "ia", "musee-socles-fins-ia.jpg");
const ATELIER_DECOR = process.env.ATELIER_DECOR ?? join(ROOT, ".local", "yoni-0212", "ia", "atelier-sombre-ia.jpg");
const HERO_DISK = join(DISK, "Berete - Dossiers icloud", "00 Contexte Yoni", "Accueil (photo ecrin)", "accueil-ecrin-sirius-desktop.jpg");
const TRUNK = process.env.HERO_SOURCE ? resolve(process.env.HERO_SOURCE) : existsSync(HERO_DISK) ? HERO_DISK : join(ROOT, ".local", "hero-2811", "source-3200.webp");
const OUT = join(ROOT, "public", "media", "pages");
const DATA = join(ROOT, "src", "data", "scenes.generated.json");
const TOOL = join(ROOT, ".local", "bin", "cutout-mask");

/**
 * The busts that can stand on the plinths (the admin chooses among them): the page of the piece → its bust, remade by AI from the
 * real photos of Yoni and validated by Malik (07/12/2026): <BUSTS_DIR>/bustes-detoures/<slug>.png and
 * <BUSTS_DIR>/bustes-fond-blanc-4k/<slug>.jpg. The jersey of Noah Okafor waits for its bust (its old cut piece of photo is gone):
 * not among the busts until its files are there.
 */
export const MUSEE_BUSTS = [
  "kevin-schade-dragon-ball-pendant",
  "skp-the-butterfly-effect",
  "the-safi-link",
  "malik-tillman-cross-pendant",
  "baguette-cuban-chain",
  "angelo-stiller-as-pendant",
  "noah-okafor-octagon-pendant",
  "lois-openda-script-pendant",
];
const BUSTS_DIR = process.env.BUSTS_DIR ?? join(ROOT, ".local", "hero-bustes-0712");
const DECOR_WIDTHS = [1280, 1920, 2560, 3200];
// (07/12/2026) Sharp on a Retina screen and a large screen: up to 1280 px wide (the bust of the middle, on a 5K screen).
const BUST_WIDTHS = [320, 640, 960, 1280];
/**
 * The size of the busts in the room (07/12/2026, Malik: « un peu plus larges que le socle, sans se toucher », the Safi Link in the
 * middle the largest): on each plinth, a bust as high as LAMP times the room between the top of its plinth and the lamp over it
 * (the lamp always seen just above its head, its light falling on it); the bust of the middle LARGER times the busts in front.
 * A bust is drawn as wide as its plinth says, its height by its own proportions (BUST_RATIO: their usual height / width).
 */
const LAMP = 0.86;
const BUST_RATIO = 1.46;
const LARGER = 1.45;
/** The frame of the bench and the craftsmen behind it (shares of the image), shown small on the pages of the pieces. */
const BENCH = [0.3, 0.3, 0.92, 0.94];
const ATELIER_WIDTHS = [960, 1600, 2560, 3200];

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? new Set(onlyArg.slice(7).split(",")) : null;
const want = (k) => !ONLY || ONLY.has(k);
const data = existsSync(DATA) ? JSON.parse(readFileSync(DATA, "utf8")) : {};
const fingerprint = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 10);

function clear(dir) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) rmSync(join(dir, f));
}

async function encode(input, dir, stem, widths, v, { avif = true, quality = 82 } = {}) {
  const out = { webp: [], avif: [] };
  for (const w of widths) {
    const base = sharp(input).resize({ width: w, kernel: "lanczos3" });
    const webp = stem + "-" + w + "." + v + ".webp";
    await base.clone().webp({ quality, alphaQuality: 90 }).toFile(join(dir, webp));
    out.webp.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + webp });
    if (avif) {
      const a = stem + "-" + w + "." + v + ".avif";
      await base.clone().avif({ quality: 56, effort: 4 }).toFile(join(dir, a));
      out.avif.push({ w, src: "/media/pages/" + dir.slice(OUT.length + 1) + "/" + a });
    }
  }
  return out;
}

/** Only the files of a kind in a folder (the room and the busts are made apart). */
function clearOf(dir, prefix) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (f.startsWith(prefix)) rmSync(join(dir, f));
}

if (want("musee") && existsSync(MUSEE_DECOR)) {
  if (!existsSync(TRUNK)) throw new Error("Missing: " + TRUNK);
  if (!existsSync(TOOL)) execFileSync("swiftc", ["-O", join(ROOT, "scripts", "cutout-mask.swift"), "-o", TOOL], { stdio: "inherit" });
  const tmp = join(tmpdir(), "berete-musee");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  // The photo of the trunk flat (PNG), then the outline macOS finds in it.
  const trunk = join(tmp, "trunk.png");
  await sharp(TRUNK).rotate().png({ compressionLevel: 1 }).toFile(trunk);
  execFileSync(TOOL, [trunk, join(tmp, "trunk-mask.png")], { stdio: "ignore" });
  execFileSync("python3", ["-I", join(ROOT, "scripts", "musee-compose.py"), MUSEE_DECOR, trunk, join(tmp, "trunk-mask.png"), tmp], { stdio: ["ignore", "inherit", "inherit"] });
  const meta = JSON.parse(readFileSync(join(tmp, "musee.json"), "utf8"));
  const v = fingerprint(Buffer.concat([readFileSync(MUSEE_DECOR), readFileSync(TRUNK), readFileSync(join(ROOT, "scripts", "musee-compose.py"))]));
  const dir = join(OUT, "musee");
  clearOf(dir, "decor-");
  const decor = {};
  for (const k of ["a", "b"]) decor[k] = await encode(join(tmp, "decor-" + k + ".png"), dir, "decor-" + k, DECOR_WIDTHS, v, { quality: 80 });
  rmSync(tmp, { recursive: true, force: true });
  data.musee = { ...data.musee, version: v, width: meta.width, height: meta.height, decor, plinths: meta.plinths, centre: meta.centre, trunk: meta.trunk };
  console.log("  + public/media/pages/musee (the room)");
} else if (want("musee")) console.log("  = the room kept as it is (no master: " + MUSEE_DECOR + ")");

if (want("musee") || want("busts")) {
  const musee = data.musee;
  if (!musee?.decor) throw new Error("No room yet: run with the master of the room first");
  const files = MUSEE_BUSTS.map((slug) => ({ slug, cut: join(BUSTS_DIR, "bustes-detoures", slug + ".png"), white: join(BUSTS_DIR, "bustes-fond-blanc-4k", slug + ".jpg") }));
  for (const f of files) for (const p of [f.cut, f.white]) if (!existsSync(p)) throw new Error("Missing: " + p);
  const tmp = join(tmpdir(), "berete-busts");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const script = join(ROOT, "scripts", "musee-busts.py");
  execFileSync("python3", ["-I", script, tmp, ...files.map((f) => f.slug + "=" + f.cut + ":" + f.white)], { stdio: ["ignore", "inherit", "inherit"] });
  const meta = JSON.parse(readFileSync(join(tmp, "busts.json"), "utf8"));
  const hash = createHash("sha256").update(readFileSync(script));
  for (const f of files) hash.update(readFileSync(f.cut)).update(readFileSync(f.white));
  const v = hash.digest("hex").slice(0, 10);
  const dir = join(OUT, "musee");
  clearOf(dir, "bust-");
  const busts = {};
  for (const { slug } of files) {
    const out = await encode(join(tmp, "bust-" + slug + ".png"), dir, "bust-" + slug, BUST_WIDTHS, v, { avif: false, quality: 86 });
    busts[slug] = { ratio: meta[slug].ratio, footW: meta[slug].footW, webp: out.webp, src: out.webp.at(-1).src };
  }
  rmSync(tmp, { recursive: true, force: true });
  // The lamp over each plinth, found in the room itself (the brightest point in the column of light above its top).
  const room = join(OUT, "musee", musee.decor.a.webp.at(-1).src.split("/").pop());
  const { data: px, info } = await sharp(room).greyscale().raw().toBuffer({ resolveWithObject: true });
  const lampOf = (plinth) => {
    const x0 = Math.round(plinth.x * info.width);
    let bottom = -1;
    for (let y = 0; y < Math.round(plinth.y * info.height); y++) {
      for (let x = x0 - 15; x <= x0 + 15; x++) if (px[y * info.width + x] > 200) bottom = y;
    }
    if (bottom < 0) throw new Error("No lamp over the plinth at " + plinth.x);
    return bottom / info.height;
  };
  const aspect = musee.width / musee.height;
  const sized = (plinth) => ({ ...plinth, bust: Math.round(((plinth.y - lampOf(plinth)) * LAMP * 1e5) / (BUST_RATIO * aspect)) / 1e5 });
  const plinths = musee.plinths.map(sized);
  const front = Math.max(...plinths.map((p) => p.bust));
  const centre = sized(musee.centre);
  centre.bust = Math.min(centre.bust, Math.round(front * LARGER * 1e5) / 1e5);
  data.musee = { ...musee, plinths, centre, bustVersion: v, busts };
  console.log("  + public/media/pages/musee (" + Object.keys(busts).length + " busts)");
}

if (want("atelier")) {
  if (!existsSync(ATELIER_DECOR)) throw new Error("Missing: " + ATELIER_DECOR);
  const original = readFileSync(ATELIER_DECOR);
  const v = fingerprint(Buffer.concat([original, Buffer.from(JSON.stringify(BENCH))]));
  const dir = join(OUT, "atelier");
  clear(dir);
  const { width, height } = await sharp(original).metadata();
  // Its blacks are the black of the page (#0a0a0a), its lights untouched (a lift of the darkest values only).
  const lifted = await sharp(original).linear(245 / 255, 10).png({ compressionLevel: 1 }).toBuffer();
  const decor = await encode(lifted, dir, "atelier", ATELIER_WIDTHS, v, { quality: 80 });
  // Its blurred, darkened copy behind every film that plays (computers: wide; phones: upright, framed on the bench and the lamp).
  const soft = (img) => img.blur(5).modulate({ brightness: 0.55 });
  const room = await encode(await soft(sharp(lifted).resize({ width: 1280 })).toBuffer(), dir, "atelier-room", [1280], v, { quality: 70 });
  const upright = { left: Math.round(width * 0.24), top: 0, width: Math.round(height * 0.62), height };
  const roomPhone = await encode(await soft(sharp(lifted).extract(upright).resize({ width: 720 })).toBuffer(), dir, "atelier-room-m", [720], v, { quality: 70 });
  const [x0, y0, x1, y1] = BENCH;
  const region = { left: Math.round(x0 * width), top: Math.round(y0 * height), width: Math.round((x1 - x0) * width), height: Math.round((y1 - y0) * height) };
  const bench = await encode(await sharp(lifted).extract(region).toBuffer(), dir, "bench", [320, 640], v, { avif: false });
  data.atelier = {
    version: v,
    width,
    height,
    decor,
    room: room.webp[0].src,
    roomPhone: roomPhone.webp[0].src,
    bench: { webp: bench.webp, src: bench.webp.at(-1).src, width: region.width, height: region.height },
  };
  console.log("  + public/media/pages/atelier");
}

await writeFile(DATA, JSON.stringify(data, null, 1) + "\n");
console.log("  = src/data/scenes.generated.json");
