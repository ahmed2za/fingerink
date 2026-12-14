import { describe, expect, it } from "vitest";
import { GestureFilter, HandReader } from "../src/gesture";
import { hand } from "./hand";

const read = (...poses: Parameters<typeof hand>[]) => {
  const r = new HandReader();
  return poses.map((p) => r.read(hand(...p)));
};

describe("HandReader", () => {
  it("pinching thumb and index draws", () => {
    expect(read([{ index: true, thumb: "pinch" }])).toEqual(["draw"]);
  });

  it("pinching draws even with the index bent", () => {
    expect(read([{ thumb: "pinch" }])).toEqual(["draw"]);
  });

  it("open index only is idle, so the hand can move without ink", () => {
    expect(read([{ index: true }])).toEqual(["idle"]);
  });

  it("index and middle up select", () => {
    expect(read([{ index: true, middle: true }])).toEqual(["select"]);
  });

  it("open palm is idle", () => {
    expect(read([{ index: true, middle: true, ring: true, pinky: true }])).toEqual(["idle"]);
  });

  it("half closed keeps drawing once started", () => {
    expect(read([{ index: true, thumb: "pinch" }], [{ index: true, thumb: "near" }])).toEqual(["draw", "draw"]);
  });

  it("half closed does not start drawing", () => {
    expect(read([{ index: true, thumb: "near" }])).toEqual(["idle"]);
  });

  it("opening the fingers stops drawing", () => {
    expect(read([{ index: true, thumb: "pinch" }], [{ index: true }])).toEqual(["draw", "idle"]);
  });

  it("pinch works with the hand turned sideways", () => {
    expect(read([{ index: true, thumb: "pinch" }, Math.PI / 2])).toEqual(["draw"]);
  });

  it("select works with the hand pointing down", () => {
    expect(read([{ index: true, middle: true }, Math.PI])).toEqual(["select"]);
  });

  it("short landmark list is idle", () => {
    expect(new HandReader().read([])).toBe("idle");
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
