// Download the hand model once and refuse it if the bytes differ from the pinned hash.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const URL_ =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const SHA256 = "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1";
const OUT = "public/models/hand_landmarker.task";

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

if (existsSync(OUT) && sha(readFileSync(OUT)) === SHA256) process.exit(0);

const res = await fetch(URL_);
if (!res.ok) throw new Error(`model download failed: HTTP ${res.status}`);
const buf = Buffer.from(await res.arrayBuffer());
const got = sha(buf);
if (got !== SHA256) throw new Error(`model hash mismatch: got ${got}`);
mkdirSync("public/models", { recursive: true });
writeFileSync(OUT, buf);
