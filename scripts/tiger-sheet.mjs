// usage: node scripts/tiger-sheet.mjs <outDir> [frames|auto] [scale] [shotIds,comma,separated]
// Renders stills of the RaisedByTigers (or $COMP) composition (bundles once). "auto" = 3 frames per shot.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const [outDir, frames = "auto", scale = "0.4", only = ""] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "RaisedByTigers", browserExecutable, inputProps: { mix: false } });
let list;
if (frames === "auto") {
  const shots = JSON.parse(fs.readFileSync(path.join(outDir, "..", "shots.json"), "utf8"));
  const keep = only ? new Set(only.split(",")) : null;
  list = shots.filter((s) => !keep || keep.has(s.id)).flatMap((s) => [0.15, 0.5, 0.85].map((k) => s.from + Math.round(s.dur * k)));
} else list = frames.split(",").map(Number);
const onBrowserLog = (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 300)); };
for (const f of list) {
  await renderStill({ composition, serveUrl, frame: f, output: path.join(outDir, `f${String(f).padStart(5, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), browserExecutable, inputProps: { mix: false }, onBrowserLog });
}
console.log("done", list.length);
