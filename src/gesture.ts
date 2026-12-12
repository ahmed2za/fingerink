export type Landmark = { x: number; y: number; z: number };
export type Gesture = "draw" | "select" | "idle";

// MediaPipe hand landmark indices: [tip, middle joint] for each finger.
const INDEX = [8, 6] as const;
const MIDDLE = [12, 10] as const;
const RING = [16, 14] as const;
const PINKY = [20, 18] as const;

function isUp(hand: readonly Landmark[], [tip, pip]: readonly [number, number]): boolean {
  const t = hand[tip];
  const p = hand[pip];
  return t !== undefined && p !== undefined && t.y < p.y;
}

export function gestureOf(hand: readonly Landmark[]): Gesture {
  if (hand.length < 21) return "idle";
  if (!isUp(hand, INDEX) || isUp(hand, RING) || isUp(hand, PINKY)) return "idle";
  return isUp(hand, MIDDLE) ? "select" : "draw";
}
