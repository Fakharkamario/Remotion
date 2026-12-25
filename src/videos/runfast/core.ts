// Shared constants, maths and voice timing for "What if you could run faster than a car?"
import timing from './timing.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const INK = '#1c1430';
export const OL = 7; // outline width in px at 1080p

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
	const x = clamp(t);
	return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const backOut = (t: number) => {
	const x = clamp(t);
	const c = 1.9;
	return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
/** 0→1 over [a, a+d] frames, smootherstep */
export const ramp = (f: number, a: number, d: number) => smooth((f - a) / Math.max(1, d));
/** pop-in scale with overshoot */
export const pop = (f: number, a: number, d = 9) => (f < a ? 0 : backOut((f - a) / d));
/** deterministic random in [0,1) */
export const rnd = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
/** shake that flips sign each frame and decays over `len` frames */
export const kick = (f: number, at: number, amp = 14, len = 9) => {
	const d = f - at;
	if (d < 0 || d > len) return 0;
	return amp * (1 - d / len) * (d % 2 === 0 ? 1 : -1);
};

type Sent = {text: string; start: number; end: number; words: {w: string; start: number; end: number}[]};
type Line = {id: string; start: number; end: number; sentences: Sent[]};
export const LINES = (timing as unknown as {lines: Line[]; duration: number}).lines;
export const VOICE_DURATION = (timing as unknown as {duration: number}).duration;

const toF = (s: number) => Math.round(s * FPS);

export type Shot = {id: string; from: number; dur: number};
/** One shot per script line: from its first word to the next line's first word. */
export const SHOTS: Shot[] = LINES.map((l, i) => {
	const from = i === 0 ? 0 : toF(l.start) - 4;
	const next = i < LINES.length - 1 ? toF(LINES[i + 1].start) - 4 : toF(VOICE_DURATION) + 3 * FPS;
	return {id: l.id, from, dur: next - from};
});
export const TOTAL_FRAMES = SHOTS[SHOTS.length - 1].from + SHOTS[SHOTS.length - 1].dur;

/** Timing helper for one shot, in frames relative to the shot's start. */
export const beats = (id: string) => {
	const shot = SHOTS.find((s) => s.id === id)!;
	const line = LINES.find((l) => l.id === id)!;
	const rel = (sec: number) => toF(sec) - shot.from;
	return {
		dur: shot.dur,
		/** start of sentence i */
		s: (i: number) => rel(line.sentences[Math.min(i, line.sentences.length - 1)].start),
		/** end of sentence i */
		e: (i: number) => rel(line.sentences[Math.min(i, line.sentences.length - 1)].end),
		/** start of the n-th (0-based) occurrence of a word (case/punctuation-insensitive) */
		w: (word: string, n = 0) => {
			const key = word.toLowerCase().replace(/[^a-z0-9']/g, '');
			let k = 0;
			for (const s of line.sentences)
				for (const x of s.words)
					if (x.w.toLowerCase().replace(/[^a-z0-9']/g, '') === key) {
						if (k === n) return rel(x.start);
						k++;
					}
			throw new Error(`word ${word} not in ${id}`);
		},
	};
};
