// Serve the MediaPipe runtime from our own origin so the page needs no CDN.
import { copyFileSync, mkdirSync } from "node:fs";

const from = "node_modules/@mediapipe/tasks-vision/wasm";
const to = "public/wasm";
mkdirSync(to, { recursive: true });
for (const file of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  copyFileSync(`${from}/${file}`, `${to}/${file}`);
}
