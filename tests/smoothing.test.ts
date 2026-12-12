import { describe, expect, it } from "vitest";
import { OneEuroFilter } from "../src/smoothing";

const FRAME = 1 / 30;

describe("OneEuroFilter", () => {
  it("first value passes through", () => {
    expect(new OneEuroFilter().filter(42, 0)).toBe(42);
  });

  it("constant input stays constant", () => {
    const f = new OneEuroFilter();
    for (let i = 0; i < 30; i++) expect(f.filter(100, i * FRAME)).toBeCloseTo(100, 10);
  });

  it("jitter is damped", () => {
    const f = new OneEuroFilter();
    const out: number[] = [];
    for (let i = 0; i < 60; i++) out.push(f.filter(100 + (i % 2 ? 2 : -2), i * FRAME));
    for (const v of out.slice(30)) expect(Math.abs(v - 100)).toBeLessThanOrEqual(1);
  });

  it("reset forgets history", () => {
    const f = new OneEuroFilter();
    for (let i = 0; i < 10; i++) f.filter(100, i * FRAME);
    f.reset();
    expect(f.filter(500, 1)).toBe(500);
  });

  it("repeated timestamp returns the last output", () => {
    const f = new OneEuroFilter();
    f.filter(10, 0);
    const a = f.filter(20, FRAME);
    expect(f.filter(90, FRAME)).toBe(a);
  });
});
