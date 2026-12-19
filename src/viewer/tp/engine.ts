/*
 * The new 3D engine of Berete (16/12/2026): the free engine threepipe (Apache 2.0) with the realistic rendering plugins of
 * @threepipe/webgi-plugins (Apache 2.0), used as they are, set with every value of the iJewel3D editor's default jewellery
 * scene (./scene.ts), lit by our own lightings, and our own stones (../gems/). This file makes the viewer, loads a
 * jewel, sets its metals and stones; the stage of the site (./TpStage.tsx) and the lab (/labtp) drive it.
 */
import { Box3, Color, Group, Mesh, MeshStandardMaterial, Sphere, Vector3, type BufferGeometry, type InstancedMesh, type Material, type Object3D, type Texture } from "three";
import {
  CanvasSnapshotPlugin,
  FrameFadePlugin,
  GBufferPlugin,
  PhysicalMaterial,
  ProgressivePlugin,
  SSAAPlugin,
  SSAOPlugin,
  ThreeViewer,
  TonemapPlugin,
  type IObject3D,
  type ITexture,
} from "threepipe";
import { AdvancedGroundPlugin, BloomPlugin, SSReflectionPlugin, TemporalAAPlugin } from "@threepipe/webgi-plugins";
import { DiamondPlugin } from "../gems/DiamondPlugin";
import type { DiamondMaterial, DiamondSettings } from "../gems/DiamondMaterial";
import { CAMERA, GEMS, GROUND, JEWEL_RADIUS, METALS, PLUGINS, SCENE, metalColor, type GemPreset } from "./scene";
import type { DrawnRole } from "./layers";

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  /** A phone: fewer pixels, fewer bounces, smaller maps. */
  phone?: boolean;
  /** Pixels per point (1 to 2). */
  renderScale?: number;
  /** The background seen through the canvas (transparent page background). */
  transparent?: boolean;
  /** Effects of the screen (reflections, occlusion, glow, smoothing): off for the simplest devices. */
  effects?: boolean;
};

/** A layer as the lab names it (/labtp): a metal of their scene, a stone of their presets. */
export type LayerRole = { role: "metal"; metal: keyof typeof METALS | "platinum" } | { role: "gem"; preset: GemPreset; settings?: Partial<DiamondSettings> } | { role: "other" };

export type JewelInfo = {
  root: Object3D;
  /** Meshes by layer (the material's name of the file). */
  layers: Map<string, Mesh[]>;
  /** The jewel's frame in its own units (before it is set to the radius of the scene). */
  center: Vector3;
  radius: number;
  /** The factor from the file's units to the scene's (radius JEWEL_RADIUS). */
  scale: number;
};

export class BereteEngine {
  readonly viewer: ThreeViewer;
  readonly diamonds: DiamondPlugin;
  readonly ground: AdvancedGroundPlugin | null;
  readonly progressive: ProgressivePlugin;
  jewel: JewelInfo | null = null;
  private owned: Material[] = [];
  /** The material of each metal or enamel layer (changed in place when the client chooses another metal). */
  private layerMats = new Map<string, PhysicalMaterial>();

  private constructor(viewer: ThreeViewer, diamonds: DiamondPlugin, ground: AdvancedGroundPlugin | null) {
    this.viewer = viewer;
    this.diamonds = diamonds;
    this.ground = ground;
    this.progressive = viewer.getPlugin(ProgressivePlugin)!;
  }

  static async create(o: EngineOptions): Promise<BereteEngine> {
    const effects = o.effects !== false;
    const viewer = new ThreeViewer({
      canvas: o.canvas,
      msaa: false,
      // On a transparent canvas the images are kept in half floats, their alpha with them (19/12/2026): the images built one
      // over the other then smooth the jewel's edge against the page too. In RGBM the alpha holds the colour's multiplier,
      // so the edge was cut by the depth of the last image alone, all or nothing: steps on every outline, however fine the
      // drawing. The highest light kept the same (16, that of RGBM): nothing else of the look changes.
      rgbm: !o.transparent,
      ...(o.transparent ? { maxHDRIntensity: 16 } : {}),
      renderScale: o.renderScale ?? (o.phone ? Math.min(2, window.devicePixelRatio) : "auto"),
      tonemap: true,
      backgroundColor: o.transparent ? null : "#ffffff",
      plugins: [ProgressivePlugin, SSAAPlugin, GBufferPlugin],
      camera: { type: "perspective", controlsMode: "orbit" },
    });
    if (effects) {
      viewer.addPluginSync(SSAOPlugin);
      viewer.addPluginSync(SSReflectionPlugin);
      viewer.addPluginSync(TemporalAAPlugin);
      viewer.addPluginSync(BloomPlugin);
      viewer.addPluginSync(FrameFadePlugin);
    }
    viewer.addPluginSync(CanvasSnapshotPlugin);
    const ground = viewer.addPluginSync(AdvancedGroundPlugin);
    const diamonds = viewer.addPluginSync(DiamondPlugin);
    const engine = new BereteEngine(viewer, diamonds, ground);
    engine.keepGroundOutOfSize();
    await engine.applyScene();
    // The viewer reads a background of null as « white »: transparent is asked again here (the page draws behind).
    if (o.transparent) engine.setBackground(null);
    if (o.phone) diamonds.setBounces(4);
    return engine;
  }

