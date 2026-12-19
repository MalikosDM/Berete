/*
 * The new 3D engine on the site's viewers (16/12/2026): the same props and the same handle as the old stage (../Stage.tsx),
 * so that the viewer of a piece, the configurator, the client space, the embed code and « The Art of Detail » show either
 * engine (the switch « Moteur 3D : nouveau / ancien » of the admin). Here the engine owns its canvas (./engine.ts: threepipe
 * and its realistic rendering, set with every value of the iJewel3D editor's default scene, our lightings, our stones).
 *
 * The jewel is read as the old stage reads it (the site's own loader and decoders, never another server's): its layers,
 * what the engine recognises in each (../auto.ts), a pendant lying flat stood up, a part lying apart left aside; then set
 * to the radius of their scene. The views saved by the jeweller are in the old engine's units: they are converted both ways,
 * the distance kept for the same framing (their camera is narrower: 25° for our 30°). Phones: fewer pixels, no effects of
 * the screen, fewer bounces in the stones, smaller maps; a lost graphics context gives the image back (onLost), never black.
 */
import { useEffect, useRef } from "react";
import { Box3, Euler, LoaderUtils, Matrix4, PerspectiveCamera as PerspectiveCameraThree, Quaternion, Raycaster, Sphere, Vector2, Vector3, type BufferGeometry, type InstancedMesh, type Material, type Mesh, type Object3D, type PerspectiveCamera } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";
import type { Background, ModelSettings, ModelView } from "@/data/models";
import type { Ease, PoseKind, SceneSettings, Vec3, ViewsSettings } from "@/data/scene3d";
import { analyseLayer, uprightPose, type LayerAnalysis } from "../auto";
import { BACKGROUND_LOOKS } from "../backgrounds";
import { between, EASE, pathDuration, poseAt, type Pose } from "../cameraPath";
import { hdriUrl } from "../hdri";
import { splitMirrored } from "../mirror";
import { jewelPoints, MIN_DISTANCE } from "../pick";
import { stablePose } from "../pose";
import type { AnchorFrame, Choices, StageApi, StoneMeasure } from "../Stage";
import type { JewelFrame, RenderApi } from "../types";
import { takeEarly } from "./prefetch";
import { QualityGovernor } from "./quality";
import { BereteEngine } from "./engine";
import { drawnRoles } from "./layers";
import { CAMERA, GROUND, JEWEL_RADIUS } from "./scene";

/* The site's loader: Draco from /draco/, Meshopt inside the code (threepipe's own would fetch them from public servers). */
let gltfLoader: GLTFLoader | null = null;
function loader(): GLTFLoader {
  if (!gltfLoader) gltfLoader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("/draco/")).setMeshoptDecoder(MeshoptDecoder);
  return gltfLoader;
}

/** Their lightings, made by us (src/viewer/hdri/ijewel.ts): the metal's studio and the stones' room. */
/** Tests (?debug3d in the address): every stage of the page, so a point can be picked on the one under it (the jewel of the
 * commission and the picker of a marker live on the same page). */
const debugStages = new Set<{ canvas: () => HTMLCanvasElement | null; pick: (x: number, y: number) => unknown }>();

const METAL_LIGHT = "studio-ref";
const GEM_LIGHT = "gem-salon";

/** The old engine's field of view: the views it saved are framed for it. */
const OLD_FOV = 30;

type Props = {
  url: string;
  bytes: number;
  phone: boolean;
  settings: ModelSettings;
  /** The scene the jeweller set in the old engine: only its pose is read here (the new engine's light is always the same). */
  scene: SceneSettings;
  views?: ViewsSettings;
  choices: Choices;
  /** The client's turn of the lighting (radians). */
  lightAngle: number;
  background: Background;
  /** Nothing drawn behind the jewel (the page under it shows), its shadow kept on a light page. */
  transparent?: boolean;
  autoRotate: boolean;
  rotateSpeed?: number;
  anchors?: [number, number, number][];
  onAnchors?: (frames: AnchorFrame[]) => void;
  highlight: string | null;
  distance?: [number, number] | null;
  /** What the page lays over the top and the foot of the frame (CSS px): the jewel is framed in the band between them. */
  insets?: { top: number; bottom: number };
  /** Share of the frame the sphere round the jewel fills (FRAME_SHARE by default; the client's commission page asks for more). */
  share?: number;
  zoom?: boolean;
  pan?: boolean;
  polarLimits?: [number, number] | null;
  guesses?: Record<string, string>;
  onApi: (api: StageApi | null) => void;
  onProgress: (percent: number) => void;
  onReady: (layers: string[]) => void;
  onAnalysis?: (analysis: Record<string, LayerAnalysis>) => void;
  onError: () => void;
  /** The graphics context was lost (a phone short of memory): the viewer shows the image again and starts over. */
  onLost?: () => void;
  label?: string;
  className?: string;
};

type Loaded = {
  root: Object3D;
  layers: Map<string, Mesh[]>;
  analysis: Record<string, LayerAnalysis>;
  /** Points of the jewel in the root's space, and where they stand now (the old engine's space). */
  local: Vector3[];
  box: Box3;
  sphere: Sphere;
  base: Box3;
  autoPose: Quaternion | null;
  /** From the old engine's space to the scene's (the wrapper), and back. */
  toScene: Matrix4;
  toOld: Matrix4;
};

