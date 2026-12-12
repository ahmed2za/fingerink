import { describe, expect, it } from "vitest";
import { gestureOf } from "../src/gesture";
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
