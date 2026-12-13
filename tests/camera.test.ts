import { describe, expect, it } from "vitest";
import { cameraErrorMessage } from "../src/camera";

const dom = (name: string) => new DOMException("", name);

describe("cameraErrorMessage", () => {
  it("denied permission", () => {
    expect(cameraErrorMessage(dom("NotAllowedError"))).toContain("allow camera access");
  });

  it("no camera", () => {
    expect(cameraErrorMessage(dom("NotFoundError"))).toContain("No camera");
  });

  it("camera busy", () => {
    expect(cameraErrorMessage(dom("NotReadableError"))).toContain("another app");
  });

  it("no media devices", () => {
    expect(cameraErrorMessage(new TypeError("x"))).toContain("HTTPS");
  });

  it("unknown error", () => {
    const text = cameraErrorMessage(new Error("secret detail"));
    expect(text).not.toContain("secret detail");
    expect(text.length).toBeGreaterThan(10);
  });
});
