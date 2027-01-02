// node scripts/otis-stills.mjs <outPrefix> <frames|shots> [scale] [workers]: bundles once, renders stills in parallel. A frame may be "shot" or "shot+12".
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const [prefix, list, scale = "0.5", nw = "3"] = process.argv.slice(2);
fs.mkdirSync(path.dirname(prefix), { recursive: true });
execFileSync("node", ["scripts/otis-shots.mjs", prefix + "shots.json"]); const J = JSON.parse(fs.readFileSync(prefix + "shots.json"));
const fr = (x) => { if (/^\d+$/.test(x)) return [+x, x]; const [k, o] = x.split("+"), s = J.shots.find((q) => q.k === k); return [s.a + (o ? +o : Math.floor((s.b - s.a) / 2)), `${String(s.id).padStart(2, "0")}_${x}`]; };
const q = (list === "all" ? J.shots.map((s) => s.k) : list.split(",")).map(fr);
const opt = { browserExecutable: process.env.REMOTION_CHROME || "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell", chromiumOptions: { gl: "swangle" } };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public"), outDir: path.resolve("out/otis/stillbundle") });
const composition = await selectComposition({ serveUrl, id: "OtisShort", ...opt });
await Promise.all(Array.from({ length: +nw }, async () => { for (let j; (j = q.shift()); ) { const t0 = Date.now(); try { await renderStill({ composition, serveUrl, frame: j[0], output: `${prefix}${j[1]}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: +scale, ...opt, timeoutInMilliseconds: 240000, onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 400)); } }); console.log(j[1], j[0], ((Date.now() - t0) / 1000).toFixed(0) + "s"); } catch (e) { console.log("FAIL", j[1], String(e).slice(0, 500)); } } }));
