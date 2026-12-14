import type { Landmark } from "../src/gesture";

type Up = { index?: boolean; middle?: boolean; ring?: boolean; pinky?: boolean };

const FINGERS = [
  ["index", 8, 6],
  ["middle", 12, 10],
  ["ring", 16, 14],
  ["pinky", 20, 18],
] as const;

// Upright hand: wrist at the bottom, middle joints above it, raised tips further away.
// `angle` rotates the whole hand around the wrist (radians) to test tilted hands.
export function hand(up: Up, angle = 0): Landmark[] {
  const wrist = { x: 0.5, y: 0.9 };
  const points = Array.from({ length: 21 }, () => ({ dx: 0, dy: -0.2 }));
  points[0] = { dx: 0, dy: 0 };
  for (const [name, tip, pip] of FINGERS) {
    points[pip] = { dx: 0, dy: -0.4 };
    points[tip] = { dx: 0, dy: up[name] ? -0.6 : -0.25 };
  }
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return points.map(({ dx, dy }) => ({ x: wrist.x + dx * c - dy * s, y: wrist.y + dx * s + dy * c, z: 0 }));
}
