import type { Segment } from "./pen";

export const ERASER = "eraser";

export function drawSegment(ctx: CanvasRenderingContext2D, s: Segment, color: string): void {
  ctx.save();
  if (color === ERASER) ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = color === ERASER ? 40 : 6;
  ctx.strokeStyle = color === ERASER ? "#000" : color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(s.from.x, s.from.y);
  ctx.lineTo(s.to.x, s.to.y);
  ctx.stroke();
  ctx.restore();
}

export function clearInk(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
