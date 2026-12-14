import type { Gesture } from "./gesture";

export type Tool = "blue" | "green" | "red" | "yellow" | "eraser" | "clear" | "save" | "board";

// A button is chosen by holding the select gesture over it, so passing over it does nothing.
export class Dwell {
  private target: Tool | null = null;
  private since = 0;
  private fired = false;

  constructor(private readonly holdMs = 300) {}

  update(gesture: Gesture, hovered: Tool | null, tMs: number): Tool | null {
    const over = gesture === "select" ? hovered : null;
    if (over !== this.target) {
      this.target = over;
      this.since = tMs;
      this.fired = false;
    }
    if (over === null || this.fired || tMs - this.since < this.holdMs) return null;
    this.fired = true;
    return over;
  }

  progress(tMs: number): number {
    if (this.target === null || this.fired) return 0;
    return Math.min(1, (tMs - this.since) / this.holdMs);
  }
}
