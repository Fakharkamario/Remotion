import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { timed } from '../../engine/lib/film.js';
const dir = path.dirname(fileURLToPath(import.meta.url)), defs = {}; for (const f of fs.readdirSync(dir).filter(x => /^c\d+\.js$/.test(x))) Object.assign(defs, (await import('./' + f)).defs);
export default { shots: timed(dir, defs), audio: 'mix.wav', soft: true };
