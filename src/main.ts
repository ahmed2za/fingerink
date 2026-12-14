import "./style.css";
import { cameraErrorMessage, startCamera } from "./camera";
import { gestureOf } from "./gesture";
import { createTracker, type Tracker } from "./hands";
import { Brush } from "./ink";
import { Pen } from "./pen";

const video = document.querySelector<HTMLVideoElement>("#video")!;
const canvas = document.querySelector<HTMLCanvasElement>("#ink")!;
const cursor = document.querySelector<HTMLElement>("#cursor")!;
const status = document.querySelector<HTMLElement>("#status")!;
const message = document.querySelector<HTMLElement>("#message")!;

function fail(text: string): void {
  message.textContent = text;
  message.hidden = false;
  status.textContent = "";
}

async function start(): Promise<void> {
  try {
    await startCamera(video);
  } catch (err) {
    fail(cameraErrorMessage(err));
    return;
  }
  status.textContent = "Loading hand tracking";

  let tracker: Tracker;
  try {
    tracker = await createTracker();
  } catch {
    fail("Hand tracking could not load. Reload the page to try again.");
    return;
  }

  // The ink keeps the camera's own resolution; CSS scales it with the video.
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d")!;
  const pen = new Pen();
  const brush = new Brush();
  const color = "#2563eb";

  const frame = (tMs: number): void => {
    const hand = tracker.detect(video, tMs);
    const gesture = hand ? gestureOf(hand) : "idle";
    const tip = hand?.[8];
    // The video is shown mirrored, so x is flipped to match what the user sees.
    const point = tip ? { x: (1 - tip.x) * canvas.width, y: tip.y * canvas.height } : null;

    const segment = pen.update(gesture, point, tMs);
    if (segment) brush.stroke(ctx, segment, color);
    else brush.end(ctx, color);

    cursor.hidden = !tip;
    if (tip) {
      cursor.style.left = `${(1 - tip.x) * 100}%`;
      cursor.style.top = `${tip.y * 100}%`;
    }
    status.textContent = hand ? `Mode: ${gesture}` : "Show your hand to the camera";
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void start();
