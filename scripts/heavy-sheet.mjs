// usage: node scripts/heavy-sheet.mjs <outDir> <shotIds,comma,separated> [framesPerShot=4] [scale=0.33]
// Renders stills of BornHeavy (or $COMP) shots, 4 at a time, and prints any browser errors.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [outDir, only = "", per = "4", scale = "0.33"] = process.argv.slice(2);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { browserExecutable });
const inputProps = { mix: false };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "BornHeavy", browserExecutable, puppeteerInstance: browser, inputProps });
const shots = JSON.parse(fs.readFileSync("out/heavy/shots.json", "utf8"));
const n = Number(per);
const jobs = only.split(",").flatMap((id) => {
  const [name, ...fr] = id.split("@");
  const s = shots.find((x) => x.id === name);
  if (!s) throw new Error("no shot " + name);
  const ks = fr.length ? fr.map(Number) : Array.from({ length: n }, (_, i) => Math.round(s.dur * (i + 0.6) / n));
  return ks.map((k, i) => ({ frame: Math.min(s.from + k, s.from + s.dur - 1), out: `${name}_${i}.jpg` }));
});
const errs = new Set();
const onBrowserLog = (l) => { if (l.type === "error") errs.add(l.text.slice(0, 400)); };
const work = async () => { for (let j; (j = jobs.shift()); ) await renderStill({ composition, serveUrl, frame: j.frame, output: path.join(outDir, j.out), imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale), browserExecutable, puppeteerInstance: browser, inputProps, onBrowserLog }).catch((e) => errs.add(j.out + " " + String(e.message).slice(0, 500))); };
await Promise.all([work(), work(), work(), work()]);
await browser.close({ silent: true });
console.log("done", [...errs].join("\n"));
