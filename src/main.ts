import "./style.css";
import { cameraErrorMessage, startCamera } from "./camera";
import { type Tool, Dwell } from "./dwell";
import { pngName } from "./filename";
import { GestureFilter, gestureOf } from "./gesture";
import { createTracker, type Tracker } from "./hands";
import { Brush, clearInk, ERASER, exportPng } from "./ink";
import { Pen } from "./pen";

const COLORS: Partial<Record<Tool, string>> = {
  blue: "#2563eb",
  green: "#16a34a",
  red: "#dc2626",
  yellow: "#eab308",
};
const KEYS: Record<string, Tool> = {
  "1": "blue", "2": "green", "3": "red", "4": "yellow",
  e: "eraser", c: "clear", s: "save", b: "board",
};

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const stage = $("#stage");
const video = $<HTMLVideoElement>("#video");
const canvas = $<HTMLCanvasElement>("#ink");
const cursor = $("#cursor");
const status = $("#status");
const message = $("#message");
const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-tool]")];
const ctx = canvas.getContext("2d")!;

let pen = "blue" as Tool;
const brush = new Brush();

function inkColor(): string {
  return pen === "eraser" ? ERASER : (COLORS[pen] ?? "#2563eb");
}

function use(tool: Tool): void {
  brush.end(ctx, inkColor());
  if (tool === "clear") {
    clearInk(ctx);
  } else if (tool === "save") {
    void exportPng(canvas).then((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = pngName(new Date());
      a.click();
      URL.revokeObjectURL(a.href);
    });
  } else if (tool === "board") {
    const on = document.body.classList.toggle("board");
    buttons.find((b) => b.dataset.tool === "board")!.setAttribute("aria-pressed", String(on));
  } else {
    pen = tool;
    for (const b of buttons) {
      if (b.dataset.tool !== "board" && b.hasAttribute("aria-pressed")) {
        b.setAttribute("aria-pressed", String(b.dataset.tool === tool));
      }
    }
    document.documentElement.style.setProperty("--tool", tool === "eraser" ? "#fff" : inkColor());
  }
  const button = buttons.find((b) => b.dataset.tool === tool);
  button?.classList.add("fired");
  setTimeout(() => button?.classList.remove("fired"), 150);
}

for (const b of buttons) b.addEventListener("click", () => use(b.dataset.tool as Tool));
addEventListener("keydown", (e) => {
  const tool = KEYS[e.key.toLowerCase()];
  if (tool && !e.ctrlKey && !e.metaKey && !e.altKey) use(tool);
});

function fail(text: string): void {
  message.textContent = text;
  message.hidden = false;
  status.textContent = "Camera off";
}

function toolUnder(pageX: number, pageY: number): Tool | null {
  const el = document.elementFromPoint(pageX, pageY)?.closest<HTMLElement>("[data-tool]");
  return (el?.dataset.tool as Tool | undefined) ?? null;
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

  // The ink keeps the camera's own resolution; CSS scales it with the stage.
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  stage.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
  const stroke = new Pen();
  const filter = new GestureFilter();
  const dwell = new Dwell();
  let hot: HTMLElement | null = null;

  const frame = (tMs: number): void => {
    const hand = tracker.detect(video, tMs);
    const gesture = filter.update(hand ? gestureOf(hand) : "idle");
    const tip = hand?.[8];
    // The video is shown mirrored, so x is flipped to match what the user sees.
    const x = tip ? 1 - tip.x : 0;
    const y = tip ? tip.y : 0;

    const segment = stroke.update(gesture, tip ? { x: x * canvas.width, y: y * canvas.height } : null, tMs);
    if (segment) brush.stroke(ctx, segment, inkColor());
    else brush.end(ctx, inkColor());

    let over: Tool | null = null;
    if (tip) {
      const r = stage.getBoundingClientRect();
      over = toolUnder(r.left + x * r.width, r.top + y * r.height);
    }
    const picked = dwell.update(gesture, over, tMs);
    if (picked) use(picked);

    const overEl = gesture === "select" && over ? buttons.find((b) => b.dataset.tool === over)! : null;
    if (overEl !== hot) {
      hot?.classList.remove("hot");
      overEl?.classList.add("hot");
      hot = overEl;
    }

    cursor.hidden = !tip;
    cursor.classList.toggle("select", gesture === "select");
    cursor.style.left = `${x * 100}%`;
    cursor.style.top = `${y * 100}%`;
    cursor.style.setProperty("--p", String(dwell.progress(tMs)));

    const label = pen === "eraser" ? "eraser" : pen;
    status.textContent = !hand
      ? "Show your hand to the camera"
      : gesture === "draw"
        ? `Drawing in ${label}`
        : gesture === "select"
          ? "Pick a tool"
          : `Ready, ${label}`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void start();
