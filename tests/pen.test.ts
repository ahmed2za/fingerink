import { describe, expect, it } from "vitest";
import { Pen } from "../src/pen";

const a = { x: 100, y: 100 };
const b = { x: 110, y: 100 };
const c = { x: 400, y: 300 };

describe("Pen", () => {
  it("pen draws between two draw frames", () => {
    const pen = new Pen();
    expect(pen.update("draw", a, 0)).toBeNull();
    const s = pen.update("draw", b, 33);
    expect(s).not.toBeNull();
    expect(s!.from).toEqual(a);
    expect(s!.to.x).toBeGreaterThan(a.x);
    expect(s!.to.x).toBeLessThanOrEqual(b.x);
  });

  it("losing the hand ends the stroke", () => {
    const pen = new Pen();
    pen.update("draw", a, 0);
    expect(pen.update("draw", null, 33)).toBeNull();
    expect(pen.update("draw", c, 66)).toBeNull();
  });

  it("select between draws ends the stroke", () => {
    const pen = new Pen();
    pen.update("draw", a, 0);
    pen.update("select", b, 33);
    expect(pen.update("draw", c, 66)).toBeNull();
  });

  it("long gap ends the stroke", () => {
    const pen = new Pen();
    pen.update("draw", a, 0);
    expect(pen.update("draw", b, 500)).toBeNull();
  });

  it("new stroke starts exactly at the new point", () => {
    const pen = new Pen();
    pen.update("draw", a, 0);
    pen.update("idle", null, 33);
    pen.update("draw", c, 66);
    expect(pen.update("draw", c, 99)!.from).toEqual(c);
  });
});
