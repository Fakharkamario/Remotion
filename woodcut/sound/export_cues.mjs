// node sound/export_cues.mjs films/<name>  -> films/<name>/cues.json (shot starts, beds and effects, for make_audio.py)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const dir = path.resolve(process.argv[2]), film = (await import(pathToFileURL(dir + '/film.js'))).default; let a = 0;
fs.writeFileSync(dir + '/cues.json', JSON.stringify({ shots: film.shots.map(s => { const n = Math.round(s.dur * 24), o = { name: s.name, chapter: s.chapter, start: a / 24, dur: n / 24, bed: s.bed || 'none', sfx: (s.sfx || []).map(([f, k, g]) => [(a + f) / 24, k, g ?? 1]) }; a += n; return o; }), total: a / 24 }));