  /**
   * The scene's size is the jewel's (17/12/2026): the ground (8 units wide) is left out of it. The screen's reflections
   * reach as far as the scene is large (their « auto radius »): counted with the ground, they reached three times too far
   * and passed over the stones beside a surface, so a flat plate of rose gold mirrored only the gold round it, deep and
   * orange (octagon of Okafor, three-quarter view: ΔE 9.6 against iJewel's picture; the jewel alone: 1.2). The ground's
   * plugin counts it again each time it sets it under the jewel: it is left out again after.
   */
  private keepGroundOutOfSize(): void {
    const g = this.ground as unknown as { _refreshTransform?: () => boolean; _mesh?: Object3D; __bereteSize?: boolean } | null;
    if (!g?._refreshTransform || g.__bereteSize) return;
    const own = g._refreshTransform.bind(g);
    g._refreshTransform = () => {
      const out = own();
      if (g._mesh) g._mesh.userData.bboxVisible = false;
      return out;
    };
    if (g._mesh) g._mesh.userData.bboxVisible = false;
    g.__bereteSize = true;
  }

  /** Every value of their default scene. */
  async applyScene(): Promise<void> {
    const v = this.viewer;
    for (const entry of PLUGINS) {
      const plugin = v.getPlugin(entry.type as string);
      if (plugin) await v.importPluginConfig(JSON.parse(JSON.stringify(entry)), plugin);
    }
    v.scene.envMapIntensity = SCENE.envMapIntensity;
    v.scene.fixedEnvMapDirection = SCENE.fixedEnvMapDirection;
    const cam = v.scene.mainCamera;
    cam.fov = CAMERA.fov;
    cam.near = 0.05;
    cam.far = 200;
    cam.setDirty?.();
    const controls = cam.controls as unknown as Record<string, unknown> | undefined;
    if (controls) Object.assign(controls, CAMERA.controls);
    const g = this.ground;
    if (g) {
      g.size = GROUND.size;
      g.yOffset = GROUND.yOffset;
      g.bakedShadows = GROUND.bakedShadows;
      g.groundReflection = GROUND.groundReflection;
      g.physicalReflections = GROUND.physicalReflections;
      g.renderToDepth = GROUND.renderToDepth;
      g.tonemapGround = GROUND.tonemapGround;
      g.limitCameraAboveGround = false;
      const m = g.material as unknown as MeshStandardMaterial | undefined;
      if (m) {
        m.color?.setHex(GROUND.material.color);
        m.roughness = GROUND.material.roughness;
        m.metalness = GROUND.material.metalness;
        m.opacity = GROUND.material.opacity;
        m.transparent = GROUND.material.transparent;
        // No occlusion of the screen nor contact shadows on the ground (as theirs), and no reflections of the screen on it:
        // here they spread a grey veil round the jewel that their pictures do not have (measured on the 6 reference jewels,
        // 16/12/2026: the ground 5 times nearer theirs without them). The plugin writes the flag back at each refresh.
        Object.assign(m.userData, { ssaoDisabled: true, sscsDisabled: true, ssreflNonPhysical: true, ssreflDisabled: true });
        m.needsUpdate = true;
        const ground = g as unknown as { _refreshMaterial?: () => unknown; __bereteRefresh?: boolean };
        if (ground._refreshMaterial && !ground.__bereteRefresh) {
          const refresh = ground._refreshMaterial.bind(g);
          ground._refreshMaterial = () => {
            const out = refresh();
            const mat = g.material as unknown as { userData?: Record<string, unknown> } | undefined;
            if (mat?.userData) mat.userData.ssreflDisabled = true;
            return out;
          };
          ground.__bereteRefresh = true;
        }
      }
      const baker = (g as unknown as { _shadowBaker?: Record<string, unknown> & { _light?: { intensity: number; shadowParams: unknown; randomParams: unknown } } })._shadowBaker;
      if (baker) {
        Object.assign(baker, GROUND.baker);
        const light = baker._light;
        if (light) {
          light.intensity = GROUND.light.intensity;
          light.shadowParams = { ...GROUND.light.shadowParams };
          light.randomParams = { ...GROUND.light.randomParams, direction: new Vector3(GROUND.light.randomParams.direction.x, GROUND.light.randomParams.direction.y, GROUND.light.randomParams.direction.z) };
        }
      }
    }
    v.setDirty();
  }

