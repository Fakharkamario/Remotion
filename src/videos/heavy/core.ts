// Constants, maths and voice timing for "What if you were born wearing a 1,000-pound weight?"
import timing from './timing.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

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
	const c = 1.7;
	return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
export const ramp = (f: number, a: number, d: number) => smooth((f - a) / Math.max(1, d));
export const pop = (f: number, a: number, d = 10) => (f < a ? 0 : backOut((f - a) / d));
/** visible between a and b with pop in / fade out */
export const span = (f: number, a: number, b: number, d = 10) => (f < a || f > b + 8 ? 0 : pop(f, a, d) * (1 - clamp((f - b) / 8)));
export const rnd = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const kick = (f: number, at: number, amp = 12, len = 9) => {
	const d = f - at;
	if (d < 0 || d > len) return 0;
	return amp * (1 - d / len) * (d % 2 === 0 ? 1 : -1);
};
/** keyframe interpolation: keys = [[frame, value], ...] with smootherstep between */
export const keys = (f: number, k: [number, number][]) => {
	if (f <= k[0][0]) return k[0][1];
	for (let i = 0; i < k.length - 1; i++) {
		const [fa, va] = k[i];
		const [fb, vb] = k[i + 1];
		if (f < fb) return lerp(va, vb, smooth((f - fa) / Math.max(1, fb - fa)));
	}
	return k[k.length - 1][1];
};

type Word = {w: string; start: number; end: number};
type Sent = {text: string; start: number; end: number; words: Word[]};
type Line = {id: string; who: string; text: string; en: string; start: number; end: number; sentences: Sent[]};
type ShotT = {id: string; start: number; end: number; lines: Line[]};
const T = timing as unknown as {duration: number; shots: ShotT[]};
export const VOICE_DURATION = T.duration;
const toF = (s: number) => Math.round(s * FPS);

export type Shot = {id: string; from: number; dur: number};
export const SHOTS: Shot[] = T.shots.map((s, i) => {
	const from = i === 0 ? 0 : toF(s.start) - 4;
	const next = i < T.shots.length - 1 ? toF(T.shots[i + 1].start) - 4 : toF(VOICE_DURATION) + 3 * FPS;
	return {id: s.id, from, dur: next - from};
});
export const TOTAL_FRAMES = SHOTS[SHOTS.length - 1].from + SHOTS[SHOTS.length - 1].dur;

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

/** Timing helper for one shot, frames relative to the shot start. */
export const beats = (id: string) => {
	const shot = SHOTS.find((s) => s.id === id)!;
	const st = T.shots.find((s) => s.id === id)!;
	const rel = (sec: number) => toF(sec) - shot.from;
	const sents = st.lines.flatMap((l) => l.sentences);
	return {
		dur: shot.dur,
		/** sentence i (across all lines of the shot) */
		s: (i: number) => rel(sents[Math.min(i, sents.length - 1)].start),
		e: (i: number) => rel(sents[Math.min(i, sents.length - 1)].end),
		/** a line by its id (character lines) or by index */
		l: (k: string | number) => {
			const ln = typeof k === 'number' ? st.lines[k] : st.lines.find((x) => x.id === k)!;
			return {a: rel(ln.start), b: rel(ln.end), en: ln.en, text: ln.text};
		},
		w: (word: string, n = 0) => {
			const key = norm(word);
			let c = 0;
			for (const s of sents)
				for (const x of s.words)
					if (norm(x.w) === key) {
						if (c === n) return rel(x.start);
						c++;
					}
			throw new Error(`word ${word} not in ${id}`);
		},
	};
};

import mouthData from './mouth.json';
const MOUTH = mouthData as unknown as string;
/** Lip-sync: narrator mouth openness 0..1 at absolute frame `af` (smoothed). */
export const mouthAbs = (af: number) => {
	const g = (i: number) => (i >= 0 && i < MOUTH.length ? Number(MOUTH[i]) / 9 : 0);
	const v = (g(af - 1) + 2 * g(af) + g(af + 1)) / 4;
	return v < 0.12 ? 0 : Math.min(1, v * 1.15);
};
/** Lip-sync for a frame inside shot `id`. */
export const mouthIn = (id: string, f: number) => {
	const shot = SHOTS.find((s) => s.id === id)!;
	return mouthAbs(shot.from + f);
};
