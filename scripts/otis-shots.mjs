// exports the shot table + beats of the Otis short: node scripts/otis-shots.mjs <out.json>
import { build } from "esbuild";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const tmp = path.join(os.tmpdir(), `otis-story-${process.pid}.cjs`);
await build({ entryPoints: ["src/videos/otis/story.ts"], bundle: true, format: "cjs", outfile: tmp, logLevel: "error" });
const { createRequire } = await import("node:module"); const S = createRequire(import.meta.url)(tmp); fs.unlinkSync(tmp);
const d = { fps: 30, total: S.TOTAL, shots: S.SHOTS.map(({ mix, ...s }) => s), beats: S.B, words: S.W };
fs.writeFileSync(process.argv[2], JSON.stringify(d)); console.log(S.TOTAL, S.SHOTS.map((s) => `${s.k}:${s.a}-${s.b}`).join(" "));