/** A computer drawing without a graphics card (software rendering): the light version, as a phone. */
function softwareRendering(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return true;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Pixels per point of a still jewel: the screen's own (an iPhone's 3 included), within a budget of pixels for the
 * largest frames (a full-screen 3D on a large Retina screen), never under one.
 */
const REST_PIXELS = 3.2e6;
function restScale(el: HTMLCanvasElement): number {
  const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const area = Math.max(1, el.clientWidth * el.clientHeight);
  return Math.max(1, Math.min(dpr, 3, Math.sqrt(REST_PIXELS / area)));
}

/** The pose (rotation about the middle of the jewel's box) the old stage gives the root. */
function placeRoot(l: Loaded, q: Quaternion): void {
  const center = l.base.getCenter(new Vector3());
  l.root.quaternion.copy(q);
  l.root.position.copy(center.clone().sub(center.clone().applyQuaternion(q)));
  l.root.updateMatrixWorld(true);
}

/** The radial gradient of the page behind the jewel (as backgroundCss: an ellipse at 50 % 45 %, to the farthest corner). */
function paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number, background: Background): void {
  const { inner, outer } = BACKGROUND_LOOKS[background];
  if (inner === outer) {
    ctx.fillStyle = inner;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const rx = (w / 2) * Math.SQRT2;
  const ry = 0.55 * h * Math.SQRT2;
  ctx.save();
  ctx.translate(w / 2, 0.45 * h);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(-w, -h * (rx / ry), 2 * w, 2 * h * (rx / ry) + h);
  ctx.restore();
}

export default function TpStage(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<BereteEngine | null>(null);
  const loaded = useRef<Loaded | null>(null);
  // Everything read at each image or by the handle, never a new engine for it.
  const live = useRef(props);
  live.current = props;
  const savedView = useRef<ModelView | null>(props.settings.view);
  savedView.current = props.settings.view;
  const flight = useRef<{ from: Pose; to: Pose; start: number; seconds: number; ease: Ease; interpolation: "spherical" | "linear" } | null>(null);
  const playing = useRef<{ start: number } | null>(null);
  const held = useRef(false);
  const governorRef = useRef<QualityGovernor | null>(null);
  /** The opening's framing, done again when the frame changes size, until the first gesture (then null). */
  const framed = useRef<{ azimuth: number; polar: number } | null>(null);
  const resumeAt = useRef(0);
  // The last finished image (a 2D copy, taken the moment it is drawn): the handle's capture() is immediate.
  const still = useRef<HTMLCanvasElement | null>(null);
  const ready = useRef(false);

  /* The engine and the jewel */
  useEffect(() => {
    const el = canvas.current;
    if (!el) return undefined;
    let alive = true;
    let lostOnce = false;
    const p = live.current;
    const light = p.phone || softwareRendering();
    const dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
    const onLost = (e: Event) => {
      e.preventDefault();
      if (lostOnce) return;
      lostOnce = true;
      (live.current.onLost ?? live.current.onError)();
    };
    el.addEventListener("webglcontextlost", onLost);
    const raycaster = new Raycaster();
    const bvhs: BufferGeometry[] = [];
    let lastLook = 0;
    let seen: boolean[] = [];
    let governor: QualityGovernor | null = null;
    // The camera's place at the last image (position and turn): it moved, or it is still.
    const lastPose = new Float64Array(7).fill(NaN);
    let lastPre = 0;

    (async () => {
      const scale = Math.min(dpr, light ? 1.5 : 2);
      const eng = await BereteEngine.create({ canvas: el, phone: light, renderScale: scale, transparent: true, effects: !light });
      if (!alive) return eng.dispose();
      engine.current = eng;
      governor = new QualityGovernor(eng, scale, light ? 4 : 16, light ? 0.75 : 1);
      governorRef.current = governor;
      governor.setRest(restScale(el));
      // The lab's handle on the Mac (development only).
      if (import.meta.env.DEV) (window as unknown as { __tpStage?: BereteEngine }).__tpStage = eng;
      const v = eng.viewer;
      if (light) eng.diamonds.setBounces(4);
      const lightings = eng.setLightings(hdriUrl(METAL_LIGHT, light), [hdriUrl(GEM_LIGHT, light), hdriUrl(GEM_LIGHT, light)]);
      const progress = (loaded: number, total: number) => {
        if (alive) live.current.onProgress(Math.min(95, Math.round((95 * loaded) / Math.max(total > 0 ? total : live.current.bytes, 1))));
      };
      const fetchItself = () =>
        new Promise<{ scene: Object3D }>((resolve, reject) =>
          loader().load(
            p.url,
            (g) => resolve(g as unknown as { scene: Object3D }),
            (e) => progress(e.loaded, e.lengthComputable ? e.total : 0),
            reject,
          ),
        );
      // The file already on its way (asked for with the engine's code, ./prefetch.ts), else asked for now.
      const early = takeEarly(p.url);
      early?.listen(progress);
      const gltf = early
        ? await early.done.then(
            (bytes) => new Promise<{ scene: Object3D }>((resolve, reject) => loader().parse(bytes, LoaderUtils.extractUrlBase(p.url), (g) => resolve(g as unknown as { scene: Object3D }), reject)),
            fetchItself,
          )
        : await fetchItself();
      if (!alive) return;
      const root = gltf.scene;
      splitMirrored(root);
      const layers = new Map<string, Mesh[]>();
      root.traverse((o: Object3D) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        const name = (mesh.material as Material).name || "default";
        const list = layers.get(name) ?? [];
        list.push(mesh);
        layers.set(name, list);
      });
      root.updateMatrixWorld(true);
      const base = new Box3().setFromObject(root, true);
      const analysis: Record<string, LayerAnalysis> = {};
      for (const [name, meshes] of layers) analysis[name] = analyseLayer(name, meshes, live.current.guesses?.[name]);
      // Parts lying apart in the file: the camera frames the main piece, as the import measured it (as the old stage).
      let local = jewelPoints(root);
      const extras = root.userData as { mainBox?: { min: number[]; max: number[] }; apartShare?: number };
      if (extras.mainBox?.min?.length === 3 && extras.mainBox.max?.length === 3 && (extras.apartShare ?? 1) < 0.05) {
        const [x0, y0, z0] = extras.mainBox.min as [number, number, number];
        const [x1, y1, z1] = extras.mainBox.max as [number, number, number];
        const pad = Math.max(x1 - x0, y1 - y0, z1 - z0) * 0.02;
        const main = new Box3(new Vector3(x0 - pad, y0 - pad, z0 - pad), new Vector3(x1 + pad, y1 + pad, z1 + pad));
        const kept = local.filter((pt) => main.containsPoint(pt));
        if (kept.length > 16) {
          local = kept;
          base.copy(main);
          for (const [name, meshes] of layers) {
            const away = meshes.every((m) => !new Box3().setFromObject(m, true).intersectsBox(main));
            if (away && analysis[name]) analysis[name].apart = true;
          }
        }
      }
      const stonePoints: Vector3[] = [];
      for (const [name, meshes] of layers) {
        if (analysis[name]?.kind !== "stone") continue;
        for (const m of meshes) {
          const inst = m as unknown as InstancedMesh;
          if (inst.isInstancedMesh) {
            const im = new Matrix4();
            for (let i = 0; i < inst.count; i += Math.max(1, Math.floor(inst.count / 400))) {
              inst.getMatrixAt(i, im);
              stonePoints.push(new Vector3().setFromMatrixPosition(im).applyMatrix4(m.matrixWorld));
            }
          } else stonePoints.push(new Box3().setFromObject(m, true).getCenter(new Vector3()));
        }
      }
      const l: Loaded = { root, layers, analysis, local, box: new Box3(), sphere: new Sphere(), base, autoPose: uprightPose(local, stonePoints), toScene: new Matrix4(), toOld: new Matrix4() };
      // The pose: the jeweller's rotation, else the engine's own (a flat pendant stood up).
      const pose = live.current.scene.pose;
      const k = Math.PI / 180;
      const [rx, ry, rz] = pose.rotation;
      const own = pose.kind === "auto" && rx === 0 && ry === 0 && rz === 0 && l.autoPose;
      placeRoot(l, own ? l.autoPose! : new Quaternion().setFromEuler(new Euler(rx * k, ry * k, rz * k, "XYZ")));
      const points = local.map((pt) => pt.clone().applyMatrix4(root.matrixWorld));
      l.box.setFromPoints(points);
      l.box.getBoundingSphere(l.sphere);
      const info = eng.adopt(root, l.sphere.center, l.sphere.radius, layers);
      l.toScene.copy(info.root.matrixWorld);
      l.toOld.copy(info.root.matrixWorld).invert();
      loaded.current = l;
      live.current.onAnalysis?.(analysis);
      applyRoles();
      applyLooks();
      applyLimits();
      first(false);
      await lightings;
      if (!alive) return;
      v.setDirty();
      // Ready once the first image with the light is drawn.
      await new Promise<void>((resolve) => {
        const once = () => {
          v.removeEventListener("postFrame", once);
          resolve();
        };
        v.addEventListener("postFrame", once);
      });
      if (!alive) return;
      live.current.onProgress(100);
      ready.current = true;
      governor?.start();
      live.current.onReady([...layers.keys()]);
    })().catch((error: unknown) => {
      console.error(error);
      if (alive) live.current.onError();
    });

    /* At each image: the camera's flight or tour, the turning, the points followed, the finished image kept */
    const onPreFrame = () => {
      const eng = engine.current;
      const l = loaded.current;
      if (!eng || !l) return;
      const cam = eng.viewer.scene.mainCamera;
      const now = performance.now();
      // The glide after a turn stopped where the eye no longer sees it move (19/12/2026): the controls slow it down image by
      // image and stop only when it is a thousandth of a radian, seconds on a slow device, and every one of those
      // invisible moves started the still again from nothing (its edges stayed in steps). Under a fifth of a pixel drawn
      // per image, it stops.
      const lastPreAt = lastPre;
      lastPre = now;
      if (!held.current && lastPreAt > 0) {
        const c = cam.controls as unknown as { enableDamping?: boolean; dampingFactor?: number; _sphericalDelta?: { theta: number; phi: number; radius: number }; _panOffset?: Vector3 } | undefined;
        const d = c?._sphericalDelta;
        if (c?.enableDamping && d) {
          const k = c.dampingFactor ?? 0.08;
          // Slowed down by the time gone, not by the images drawn: the glide lasts as long on a slow device as at sixty
          // images a second (the controls take one step of slowing per image).
          const dt = now - lastPreAt;
          if (dt > 20 && dt < 500) {
            const more = Math.pow(1 - k, dt / (1000 / 60) - 1);
            d.theta *= more;
            d.phi *= more;
            d.radius *= more;
            c._panOffset?.multiplyScalar(more);
          }
          // The jewel's half height in drawn pixels, about (its sphere fills about four fifths of the frame).
          const px = Math.max(1, eng.viewer.canvas.height) * 0.4;
          const pan = c._panOffset?.length() ?? 0;
          const step = (Math.abs(d.theta) + Math.abs(d.phi) + Math.abs(d.radius) + pan / JEWEL_RADIUS) * k * px;
          if (step > 0 && step < 0.2) {
            d.theta = 0;
            d.phi = 0;
            d.radius = 0;
            c._panOffset?.set(0, 0, 0);
          }
        }
      }
      const f = flight.current;
      if (f) {
        const t = Math.min(1, (now - f.start) / (f.seconds * 1000));
        setScenePose(between(f.from, f.to, EASE[f.ease](t), f.interpolation));
        if (t >= 1) {
          flight.current = null;
          markSoon();
        }
      } else if (playing.current) {
        const views = live.current.views;
        const pose = views ? poseAt(views, (now - playing.current.start) / 1000) : null;
        if (pose) setScenePose(toScenePose(pose));
        else playing.current = null;
      }
      const controls = cam.controls as unknown as { autoRotate: boolean; autoRotateSpeed: number } | undefined;
      if (controls) {
        const turn = live.current.autoRotate && !held.current && now > resumeAt.current && !flight.current && !playing.current;
        controls.autoRotate = turn;
        // Radians per second → the controls' speed (2 = one turn in 30 s).
        controls.autoRotateSpeed = ((live.current.rotateSpeed ?? 0.35) * 60) / (2 * Math.PI);
        if (turn) eng.viewer.setDirty();
      }
    };
    const onPostFrame = () => {
      const eng = engine.current;
      const l = loaded.current;
      if (!eng || !l) return;
      const v = eng.viewer;
      // Lighter drawing when the images come too slowly while the jewel moves, the screen's own pixels when it is still
      // (./quality.ts); the step reached is written for the tests, and whether the jewel moves.
      if (governor) {
        const cam = v.scene.mainCamera;
        const pose = [cam.position.x, cam.position.y, cam.position.z, cam.quaternion.x, cam.quaternion.y, cam.quaternion.z, cam.quaternion.w];
        const moved = held.current || pose.some((x, i) => !(Math.abs(x - lastPose[i]!) < 1e-7));
        lastPose.set(pose);
        governor.motion(moved);
        const motion = moved ? "moving" : "still";
        if (v.canvas.dataset.motion !== motion) v.canvas.dataset.motion = motion;
        governor.frame();
        const step = String(governor.step);
        if (v.canvas.dataset.qualityStep !== step) v.canvas.dataset.qualityStep = step;
      }
      // The finished image (refined), copied the moment it is drawn (the canvas is cleared after).
      if (eng.frameCount === eng.maxFrames - 1 || !still.current) {
        const src = v.canvas;
        const copy = still.current ?? document.createElement("canvas");
        copy.width = src.width;
        copy.height = src.height;
        copy.getContext("2d")?.drawImage(src, 0, 0);
        still.current = copy;
      }
      const anchors = live.current.anchors ?? [];
      const onAnchors = live.current.onAnchors;
      if (anchors.length === 0 || !onAnchors) return;
      const cam = v.scene.mainCamera as unknown as PerspectiveCamera;
      const now = performance.now();
      const w = v.canvas.clientWidth;
      const h = v.canvas.clientHeight;
      const world = anchors.map((a) => new Vector3(a[0], a[1], a[2]).applyMatrix4(l.root.matrixWorld));
      if (now - lastLook > (live.current.phone ? 320 : 180) || seen.length !== anchors.length) {
        lastLook = now;
        const metal = occluders(l, bvhs);
        const eye = cam.getWorldPosition(new Vector3());
        seen = world.map((p) => {
          const dir = p.clone().sub(eye);
          const dist = dir.length();
          raycaster.set(eye, dir.normalize());
          raycaster.far = dist;
          raycaster.firstHitOnly = true;
          const hit = raycaster.intersectObjects(metal, false)[0];
          return !hit || hit.distance > dist - 0.03;
        });
      }
      onAnchors(
        world.map((p, i) => {
          const s = p.clone().project(cam);
          const on = s.z < 1 && Math.abs(s.x) <= 1.05 && Math.abs(s.y) <= 1.05;
          return { x: ((s.x + 1) / 2) * w, y: ((1 - s.y) / 2) * h, visible: on && (seen[i] ?? true) };
        }),
      );
    };
    let attached: BereteEngine | null = null;
    const attach = window.setInterval(() => {
      const eng = engine.current;
      if (!eng || attached === eng) return;
      attached = eng;
      eng.viewer.addEventListener("preFrame", onPreFrame);
      eng.viewer.addEventListener("postFrame", onPostFrame);
      const controls = eng.viewer.scene.mainCamera.controls as unknown as { addEventListener(t: string, f: () => void): void } | undefined;
      controls?.addEventListener("start", () => {
        held.current = true;
        framed.current = null;
        flight.current = null;
        playing.current = null;
      });
      controls?.addEventListener("end", () => {
        held.current = false;
        resumeAt.current = performance.now() + 2500;
      });
      window.clearInterval(attach);
    }, 50);

    return () => {
      alive = false;
      window.clearInterval(attach);
      el.removeEventListener("webglcontextlost", onLost);
      for (const g of bvhs) disposeBoundsTree.call(g);
      const eng = engine.current;
      engine.current = null;
      loaded.current = null;
      ready.current = false;
      still.current = null;
      if (eng) {
        eng.viewer.removeEventListener("preFrame", onPreFrame);
        eng.viewer.removeEventListener("postFrame", onPostFrame);
        eng.dispose();
      }
    };
    // A new jewel: a new engine (the props of the moment are read through `live`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.url]);

  /* What each layer is drawn as: the jeweller's settings and the client's choices */
  const rolesKey = JSON.stringify([props.settings.layers, props.choices, props.highlight]);
  useEffect(() => {
    applyRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolesKey]);
  function applyRoles(): void {
    const eng = engine.current;
    const l = loaded.current;
    if (!eng || !l) return;
    const p = live.current;
    const roles = drawnRoles([...l.layers.keys()], p.settings, l.analysis, p.choices, p.guesses, p.phone);
    // Admin: one layer shown alone.
    if (p.highlight) for (const name of Object.keys(roles)) if (name !== p.highlight) roles[name] = { role: "hide" };
    eng.setRoles(roles);
  }

  /* The background (only the ground changes: the page draws the background behind the canvas) and the client's turn of the light */
  useEffect(() => {
    applyLooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.background, props.transparent, props.lightAngle]);
  function applyLooks(): void {
    const eng = engine.current;
    if (!eng) return;
    const p = live.current;
    const look = BACKGROUND_LOOKS[p.background];
    const g = eng.ground;
    if (g) {
      // Their ground catches the jewel's shadow on a light page (white, as theirs; the page's colour on a tinted one); on a
      // dark page a shadow does not show: no ground.
      g.enabled = look.light;
      const m = g.material as unknown as { color?: { set(c: string): void }; needsUpdate: boolean } | undefined;
      if (m?.color) {
        m.color.set(p.background === "white" || p.background === "studio-light" ? "#" + GROUND.material.color.toString(16).padStart(6, "0") : look.inner);
        m.needsUpdate = true;
      }
    }
    const scene = eng.viewer.scene as unknown as { environmentRotation?: Euler };
    scene.environmentRotation?.set(0, p.lightAngle, 0);
    eng.diamonds.envRotation = p.lightAngle;
    eng.viewer.setDirty();
  }

  /* The camera's limits: closest and farthest, the angle from the top, zoom and moving sideways */
  const limitsKey = JSON.stringify([props.distance, props.polarLimits, props.zoom, props.pan]);
  useEffect(() => {
    applyLimits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limitsKey]);
  function applyLimits(): void {
    const eng = engine.current;
    const l = loaded.current;
    if (!eng || !l) return;
    const p = live.current;
    const c = eng.viewer.scene.mainCamera.controls as unknown as Record<string, unknown> | undefined;
    if (!c) return;
    const scale = l.toScene.getMaxScaleOnAxis();
    const r = l.sphere.radius;
    const [lo, hi] = p.distance ?? [0, 0];
    c.minDistance = (lo > 0 ? Math.max(MIN_DISTANCE, lo * r) : MIN_DISTANCE) * scale;
    c.maxDistance = (hi > 0 ? hi * r : Math.max(r * 10, 0.05)) * scale;
    const [minDeg, maxDeg] = p.polarLimits ?? [0, 180];
    c.minPolarAngle = Math.max(0, Math.min(minDeg, maxDeg - 1)) * (Math.PI / 180);
    c.maxPolarAngle = Math.min(180, Math.max(maxDeg, minDeg + 1)) * (Math.PI / 180);
    c.enableZoom = p.zoom !== false;
    c.enablePan = p.pan !== false;
  }

  /* ---------- The camera: the old engine's units outside, the scene's inside ---------- */

  /** A pose of the old engine (its units, framed for 30°) in the scene (framed for their 25°: farther by the same share). */
  function toScenePose(pose: Pose): Pose {
    const l = loaded.current!;
    const target = new Vector3(...pose.target).applyMatrix4(l.toScene);
    const position = new Vector3(...pose.position).applyMatrix4(l.toScene);
    const k = Math.tan(((pose.fov ?? OLD_FOV) * Math.PI) / 360) / Math.tan((CAMERA.fov * Math.PI) / 360);
    position.sub(target).multiplyScalar(k).add(target);
    return { position: position.toArray() as Vec3, target: target.toArray() as Vec3 };
  }
  function toOldPose(pose: Pose): Pose {
    const l = loaded.current!;
    const k = Math.tan((CAMERA.fov * Math.PI) / 360) / Math.tan((OLD_FOV * Math.PI) / 360);
    const target = new Vector3(...pose.target);
    const position = new Vector3(...pose.position).sub(target).multiplyScalar(k).add(target);
    return { position: position.applyMatrix4(l.toOld).toArray() as Vec3, target: target.applyMatrix4(l.toOld).toArray() as Vec3 };
  }
  function scenePose(): Pose | null {
    const eng = engine.current;
    if (!eng) return null;
    const cam = eng.viewer.scene.mainCamera;
    return { position: cam.position.toArray() as Vec3, target: cam.target.toArray() as Vec3 };
  }
  function setScenePose(pose: Pose): void {
    const eng = engine.current;
    if (!eng) return;
    const cam = eng.viewer.scene.mainCamera;
    cam.position.set(...pose.position);
    cam.target.set(...pose.target);
    const controls = cam.controls as unknown as { stopDamping?: () => void; target?: Vector3 } | undefined;
    controls?.target?.set(...pose.target);
    controls?.stopDamping?.();
    cam.setDirty?.();
    eng.viewer.setDirty();
  }
  /** Glides (or jumps) to a pose of the scene. */
  function flyScene(to: Pose, seconds: number, ease: Ease = "easeInOutSine", interpolation: "spherical" | "linear" = "spherical"): void {
    const from = scenePose();
    playing.current = null;
    if (!from || seconds <= 0 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      flight.current = null;
      setScenePose(to);
      markSoon();
      return;
    }
    flight.current = { from, to, start: performance.now(), seconds, ease, interpolation };
    engine.current?.viewer.setDirty();
  }
  /**
   * The framing (17/12/2026): the sphere round the jewel's points, seen with the real angle of view of the frame, upright
   * and across (a narrow frame frames by its width), the sphere kept inside 80 % of it: the whole piece with a margin
   * of at least 10 % of the frame on every side, whatever the angle it is seen from. The views (front, side, top), the double tap and the
   * opening all frame this way. Until the first gesture the framing is done again whenever the frame changes size.
   */
  function frameSphere(azimuth: number, polar: number, smooth: boolean): void {
    const eng = engine.current;
    const l = loaded.current;
    if (!eng || !l) return;
    const el = eng.viewer.canvas;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w < 2 || h < 2) {
      framed.current = { azimuth, polar };
      return;
    }
    const { center, radius } = jewelSphere(l);
    // The band left free by what lies over the frame (the views at the top, the buttons and the hint at the foot).
    const ins = live.current.insets ?? { top: 0, bottom: 0 };
    // At most 30 % of the frame each; a frame given its own share (the stage of a commission, 19/12/2026: its choices on three
    // short lines over the foot of a phone's frame) leaves its buttons up to 55 %, the jewel always above them.
    const most = live.current.share === undefined ? 0.3 : 0.55;
    const top = Math.min(Math.max(0, ins.top), h * most);
    const bottom = Math.min(Math.max(0, ins.bottom), h * most);
    const band = h - top - bottom;
    const tanV = Math.tan((CAMERA.fov * Math.PI) / 360);
    const share = Math.min(1, Math.max(0.5, live.current.share ?? FRAME_SHARE));
    const tan = Math.min((tanV * band) / h, (tanV * w) / h) * share;
    const distance = radius / Math.sin(Math.atan(tan));
    const c = eng.viewer.scene.mainCamera.controls as unknown as { maxDistance: number; minDistance: number } | undefined;
    if (c && c.maxDistance < distance * 1.05) c.maxDistance = distance * 1.05;
    if (c && c.minDistance > distance) c.minDistance = distance * 0.5;
    const toCamera = new Vector3().setFromSphericalCoords(1, polar, azimuth);
    // The jewel's middle on the middle of the band: the camera and its target moved up or down together.
    // The screen's up in the scene: the way the camera goes when it rises towards the top (also right above the jewel).
    const up = new Vector3(-Math.cos(polar) * Math.sin(azimuth), Math.sin(polar), -Math.cos(polar) * Math.cos(azimuth));
    const shift = (((top - bottom) / 2 / (h / 2)) * tanV * distance);
    const target = center.clone().addScaledVector(up, shift);
    const position = target.clone().addScaledVector(toCamera, distance);
    flyScene({ position: position.toArray() as Vec3, target: target.toArray() as Vec3 }, smooth ? 0.9 : 0);
  }
  /**
   * Where the jewel falls in the frame once framed (its points through the camera), written on the canvas for the tests:
   * data-jewel-rect="left,top,right,bottom" in CSS pixels of the canvas.
   */
  /** The jewel's rectangle marked once the camera has taken its new place (the controls turn it at the next image). */
  function markSoon(): void {
    requestAnimationFrame(() => requestAnimationFrame(markRect));
  }

  function markRect(): void {
    const eng = engine.current;
    const l = loaded.current;
    if (!eng || !l) return;
    const el = eng.viewer.canvas;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w < 2 || h < 2) return;
    const cam = eng.viewer.scene.mainCamera;
    const probe = new PerspectiveCameraThree(CAMERA.fov, w / h, 0.01, 1000);
    // The camera's own turn (right above the jewel a look-at would pick another roll than the controls').
    cam.updateMatrixWorld(true);
    cam.matrixWorld.decompose(probe.position, probe.quaternion, new Vector3());
    probe.updateMatrixWorld(true);
    probe.updateProjectionMatrix();
    const m = l.root.matrixWorld;
    const p = new Vector3();
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const pt of l.local) {
      p.copy(pt).applyMatrix4(m).project(probe);
      const x = ((p.x + 1) / 2) * w;
      const y = ((1 - p.y) / 2) * h;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    el.dataset.jewelRect = [x0, y0, x1, y1].map((v) => v.toFixed(1)).join(",");
  }
  /** The angles of a pose (from its target to its camera). */
  function anglesOf(pose: Pose): { azimuth: number; polar: number } {
    const d = new Vector3(...pose.position).sub(new Vector3(...pose.target));
    return { azimuth: Math.atan2(d.x, d.z), polar: Math.acos(Math.min(1, Math.max(-1, d.y / Math.max(1e-9, d.length())))) };
  }
  /** The first view: from the jeweller's angle, else a pendant stood up from the front, else three quarters from above. */
  function first(smooth: boolean): void {
    const l = loaded.current;
    if (!l) return;
    let a: { azimuth: number; polar: number };
    if (savedView.current) a = anglesOf(toScenePose(savedView.current));
    else {
      const pose = live.current.scene.pose;
      const upright = Boolean(l.autoPose && pose.kind === "auto" && pose.rotation.every((x) => x === 0));
      const wide = l.box.max.x - l.box.min.x >= l.box.max.z - l.box.min.z;
      a = upright ? { azimuth: 0.18, polar: 1.3 } : { azimuth: wide ? 0.25 : Math.PI / 2 + 0.25, polar: 1.0 };
    }
    framed.current = a;
    frameSphere(a.azimuth, a.polar, smooth);
  }

  /* The opening's framing done again when what lies over the frame changes (its buttons drawn once the jewel is ready) */
  const insetsKey = JSON.stringify(props.insets ?? null);
  useEffect(() => {
    const a = framed.current;
    if (a && loaded.current && !held.current && !flight.current) frameSphere(a.azimuth, a.polar, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insetsKey]);

  /* The opening's framing done again when the frame changes size (a page settling, a phone turned), until the first gesture */
  useEffect(() => {
    const el = canvas.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let last = "";
    const ro = new ResizeObserver(() => {
      const size = el.clientWidth + "x" + el.clientHeight;
      if (size === last) return;
      last = size;
      // A still jewel drawn at the screen's own resolution, for its new size (its still gathered again from nothing).
      governorRef.current?.setRest(restScale(el));
      const a = framed.current;
      if (a && loaded.current && !held.current && !flight.current) frameSphere(a.azimuth, a.polar, false);
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- The handle the viewer around gets (the same as the old stage's) ---------- */
  useEffect(() => {
    const viewsDuration = () => {
      const v = live.current.views;
      return v && v.list.length >= 2 ? pathDuration(v) : 0;
    };
    const render: RenderApi = {
      async renderStill() {
        throw new Error("new engine: no export here");
      },
      setPathTime() {},
      viewsDuration,
      views: () => live.current.views?.list ?? [],
      setView() {},
      setMetal() {},
      restore() {},
    };
    const api: StageApi = {
      view(kind) {
        flight.current = null;
        playing.current = null;
        if (kind === "reset") return first(true);
        const [azimuth, polar] = { front: [0, Math.PI / 2], side: [Math.PI / 2, Math.PI / 2], top: [0, 0.0001] }[kind] as [number, number];
        framed.current = { azimuth, polar };
        frameSphere(azimuth, polar, true);
      },
      getView() {
        const pose = scenePose();
        if (!pose || !loaded.current) return null;
        const old = toOldPose(pose);
        return { position: old.position, target: old.target };
      },
      capture() {
        const src = still.current;
        if (!src) return null;
        const out = document.createElement("canvas");
        out.width = src.width;
        out.height = src.height;
        const ctx = out.getContext("2d");
        if (!ctx) return null;
        if (!live.current.transparent) paintBackground(ctx, out.width, out.height, live.current.background);
        ctx.drawImage(src, 0, 0);
        try {
          return out.toDataURL("image/png");
        } catch {
          return null;
        }
      },
      pick(clientX, clientY) {
        const eng = engine.current;
        const l = loaded.current;
        if (!eng || !l) return null;
        const el = eng.viewer.canvas;
        const rect = el.getBoundingClientRect();
        const ndc = new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
        const ray = new Raycaster();
        ray.setFromCamera(ndc, eng.viewer.scene.mainCamera as unknown as PerspectiveCamera);
        const meshes: Object3D[] = [];
        l.root.traverse((o) => (o as Mesh).isMesh && o.visible && meshes.push(o));
        const hit = ray.intersectObjects(meshes, false)[0];
        if (!hit) return null;
        const local = hit.point.clone().applyMatrix4(l.root.matrixWorld.clone().invert());
        return [local.x, local.y, local.z];
      },
      goTo(pose, seconds = 1.2, ease = "easeInOutSine", interpolation = "spherical") {
        if (!loaded.current) return;
        flyScene(toScenePose(pose), seconds, ease, interpolation);
      },
      playViews(on) {
        flight.current = null;
        playing.current = on ? { start: performance.now() } : null;
        engine.current?.viewer.setDirty();
      },
      seek(t) {
        const v = live.current.views;
        if (!v || v.list.length < 2 || !loaded.current) return;
        const once = { ...v, loop: false, pause: 0 };
        const p = poseAt(once, Math.min(1, Math.max(0, t)) * pathDuration(once));
        if (p) setScenePose(toScenePose(p));
      },
      fit() {
        const pose = scenePose();
        if (!pose) return;
        const a = anglesOf(pose);
        frameSphere(a.azimuth, a.polar, true);
      },
      look(azimuth, polar) {
        flight.current = null;
        playing.current = null;
        frameSphere(azimuth, polar, true);
      },
      zoomBy(factor) {
        const eng = engine.current;
        const pose = scenePose();
        if (!eng || !pose) return;
        const c = eng.viewer.scene.mainCamera.controls as unknown as { minDistance: number; maxDistance: number } | undefined;
        const target = new Vector3(...pose.target);
        const offset = new Vector3(...pose.position).sub(target);
        const d = Math.min(c?.maxDistance ?? Infinity, Math.max(c?.minDistance ?? 0, offset.length() * factor));
        flyScene({ position: target.clone().add(offset.setLength(d)).toArray() as Vec3, target: pose.target }, 0.4);
      },
      stablePose(kind: PoseKind) {
        const root = loaded.current?.root;
        return root ? stablePose(root, kind) : [0, 0, 0];
      },
      measureStones: () => ({}) as Record<string, StoneMeasure>,
      analysis: () => loaded.current?.analysis ?? null,
      handles: {
        render,
        jewel: () => loaded.current?.root ?? null,
        frame(): JewelFrame | null {
          const l = loaded.current;
          if (!l) return null;
          const size = l.box.getSize(new Vector3());
          return { center: l.sphere.center.toArray() as Vec3, radius: l.sphere.radius, minY: l.box.min.y, size: size.toArray() as Vec3 };
        },
        async exportGlb() {
          throw new Error("new engine: the .glb is exported by the editor");
        },
      },
    };
    props.onApi(api);
    const debug = new URLSearchParams(window.location.search).has("debug3d");
    const entry = { canvas: () => engine.current?.viewer.canvas ?? null, pick: (x: number, y: number) => api.pick(x, y) };
    if (debug) {
      debugStages.add(entry);
      (window as unknown as Record<string, unknown>).__berete3d = {
        pick: (x: number, y: number) => {
          for (const s of [...debugStages].reverse()) {
            const r = s.canvas()?.getBoundingClientRect();
            if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return s.pick(x, y);
          }
          return null;
        },
      };
    }
    return () => {
      props.onApi(null);
      debugStages.delete(entry);
    };
    // The handle reads everything through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.onApi]);

  return <canvas ref={canvas} data-berete-engine="new" aria-label={props.label} className={"absolute inset-0 block h-full w-full touch-none " + (props.className ?? "")} />;
}

/** Share of the frame the sphere round the jewel may fill: the rest is the margin, 10 % of the frame on every side. */
const FRAME_SHARE = 0.8;

/** The sphere round the jewel's points where they stand now, in the scene: the middle of their box, the farthest point. */
function jewelSphere(l: Loaded): { center: Vector3; radius: number } {
  const m = l.root.matrixWorld;
  const box = new Box3();
  const p = new Vector3();
  for (const pt of l.local) box.expandByPoint(p.copy(pt).applyMatrix4(m));
  const center = box.getCenter(new Vector3());
  let r2 = 0;
  for (const pt of l.local) r2 = Math.max(r2, p.copy(pt).applyMatrix4(m).distanceToSquared(center));
  return { center, radius: Math.max(Math.sqrt(r2), 1e-3) };
}

/** The metal of the jewel (the stones left out: they are many and small), with its bounds trees for fast rays. */
function occluders(l: Loaded, made: BufferGeometry[]): Object3D[] {
  const out: Object3D[] = [];
  l.root.traverse((o) => {
    const mesh = o as Mesh & { isInstancedMesh?: boolean };
    if (!mesh.isMesh || mesh.isInstancedMesh || !mesh.visible) return;
    const material = mesh.material as Material & { isDiamondMaterial?: boolean };
    if (material?.isDiamondMaterial) return;
    const g = mesh.geometry as BufferGeometry & { boundsTree?: unknown };
    if (!g.boundsTree) {
      computeBoundsTree.call(g);
      made.push(g);
    }
    mesh.raycast = acceleratedRaycast;
    out.push(mesh);
  });
  return out;
}
