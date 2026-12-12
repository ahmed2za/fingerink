import type { Gesture } from "./gesture";
import { PointSmoother, type Point } from "./smoothing";

export type Segment = { from: Point; to: Point };

// Longer than this between frames (tab hidden, tracking stalled) lifts the pen.
const MAX_GAP_MS = 200;

export class Pen {
  private readonly smoother = new PointSmoother();
  private last: { p: Point; tMs: number } | null = null;

  update(gesture: Gesture, tip: Point | null, tMs: number): Segment | null {
    if (gesture !== "draw" || tip === null) {
      this.lift();
      return null;
    }
    if (this.last && tMs - this.last.tMs > MAX_GAP_MS) this.lift();

    const p = this.smoother.filter(tip, tMs / 1000);
    const from = this.last?.p;
    this.last = { p, tMs };
    return from ? { from, to: p } : null;
  }

  private lift(): void {
    this.last = null;
    this.smoother.reset();
  }
}
