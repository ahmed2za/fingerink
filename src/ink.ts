import type { Segment } from "./pen";
import type { Point } from "./smoothing";

export const ERASER = "eraser";

function begin(ctx: CanvasRenderingContext2D, color: string): void {
  ctx.save();
  if (color === ERASER) ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = color === ERASER ? 40 : 6;
  ctx.strokeStyle = color === ERASER ? "#000" : color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
}

function finish(ctx: CanvasRenderingContext2D): void {
  ctx.stroke();
  ctx.restore();
}

const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

// Draws each segment as a curve from the previous midpoint to the next one, with the
// tracked point as the control point, so corners between frames come out round.
export class Brush {
  private lastMid: Point | null = null;
  private lastTo: Point | null = null;

  stroke(ctx: CanvasRenderingContext2D, s: Segment, color: string): void {
    const start = this.lastMid ?? s.from;
    const m = mid(s.from, s.to);
    begin(ctx, color);
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(s.from.x, s.from.y, m.x, m.y);
    finish(ctx);
    this.lastMid = m;
    this.lastTo = s.to;
  }

  end(ctx: CanvasRenderingContext2D, color: string): void {
    if (this.lastMid && this.lastTo) {
      begin(ctx, color);
      ctx.moveTo(this.lastMid.x, this.lastMid.y);
      ctx.lineTo(this.lastTo.x, this.lastTo.y);
      finish(ctx);
    }
    this.lastMid = null;
    this.lastTo = null;
  }
}

export function clearInk(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

// The saved picture is the drawing alone on white: the camera image never leaves the page.
export function exportPng(ink: HTMLCanvasElement): Promise<Blob> {
  const out = document.createElement("canvas");
  out.width = ink.width;
  out.height = ink.height;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(ink, 0, 0);
  return new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("export failed"))), "image/png"),
  );
}
