export type Landmark = { x: number; y: number; z: number };
export type Gesture = "draw" | "select" | "idle";

// MediaPipe hand landmark indices.
const WRIST = 0;
const THUMB_TIP = 4;
const INDEX_KNUCKLE = 5;
const INDEX = [8, 6] as const;
const MIDDLE = [12, 10] as const;
const RING = [16, 14] as const;
const PINKY = [20, 18] as const;

// Thumb-to-index gap as a share of palm size. Two thresholds, so a gap that hovers
// around one value cannot switch the pen on and off every frame.
const PINCH_ON = 0.25;
const PINCH_OFF = 0.4;

function dist(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// A straight finger reaches further from the wrist than its middle joint, at any hand angle.
function isUp(hand: readonly Landmark[], [tip, pip]: readonly [number, number]): boolean {
  return dist(hand[tip]!, hand[WRIST]!) > dist(hand[pip]!, hand[WRIST]!);
}

// Gap between thumb and index tips, divided by palm size so distance to the camera does not matter.
export function pinchRatio(hand: readonly Landmark[]): number {
  const palm = dist(hand[WRIST]!, hand[INDEX_KNUCKLE]!);
  return palm > 0 ? dist(hand[THUMB_TIP]!, hand[INDEX[0]]!) / palm : Infinity;
}

// Pinching thumb and index draws; index and middle raised selects; anything else only moves.
export class HandReader {
  private pinching = false;

  read(hand: readonly Landmark[]): Gesture {
    if (hand.length < 21) {
      this.pinching = false;
      return "idle";
    }
    const ratio = pinchRatio(hand);
    this.pinching = this.pinching ? ratio < PINCH_OFF : ratio < PINCH_ON;
    if (this.pinching) return "draw";
    const select = isUp(hand, INDEX) && isUp(hand, MIDDLE) && !isUp(hand, RING) && !isUp(hand, PINKY);
    return select ? "select" : "idle";
  }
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
