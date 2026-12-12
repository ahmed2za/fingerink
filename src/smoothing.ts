// One Euro filter (Casiez, Roussel, Vogel, CHI 2012): heavy smoothing when the
// finger is slow, little lag when it moves fast.
export type Point = { x: number; y: number };

function alpha(cutoff: number, dt: number): number {
  return 1 / (1 + 1 / (2 * Math.PI * cutoff * dt));
}

export class OneEuroFilter {
  private last: { t: number; x: number; dx: number } | null = null;

  constructor(
    private readonly minCutoff = 1.0,
    private readonly beta = 0.007,
    private readonly dCutoff = 1.0,
  ) {}

  filter(value: number, tSeconds: number): number {
    const last = this.last;
    if (!last) {
      this.last = { t: tSeconds, x: value, dx: 0 };
      return value;
    }
    const dt = tSeconds - last.t;
    if (dt <= 0) return last.x;

    const rawDx = (value - last.x) / dt;
    const dx = last.dx + alpha(this.dCutoff, dt) * (rawDx - last.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(dx);
    const x = last.x + alpha(cutoff, dt) * (value - last.x);
    this.last = { t: tSeconds, x, dx };
    return x;
  }

  reset(): void {
    this.last = null;
  }
}

export class PointSmoother {
  private readonly fx: OneEuroFilter;
  private readonly fy: OneEuroFilter;

  constructor(minCutoff?: number, beta?: number) {
    this.fx = new OneEuroFilter(minCutoff, beta);
    this.fy = new OneEuroFilter(minCutoff, beta);
  }

  filter(p: Point, tSeconds: number): Point {
    return { x: this.fx.filter(p.x, tSeconds), y: this.fy.filter(p.y, tSeconds) };
  }

  reset(): void {
    this.fx.reset();
    this.fy.reset();
  }
}
