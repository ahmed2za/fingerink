export type Landmark = { x: number; y: number; z: number };
export type Gesture = "draw" | "select" | "idle";

// MediaPipe hand landmark indices: [tip, middle joint] for each finger.
const WRIST = 0;
const INDEX = [8, 6] as const;
const MIDDLE = [12, 10] as const;
const RING = [16, 14] as const;
const PINKY = [20, 18] as const;

function dist(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// A straight finger reaches further from the wrist than its middle joint, at any hand angle.
function isUp(hand: readonly Landmark[], [tip, pip]: readonly [number, number]): boolean {
  const w = hand[WRIST];
  const t = hand[tip];
  const p = hand[pip];
  return w !== undefined && t !== undefined && p !== undefined && dist(t, w) > dist(p, w);
}

export function gestureOf(hand: readonly Landmark[]): Gesture {
  if (hand.length < 21) return "idle";
  if (!isUp(hand, INDEX) || isUp(hand, RING) || isUp(hand, PINKY)) return "idle";
  return isUp(hand, MIDDLE) ? "select" : "draw";
}

// The tracker misreads single frames; a gesture must repeat before it takes over.
export class GestureFilter {
  private current: Gesture = "idle";
  private candidate: Gesture = "idle";
  private count = 0;

  constructor(private readonly frames = 3) {}

  update(raw: Gesture): Gesture {
    if (raw === this.current) {
      this.count = 0;
      return this.current;
    }
    this.count = raw === this.candidate ? this.count + 1 : 1;
    this.candidate = raw;
    if (this.count >= this.frames) {
      this.current = raw;
      this.count = 0;
    }
    return this.current;
  }
}
