import { describe, expect, it } from "vitest";
import { Brush } from "../src/ink";

type Call = [string, ...number[]];

function fakeCtx() {
  const calls: Call[] = [];
  const rec = (name: string) => (...args: number[]) => calls.push([name, ...args]);
  const ctx = {
    save() {}, restore() {}, beginPath() {}, stroke() {},
    moveTo: rec("moveTo"), lineTo: rec("lineTo"), quadraticCurveTo: rec("quadraticCurveTo"),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const p = (x: number, y: number) => ({ x, y });

describe("Brush", () => {
  it("a new stroke starts at its first point", () => {
    const { ctx, calls } = fakeCtx();
    new Brush().stroke(ctx, { from: p(0, 0), to: p(10, 0) }, "#000");
    expect(calls[0]).toEqual(["moveTo", 0, 0]);
    expect(calls[1]).toEqual(["quadraticCurveTo", 0, 0, 5, 0]);
  });

  it("a continued stroke curves through the shared point", () => {
    const { ctx, calls } = fakeCtx();
    const b = new Brush();
    b.stroke(ctx, { from: p(0, 0), to: p(10, 0) }, "#000");
    b.stroke(ctx, { from: p(10, 0), to: p(10, 10) }, "#000");
    expect(calls[2]).toEqual(["moveTo", 5, 0]);
    expect(calls[3]).toEqual(["quadraticCurveTo", 10, 0, 10, 5]);
  });

  it("end draws the last half segment and forgets the stroke", () => {
    const { ctx, calls } = fakeCtx();
    const b = new Brush();
    b.stroke(ctx, { from: p(0, 0), to: p(10, 0) }, "#000");
    b.end(ctx, "#000");
    expect(calls.slice(2)).toEqual([["moveTo", 5, 0], ["lineTo", 10, 0]]);
    b.stroke(ctx, { from: p(50, 50), to: p(60, 50) }, "#000");
    expect(calls[4]).toEqual(["moveTo", 50, 50]);
  });

  it("end without a stroke draws nothing", () => {
    const { ctx, calls } = fakeCtx();
    new Brush().end(ctx, "#000");
    expect(calls).toEqual([]);
  });
});
