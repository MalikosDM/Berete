/*
 * The jewel always turns smoothly (16/12/2026): the time between two images is measured while the engine draws without
 * a pause (the jewel turning, or its still being refined), once the jewel is ready, and when it is too long, the drawing
 * gets lighter, one step at a time, never heavier again for that jewel: four bounces of the light inside the stones
 * first, then fewer pixels (the refined image stays smooth: each still is gathered over many slightly moved images). A
 * light jewel on a computer stays at the first steps; a pavé of hundreds of traced stones (the VfB ring 0542, stones
 * rebuilt from a welded file) or a phone go down until the images come in time.
 */
import type { BereteEngine } from "./engine";

/** Longest wait between two images that still counts as one stretch of drawing (ms). */
const STRETCH = 1000;
/** Images measured before deciding. */
const SAMPLES = 8;
/** After the jewel is ready, and after each change, the images are let be for a while (shaders, maps, sizes made). */
const SETTLE = 1500;
/** Slower than this (ms between images, the middle of the samples): one step lighter; much slower: two. */
const SLOW = 22;
const VERY_SLOW = 70;

type Step = { scale: number; bounces: number };

export class QualityGovernor {
  private steps: Step[];
  private level = 0;
  private last = 0;
  private times: number[] = [];
  /** No measure before this time: nothing until the jewel is ready (`start`). */
  private quietUntil = Infinity;

  /** `scale`: the engine's pixels per point at first; `bounces`: the bounces allowed at first; `floor`: fewest pixels per point. */
  constructor(
    private readonly engine: BereteEngine,
    scale: number,
    bounces: number,
    floor = 0.75,
  ) {
    const at = (k: number) => Math.max(floor, Math.min(scale, Math.round(scale * k * 100) / 100));
    // Never fewer than four bounces: with two or three, the light of many brilliants leaves through their pavilion,
    // towards the dark below, and the stones turn black (measured on the VfB ring, on the Mac's graphics card and in
    // software, 16/12/2026); from four on they stay clear.
    const few = Math.min(bounces, 4);
    this.steps = [
      { scale, bounces },
      { scale, bounces: few },
      { scale: at(0.75), bounces: few },
      { scale: at(0.5), bounces: few },
      { scale: at(0.4), bounces: few },
    ];
  }

  /** The step reached (0: full drawing), for the tests. */
  get step(): number {
    return this.level;
  }

  /** The jewel is ready and drawn: the measures begin a little later. */
  start(now = performance.now()): void {
    this.quietUntil = now + SETTLE;
  }

  /**
   * At each image drawn: while the jewel turns and while its still is refined (the images of a refined still are as
   * heavy, and a finger that starts turning waits for the one being drawn).
   */
  frame(now = performance.now()): void {
    const gap = now - this.last;
    this.last = now;
    if (now < this.quietUntil) {
      this.times = [];
      return;
    }
    if (gap > STRETCH || gap <= 0) return;
    this.times.push(gap);
    // Much too slow three times running: no need to wait for more (the heaviest jewel settles in a few seconds).
    const crawling = this.times.length >= 3 && this.times.slice(-3).every((t) => t > VERY_SLOW);
    if (this.times.length < SAMPLES && !crawling) return;
    const sorted = [...this.times].sort((a, b) => a - b);
    const middle = sorted[Math.floor(sorted.length / 2)]!;
    this.times = [];
    if (middle <= SLOW || this.level >= this.steps.length - 1) return;
    this.level = Math.min(this.steps.length - 1, this.level + (middle > VERY_SLOW ? 2 : 1));
    this.apply();
  }

  private apply(): void {
    const step = this.steps[this.level]!;
    const rm = this.engine.viewer.renderManager as unknown as { renderScale: number };
    if (rm.renderScale !== step.scale) rm.renderScale = step.scale;
    this.engine.diamonds.setBounces(step.bounces);
    this.engine.viewer.setDirty();
    // The next stretch is measured afresh, a little later (the first images after a change of size are slower).
    this.last = 0;
    this.quietUntil = performance.now() + SETTLE / 2;
  }
}
