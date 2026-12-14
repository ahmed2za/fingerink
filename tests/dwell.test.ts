import { describe, expect, it } from "vitest";
import { Dwell } from "../src/dwell";
import { pngName } from "../src/filename";

describe("Dwell", () => {
  it("fires after hold", () => {
    const d = new Dwell();
    expect(d.update("select", "red", 0)).toBeNull();
    expect(d.update("select", "red", 299)).toBeNull();
    expect(d.update("select", "red", 300)).toBe("red");
  });

  it("fires once", () => {
    const d = new Dwell();
    d.update("select", "red", 0);
    d.update("select", "red", 300);
    expect(d.update("select", "red", 900)).toBeNull();
  });

  it("leaving resets", () => {
    const d = new Dwell();
    d.update("select", "red", 0);
    d.update("select", null, 100);
    d.update("select", "red", 200);
    expect(d.update("select", "red", 450)).toBeNull();
    expect(d.update("select", "red", 500)).toBe("red");
  });

  it("draw does not select", () => {
    const d = new Dwell();
    for (let t = 0; t <= 1000; t += 50) expect(d.update("draw", "red", t)).toBeNull();
  });

  it("progress grows from 0 to 1", () => {
    const d = new Dwell();
    expect(d.progress(0)).toBe(0);
    d.update("select", "clear", 0);
    expect(d.progress(150)).toBeCloseTo(0.5);
    expect(d.progress(600)).toBe(1);
  });
});

describe("pngName", () => {
  it("name format", () => {
    expect(pngName(new Date(2026, 11, 13, 9, 5, 7))).toBe("fingerink-20261213-090507.png");
  });
});
