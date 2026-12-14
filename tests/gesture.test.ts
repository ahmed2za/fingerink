import { describe, expect, it } from "vitest";
import { GestureFilter, gestureOf } from "../src/gesture";
import { hand } from "./hand";

describe("gestureOf", () => {
  it("only index up is draw", () => {
    expect(gestureOf(hand({ index: true }))).toBe("draw");
  });

  it("index and middle up is select", () => {
    expect(gestureOf(hand({ index: true, middle: true }))).toBe("select");
  });

  it("fist is idle", () => {
    expect(gestureOf(hand({}))).toBe("idle");
  });

  it("open palm is idle", () => {
    expect(gestureOf(hand({ index: true, middle: true, ring: true, pinky: true }))).toBe("idle");
  });

  it("middle alone is idle", () => {
    expect(gestureOf(hand({ middle: true }))).toBe("idle");
  });

  it("short landmark list is idle", () => {
    expect(gestureOf([])).toBe("idle");
  });
});

describe("tilted hands", () => {
  it("index pointing sideways still draws", () => {
    expect(gestureOf(hand({ index: true }, Math.PI / 2))).toBe("draw");
  });

  it("two fingers pointing down still select", () => {
    expect(gestureOf(hand({ index: true, middle: true }, Math.PI))).toBe("select");
  });
});

describe("GestureFilter", () => {
  it("starts idle and switches after three equal frames", () => {
    const f = new GestureFilter();
    expect(f.update("draw")).toBe("idle");
    expect(f.update("draw")).toBe("idle");
    expect(f.update("draw")).toBe("draw");
  });

  it("one odd frame does not break a stroke", () => {
    const f = new GestureFilter();
    for (let i = 0; i < 3; i++) f.update("draw");
    expect(f.update("idle")).toBe("draw");
    expect(f.update("draw")).toBe("draw");
    expect(f.update("idle")).toBe("draw");
    expect(f.update("idle")).toBe("draw");
    expect(f.update("idle")).toBe("idle");
  });
});
