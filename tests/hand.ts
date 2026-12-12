import type { Landmark } from "../src/gesture";

type Up = { index?: boolean; middle?: boolean; ring?: boolean; pinky?: boolean };

// Image y grows downward, so a raised fingertip has a smaller y than its middle joint.
const FINGERS = [
  ["index", 8, 6],
  ["middle", 12, 10],
  ["ring", 16, 14],
  ["pinky", 20, 18],
] as const;

export function hand(up: Up): Landmark[] {
  const points: Landmark[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.6, z: 0 }));
  for (const [name, tip, pip] of FINGERS) {
    points[pip] = { x: 0.5, y: 0.5, z: 0 };
    points[tip] = { x: 0.5, y: up[name] ? 0.3 : 0.6, z: 0 };
  }
  return points;
}