  /** The lighting of the metal (an equirectangular .hdr or .exr) and those of the stones (index 0 for diamonds, 1 for coloured stones). */
  async setLightings(metal: string, gems: string[]): Promise<void> {
    const v = this.viewer;
    const env = (await v.assetManager.importer.importSingle<ITexture>(metal)) ?? null;
    if (env) v.scene.environment = env;
    for (let i = 0; i < gems.length; i++) {
      const tex = (await v.assetManager.importer.importSingle<ITexture>(gems[i]!)) ?? null;
      this.diamonds.setEnvMap(tex as unknown as Texture, i);
    }
    v.setDirty();
  }

  setBackground(color: string | null): void {
    const v = this.viewer;
    v.scene.backgroundColor = color ? new Color(color) : null;
    v.scene.background = null;
    v.setDirty();
  }

  /** Loads a jewel (.glb), sets it to the scene's radius, centred on the frame given (else its own box). */
  async load(url: string, frame?: { center: [number, number, number]; radius: number }): Promise<JewelInfo> {
    const v = this.viewer;
    if (this.jewel) this.unload();
    const result = await v.load<IObject3D>(url, { autoScale: false, autoCenter: false, clearSceneObjects: false });
    const root = (result as unknown as { modelObject?: Object3D })?.modelObject ?? (result as unknown as Object3D);
    if (!root) throw new Error("no jewel");
    root.updateMatrixWorld(true);
    let center: Vector3;
    let radius: number;
    if (frame) {
      center = new Vector3(...frame.center);
      radius = frame.radius;
    } else {
      const box = new Box3().setFromObject(root);
      const sphere = box.getBoundingSphere(new Sphere());
      center = sphere.center;
      radius = sphere.radius;
    }
    // The root may carry its own place (a Rhino file set upright: a turn and a small offset): scaled about the scene's
    // centre, its offset grows with it, so the frame's centre lands at the centre whatever the root holds.
    const scale = JEWEL_RADIUS / Math.max(radius, 1e-9);
    root.scale.multiplyScalar(scale);
    root.position.multiplyScalar(scale).sub(center.clone().multiplyScalar(scale));
    root.updateMatrixWorld(true);
    const layers = new Map<string, Mesh[]>();
    root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const name = (m?.name ?? "").replace(/_\d+$/, "");
      if (!layers.has(name)) layers.set(name, []);
      layers.get(name)!.push(mesh);
    });
    this.jewel = { root, layers, center, radius, scale };
    v.scene.setDirty?.({ sceneUpdate: true, geometryChanged: true });
    v.setDirty();
    return this.jewel;
  }

  /**
   * A jewel loaded by the site (its own loader: the decoders it serves, never another server's), set to the scene's
   * radius: the centre of its frame (`center`, `radius`, in its own units) at the centre of the scene. The jewel is
   * wrapped, so that its own pose (a pendant stood up) stays in its root; `layers`: its meshes by layer.
   */
  adopt(root: Object3D, center: Vector3, radius: number, layers: Map<string, Mesh[]>): JewelInfo {
    const v = this.viewer;
    if (this.jewel) this.unload();
    const wrapper = new Group();
    wrapper.name = "berete-jewel";
    wrapper.add(root);
    const scale = JEWEL_RADIUS / Math.max(radius, 1e-9);
    wrapper.scale.setScalar(scale);
    wrapper.position.copy(center).multiplyScalar(-scale);
    wrapper.updateMatrixWorld(true);
    v.scene.addObject(wrapper, { autoScale: false, autoCenter: false, addToRoot: false });
    this.jewel = { root: wrapper, layers, center: center.clone(), radius, scale };
    v.scene.setDirty?.({ sceneUpdate: true, geometryChanged: true });
    v.setDirty();
    return this.jewel;
  }

  /** Draws each layer as told (./layers.ts), in place: a metal chosen again changes its colour, a stone its settings. */
  setRoles(roles: Record<string, DrawnRole>): void {
    const j = this.jewel;
    if (!j) return;
    for (const [layer, meshes] of j.layers) {
      const r = roles[layer];
      if (!r) continue;
      for (const mesh of meshes) mesh.visible = r.role !== "hide";
      if (r.role === "hide") continue;
      if (r.role === "metal" || r.role === "enamel") {
        let mat = this.layerMats.get(layer);
        if (!mat) {
          // The engine's own material (as their loaded metals): the screen's reflections and occlusion see it, so the gold
          // mirrors the gold beside it (deeper tones in the relief), as in their pictures.
          mat = new PhysicalMaterial({ side: 2, name: layer });
          this.layerMats.set(layer, mat);
          this.owned.push(mat);
        }
        mat.color.copy(r.color);
        mat.metalness = r.role === "metal" ? 1 : 0;
        mat.roughness = r.role === "metal" ? r.roughness : 0.3;
        mat.setDirty?.();
        for (const mesh of meshes) {
          const old = mesh.material as unknown as DiamondMaterial;
          if (old?.isDiamondMaterial) this.diamonds.release(old);
          mesh.material = mat;
        }
      } else {
        for (const mesh of meshes) {
          const old = mesh.material as unknown as DiamondMaterial;
          if (old?.isDiamondMaterial) old.apply(r.settings, this.diamonds.maxBounces);
          else this.diamonds.makeDiamond(mesh, { normalMapRes: r.mapSize, cacheKey: "berete-" + layer }, r.settings);
        }
      }
    }
    this.viewer.scene.setDirty?.({ sceneUpdate: true });
    this.viewer.setDirty();
  }

  /** Hides the pieces set apart from the jewel (more than `far` radii from its centre). */
  hideApart(far = 1.3): number {
    const j = this.jewel;
    if (!j) return 0;
    let hidden = 0;
    j.root.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh || (mesh as InstancedMesh).isInstancedMesh) return;
      mesh.geometry.computeBoundingSphere();
      const c = mesh.geometry.boundingSphere!.center.clone().applyMatrix4(mesh.matrixWorld);
      if (c.length() > JEWEL_RADIUS * far) {
        mesh.visible = false;
        hidden++;
      }
    });
    this.viewer.setDirty();
    return hidden;
  }

  /** The lab's layers (their metals, their stone presets) drawn as told. */
  applyLayers(roles: Record<string, LayerRole>, normalMapRes?: Record<string, number>): void {
    const drawn: Record<string, DrawnRole> = {};
    for (const [layer, role] of Object.entries(roles)) {
      if (role.role === "metal") drawn[layer] = { role: "metal", metal: role.metal === "platinum" ? "platinum" : role.metal, color: role.metal === "platinum" ? new Color(METALS["white-gold"]) : metalColor(role.metal), roughness: 0 };
      else if (role.role === "gem") drawn[layer] = { role: "gem", settings: { ...(GEMS[role.preset] as unknown as DiamondSettings), ...(role.settings ?? {}) }, mapSize: normalMapRes?.[layer] };
    }
    this.setRoles(drawn);
  }

  /** Puts the camera at a place (in the scene's units, the jewel of radius 2 at the centre). */
  setCamera(position: [number, number, number], target: [number, number, number] = [0, 0, 0]): void {
    const cam = this.viewer.scene.mainCamera;
    cam.position.set(...position);
    cam.target.set(...target);
    cam.setDirty?.();
    this.viewer.setDirty();
  }

  /** Images averaged so far since the last change (the picture is finished at 32). */
  get frameCount(): number {
    return this.viewer.renderManager.frameCount;
  }

  get maxFrames(): number {
    return this.progressive.maxFrameCount;
  }

  async snapshot(type = "image/png"): Promise<string | null> {
    return (await this.viewer.getScreenshotDataUrl({ mimeType: type, quality: 0.95 })) ?? null;
  }

  unload(): void {
    const j = this.jewel;
    if (!j) return;
    for (const m of [...this.diamonds.materials]) this.diamonds.release(m);
    j.root.parent?.remove(j.root);
    j.root.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) (mesh.geometry as BufferGeometry).dispose();
    });
    for (const m of this.owned) m.dispose();
    this.owned = [];
    this.layerMats.clear();
    this.jewel = null;
  }

  dispose(): void {
    this.unload();
    this.viewer.dispose();
  }
}
