import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import type { Landmark } from "./gesture";

export type Tracker = { detect(video: HTMLVideoElement, tMs: number): Landmark[] | null };

export async function createTracker(): Promise<Tracker> {
  const base = import.meta.env.BASE_URL;
  const fileset = await FilesetResolver.forVisionTasks(`${base}wasm`);
  const make = (delegate: "GPU" | "CPU") =>
    HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: `${base}models/hand_landmarker.task`, delegate },
      runningMode: "VIDEO",
      numHands: 1,
    });
  const landmarker = await make("GPU").catch(() => make("CPU"));

  // detectForVideo throws if timestamps do not strictly increase.
  let lastT = -Infinity;
  let last: Landmark[] | null = null;
  return {
    detect(video, tMs) {
      if (tMs <= lastT) return last;
      lastT = tMs;
      last = landmarker.detectForVideo(video, tMs).landmarks[0] ?? null;
      return last;
    },
  };
}
