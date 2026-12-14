import type { Landmark } from "../src/gesture";

type Pose = {
  index?: boolean;
  middle?: boolean;
  ring?: boolean;
  pinky?: boolean;
  thumb?: "pinch" | "near" | "open";
};

const FINGERS = [
  ["index", 8, 6],
  ["middle", 12, 10],
  ["ring", 16, 14],
  ["pinky", 20, 18],
] as const;

// Upright hand: wrist at the bottom, palm size (wrist to index knuckle) 0.3.
// Thumb tip sits 0.03 ("pinch", ratio 0.1), 0.096 ("near", ratio 0.32) or far ("open")
// from the index tip. `angle` rotates the hand around the wrist (radians).
export function hand(pose: Pose, angle = 0): Landmark[] {
  const wrist = { x: 0.5, y: 0.9 };
  const points = Array.from({ length: 21 }, () => ({ dx: 0, dy: -0.2 }));
  points[0] = { dx: 0, dy: 0 };
  points[5] = { dx: 0, dy: -0.3 };
  for (const [name, tip, pip] of FINGERS) {
    points[pip] = { dx: 0, dy: -0.4 };
    points[tip] = { dx: 0, dy: pose[name] ? -0.6 : -0.25 };
  }
  const indexTip = points[8]!;
  const gap = { pinch: 0.03, near: 0.096, open: 0.3 }[pose.thumb ?? "open"];
  points[4] = { dx: indexTip.dx + gap, dy: indexTip.dy };

  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return points.map(({ dx, dy }) => ({ x: wrist.x + dx * c - dy * s, y: wrist.y + dx * s + dy * c, z: 0 }));
}
