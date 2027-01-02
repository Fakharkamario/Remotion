// The Narrator = "you", the hero of this film, redrawn in code from the user's character sheet: dark curly top, big round
// brown eyes, black hoodie with drawstrings and pouch, grey jeans, dark shoes with light soles, thick plum-ink outline.
// Drawn in the sheet's own pixel units (x from the body axis, y up from the soles = negative), then scaled into the
// 600 x 1000 card shared with the rest of the cast. Takes the same FrontOpts (arms, wheel, hold, tilt, expr ...).
import { drawAxe, Pen, INK, Expr, FrontOpts, mul, mix, blobPts } from "./toon";
type P2 = [number, number];
const SKIN = "#f6dcc6", CURL = "#4a3226", HOOD = "#2e2e34", JEANS = "#6a6e78", SHOE = "#2a2c34", SOLE = "#8a8e98", IRIS = "#4a2c1a", MOUTH = "#5a1e28", TONGUE = "#e86e78", WHITE = "#ffffff";
const K = 0.965, rad = (d: number) => (d * Math.PI) / 180;
const ell = (cx: number, cy: number, rx: number, ry: number, n = 40): P2[] => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * 6.28319), cy + ry * Math.sin((i / n) * 6.28319)] as P2);
const curve = (a: P2, k: P2, b: P2, n = 12): P2[] => { const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2]; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]] as P2; }); };
const rr = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => { const o: P2[] = []; for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]]) for (let i = 0; i <= 6; i++) o.push([cx + r * Math.cos(rad(a + 15 * i)), cy + r * Math.sin(rad(a + 15 * i))]); return o; };

/** curls: [x, y, r] of every lock (outer crown, inner crown, fringe, the two side locks) */
const CURLS: [number, number, number][] = (() => {
  const c: [number, number, number][] = [];
  for (let i = 0; i < 11; i++) { const a = rad(192 + (i * 156) / 10); c.push([118 * Math.cos(a), -752 + 104 * Math.sin(a), 31 + (i % 3) * 3]); }
  for (let i = 0; i < 7; i++) { const a = rad(200 + (i * 140) / 6); c.push([72 * Math.cos(a), -782 + 62 * Math.sin(a), 34]); }
  c.push([-122, -734, 30], [-124, -704, 25], [-106, -752, 27], [122, -736, 30], [124, -708, 25], [106, -754, 27], [0, -815, 36]);
  for (const [x, y] of [[-84, -786], [-50, -793], [-16, -790], [18, -793], [52, -792], [86, -787]]) c.push([x, y, 24]);
  return c;
})();
const hair = (p: Pen, dx: number) => {
  for (const [x, y, r] of CURLS) p.dot(x + dx * 0.4, y, r + 9, INK);
  for (const [x, y, r] of CURLS) { const X = x + dx * 0.4; p.shadedFill(ell(X, y, r, r, 22), CURL, mul(CURL, [0.66, 0.62, 0.62]), rad(-115), r, 0.35, 0.8, 1.3); }
  CURLS.forEach(([x, y, r], i) => {
    const X = x + dx * 0.4, a = (i * 67) % 360;
    p.arc(X, y, r * 0.78, r * 0.78, a, a + 200, 4, "#2b1a13");
    p.arc(X + 2, y + 2, r * 0.4, r * 0.4, a + 120, a + 330, 3.4, "#2b1a13");
    if (i % 2 === 0) p.arc(X, y - 1, r * 0.62, r * 0.62, 215, 285, 4, "#8a6a55");
  });
};

type Eye = "round" | "lidded" | "squeeze" | "arc" | "shock" | "spiral" | "shut" | "shout";
const LOOKS: Record<Expr, { eye: Eye; brow: [number, number]; mouth: string }> = {
  neutral: { eye: "lidded", brow: [0, 1], mouth: "dash" }, flat: { eye: "lidded", brow: [1, 1], mouth: "dash" }, stern: { eye: "lidded", brow: [9, -7], mouth: "frown" },
  smile: { eye: "round", brow: [-2, 3], mouth: "smile" }, smile_closed: { eye: "arc", brow: [-3, 2], mouth: "smile" }, relief: { eye: "arc", brow: [-5, 4], mouth: "smile" }, relief_open: { eye: "arc", brow: [-5, 3], mouth: "grin" },
  grin: { eye: "arc", brow: [-3, 2], mouth: "grin" }, laugh: { eye: "squeeze", brow: [-4, 2], mouth: "laugh" }, whistle: { eye: "round", brow: [-5, 0], mouth: "o" },
  nervous: { eye: "round", brow: [-9, 6], mouth: "wave" }, shock: { eye: "shock", brow: [-14, -8], mouth: "O" }, dazed: { eye: "spiral", brow: [-5, 5], mouth: "wave" }, pained: { eye: "squeeze", brow: [4, -2], mouth: "teeth" },
  angry: { eye: "round", brow: [12, -8], mouth: "teeth" }, shout: { eye: "round", brow: [12, -9], mouth: "shout" }, asleep: { eye: "shut", brow: [-3, 3], mouth: "o" }, sly: { eye: "lidded", brow: [5, -9], mouth: "smile" }, talk: { eye: "round", brow: [-6, -2], mouth: "grin" }, ask: { eye: "lidded", brow: [2, -6], mouth: "frown" }, askO: { eye: "round", brow: [0, -6], mouth: "o" }, lick: { eye: "round", brow: [0, 1], mouth: "smile" },
};
const face = (p: Pen, expr: Expr, dx: number, look: number, lid: number) => {
  const F = LOOKS[expr], ey = -706;
  for (const s of [-1, 1]) {
    const x = dx + s * 38, e: Eye = lid >= 1 && (F.eye === "round" || F.eye === "lidded") ? "shut" : lid > 0 && F.eye === "round" ? "lidded" : F.eye;
    if (e === "round" || e === "lidded" || e === "shock") {
      const rx = e === "shock" ? 28 : 24, ry = e === "shock" ? 31 : 27, ix = x + look * 8 + (look ? 0 : -s * 1), iy = ey + 3, box = ell(x, ey, rx, ry);
      p.poly(box, WHITE, 0);
      p.clip(box, () => {
        if (e === "shock") p.dot(ix, iy, 6.5, INK); else { p.dot(ix, iy, 14.5, IRIS); p.dot(ix, iy, 7.5, "#1c0f0c"); p.dot(ix - 4, iy - 5, 3.2, WHITE); }
        if (e === "lidded") { p.poly([[x - 32, ey - 34], [x + 32, ey - 34], [x + 32, ey - 5], [x - 32, ey - 5]], mul(SKIN, [0.97, 0.9, 0.88]), 0); }
      });
      p.poly(box, null, 7); if (e === "lidded") p.stroke([[x - rx, ey - 5], [x + rx, ey - 5]], 7);
    } else if (e === "squeeze") p.stroke([[x + s * 17, ey - 13], [x - s * 14, ey], [x + s * 17, ey + 13]], 9);
    else if (e === "arc") p.arc(x, ey + 9, 21, 19, 205, 335, 9);
    else if (e === "shut") p.stroke([[x - 21, ey + 3], [x + 21, ey + 3]], 8);
    else { const q: P2[] = []; for (let t = 1; t < 15; t++) q.push([x + Math.cos(t * 0.9) * t * 1.5, ey + Math.sin(t * 0.9) * t * 1.5]); p.stroke(q, 6); }
    const [bi, bo] = F.brow, y = -754;
    p.stroke([[x - s * 21, y + bi], [x + s * 24, y + bo]], 11);
  }
  p.stroke([[dx + 3, -690], [dx + 8, -675], [dx - 5, -671]], 5.5);
  const mx = dx + 2, my = -652;
  switch (F.mouth) {
    case "dash": p.stroke([[mx - 15, my], [mx + 15, my - 2]], 9); break;
    case "frown": p.arc(mx, my + 9, 18, 13, 205, 335, 9); break;
    case "smile": p.arc(mx, my - 9, 20, 15, 15, 165, 9); break;
    case "o": p.ell(mx, my, 10, 12, MOUTH, 7); break;
    case "O": p.ell(mx, my + 6, 21, 27, MOUTH, 8); break;
    case "wave": { const q: P2[] = []; for (let i = 0; i <= 16; i++) q.push([mx - 24 + i * 3, my + 4.5 * Math.sin(i * 1.5)]); p.stroke(q, 7.5); break; }
    case "teeth": p.poly(rr(mx - 30, my - 12, mx + 30, my + 12, 7), WHITE, 7); for (const j of [-1, 0, 1]) p.stroke([[mx + j * 15, my - 11], [mx + j * 15, my + 11]], 4); p.stroke([[mx - 28, my], [mx + 28, my]], 3.5); break;
    case "shout": { const b = ell(mx, my + 6, 32, 25); p.poly(b, MOUTH, 0); p.clip(b, () => { p.poly([[mx - 36, my - 22], [mx + 36, my - 22], [mx + 36, my - 8], [mx - 36, my - 8]], WHITE, 0); p.ell(mx, my + 27, 20, 11, TONGUE, 0); }); p.poly(b, null, 8); break; }
    default: { const b = [[mx - 31, my - 11], ...ell(0, 0, 1, 1, 24).filter(([, y]) => y >= -0.01).sort((u, v) => v[0] - u[0]).map(([x, y]) => [mx + 31 * x, my - 11 + 27 * y])] as P2[]; p.poly(b, MOUTH, 0); p.clip(b, () => { p.poly([[mx - 32, my - 12], [mx + 32, my - 12], [mx + 32, my - 4], [mx - 32, my - 4]], WHITE, 0); p.ell(mx + 4, my + 12, 15, 8, TONGUE, 0); }); p.poly(b, null, 7.5); }
  }
  if (expr === "nervous") p.poly(ell(dx + 92, -742, 8, 13), "#9fd4ff", 5);
};

export const narrator = (p: Pen, o: FrontOpts & { tint?: string }) => {
  const { expr = "neutral", mode = "stand", phase = 0, tilt = 0, headTilt = 0, facing = 0, look = 0, blink = 0, wheel, hold, sideWheel, fit, hat } = o as FrontOpts & { sideWheel?: boolean };
  const g = p.g, two = 6.28319, lid = blink === true ? 1 : Number(blink) || 0, sit = mode === "sit", walk = mode === "march" || mode === "stroll";
  const bob = walk ? 11 * Math.cos(2 * two * phase) : 0, u = 2.5;
  g.save(); g.translate(300, 975); g.scale(K, K); if (sit) g.translate(0, 281);
  p.rot = null;
  const old = fit === "otis", LEG = old ? "#7c7568" : JEANS, COAT = old ? "#39506e" : "#2b2b34", COATL = old ? "#6b87aa" : "#474a5a", COATD = old ? "#26374f" : "#1f2028";
  const topHat = (x: number, y: number, k: number, r: number) => { // crown, band, brim; (x, y) = middle of the brim
    const c = Math.cos(rad(r)), s = Math.sin(rad(r)), q = (a: number, b: number): P2 => [x + (a * c - b * s) * k, y + (a * s + b * c) * k];
    const crown: P2[] = [q(-78, 0), q(-84, -128), q(-40, -136), q(40, -136), q(84, -128), q(78, 0)];
    p.shadedFill(crown, "#3b3342", "#221d29", rad(-125), 95, 0.4, 0.9, 1.4); p.clip(crown, () => p.band([q(-95, -18), q(95, -18)], "#a8323e", 32 * k, 5)); p.poly(crown, null, 12);
    p.poly(ell(0, 0, 128, 17).map(([a, b]) => q(a, b)), "#2a2430", 11);
  };
  // legs: jeans with a thin ink rim, shoes with light soles
  if (!sit) for (const [s, ph] of [[-1, 0], [1, 0.5]] as const) {
    const c = Math.sin(two * (phase + ph)), lift = walk ? Math.max(0, c) * (mode === "march" ? 62 : 34) : 0, fwd = walk ? Math.cos(two * (phase + ph)) * (mode === "march" ? 92 : 50) * (facing || 0) : 0;
    const hip: P2 = [s * 40, -338 + bob], ft: P2 = [s * (walk && facing ? 24 : 52) + fwd, -26 - lift], kn: P2 = [(hip[0] + ft[0]) / 2 + (facing || s) * (4 + lift * 0.5), (hip[1] + ft[1]) / 2 - lift * 0.2], L = curve(hip, kn, ft);
    p.stroke(L, 33, INK); p.stroke(L, 23, s < 0 ? mix(LEG, INK, 0.22) : mix(LEG, INK, 0.1));
    const fx = ft[0] + (facing ? facing * 15 : s * 14), fy = ft[1] + 12;
    p.poly(rr(fx - 33, fy - 15, fx + 33, fy + 14, 12), SHOE, 6); p.stroke([[fx - 20, fy + 6], [fx + 20, fy + 6]], 7, SOLE);
  }
  const A = tilt + (walk ? 2 * Math.sin(two * phase) + (facing || 0) * (mode === "march" ? 9 : 3) : 0), hx = 11 * facing;
  p.rot = [rad(A), 0, -340, 0, bob];
  const sh = (s: number): P2 => [s * 80 + 2 * facing, -556], WC: P2 = [0, -478], WR = 92, wa = rad(wheel ?? 0);
  const sleeve = (q: P2[]) => { p.stroke(q, 43, INK); p.stroke(q, 30, COAT); p.stroke(q.map(([x, y]) => [x - 6, y - 5] as P2), 5, COATL); if (old) { const e = q[q.length - 1], d = q[q.length - 3], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, v: P2 = [(d[0] - e[0]) / l, (d[1] - e[1]) / l]; p.stroke([[e[0] + v[0] * 12, e[1] + v[1] * 12], [e[0] + v[0] * 20, e[1] + v[1] * 20]], 40, INK); p.stroke([[e[0] + v[0] * 13, e[1] + v[1] * 13], [e[0] + v[0] * 19, e[1] + v[1] * 19]], 29, "#f6f1e6"); } };
  const hand = (h: P2) => p.ell(h[0], h[1], 15.5, 15.5, SKIN, 6.5);
  type Arm = { q: [P2, P2, P2]; front: boolean };
  const sw = walk ? Math.sin(two * phase) : 0;
  const AG: P2 = [(o.grip?.[0] ?? 30) * u, -556 + (o.grip?.[1] ?? 40) * u], ar = rad(o.axe ?? -60);
  const arms: Arm[] = [-1, 1].map((s, i) => {
    const S0 = sh(s);
    if (hold === "axe" && (s > 0 || !o.arms)) { const k = s > 0 ? -14 : 24, h: P2 = [AG[0] + Math.cos(ar) * k * u, AG[1] + Math.sin(ar) * k * u]; return { q: [S0, [(S0[0] + h[0]) / 2 + s * 34, (S0[1] + h[1]) / 2 + 26], h], front: true }; }
    if (o.arms) { const a = o.arms[i]; return { q: [S0, [S0[0] + s * a[0] * u, S0[1] + a[1] * u], [S0[0] + s * a[2] * u, S0[1] + a[3] * u]], front: true }; }
    if (wheel !== undefined) return { q: [S0, [S0[0] + s * 42, S0[1] + 78], [WC[0] + WR * Math.sin(s * 1.05 + wa), WC[1] - WR * Math.cos(s * 1.05 + wa)]], front: true };
    if (walk && mode === "march") return { q: [S0, [S0[0] + s * 48, S0[1] - 30 + 30 * s * sw], [S0[0] + s * 30, S0[1] - 120 + 50 * s * sw]], front: false };
    return { q: [S0, [S0[0] + s * 36, S0[1] + 92], [S0[0] + s * 30 - s * 12 * s * sw, S0[1] + 186]], front: false };
  });
  for (const a of arms) if (!a.front) { sleeve(curve(...a.q)); hand(a.q[2]); }
  // hood behind the neck, hoodie, pouch, strings
  if (old) { // frock-coat skirts over the thighs
    if (!sit) { p.poly([[-88, -380], [88, -380], [102, -280], [116, -190], [62, -172], [0, -168], [-62, -172], [-116, -190], [-102, -280]], COAT, 10); p.poly([[30, -360], [84, -360], [97, -280], [109, -196], [62, -180], [14, -177]], COATD, 0.01); p.stroke([[3, -170], [0, -330]], 6); }
  } else for (const s of [-1, 1]) p.ell(s * 74 + hx * 0.4, -588, 32, 30, "#2a2a32", 10);
  const T = blobPts(0, -462, { a: 92, b: 142, nTop: 2.15, nBot: 2.7, egg: 0.13, asym: 0, rot: 0, noise: 0.004, seed: 3 });
  p.gradFill(T, old ? "#4a6487" : "#3a3b46", COATD, rad(-130), 0.12); p.inkRing(T, 13, rad(65));
  if (old) { // open coat: waistcoat, shirt front, lapels, bow tie, watch chain
    p.clip(T, () => {
      p.poly([[-46 + hx, -620], [46 + hx, -620], [30 + hx, -470], [44 + hx, -318], [-44 + hx, -318], [-30 + hx, -470]], "#a8323e", 6);
      p.poly([[-32 + hx, -620], [32 + hx, -620], [hx, -520]], "#f8f4ea", 5);
      for (const y of [-490, -445, -400, -356]) { p.dot(hx, y, 8, INK); p.dot(hx, y, 5, "#f0cf6a"); }
      p.arc(hx + 20, -424, 24, 18, 5, 175, 5, "#f0cf6a");
      for (const s of [-1, 1]) p.poly([[s * 44 + hx, -622], [s * 76 + hx, -560], [s * 58 + hx, -540], [s * 64 + hx, -520], [s * 30 + hx, -462]], s < 0 ? "#5a769b" : "#3f587a", 6);
      p.stroke([[-80, -500], [-86, -430], [-82, -370]], 5, COATL);
    });
    for (const s of [-1, 1]) p.poly([[hx, -578], [hx + s * 40, -598], [hx + s * 40, -558]], "#2e2636", 6); p.dot(hx, -578, 10, INK);
  } else {
  p.clip(T, () => { p.poly([[-42 + hx, -424], [42 + hx, -424], [54 + hx, -346], [-54 + hx, -346]], "#2a2b32", 7); p.stroke([[-76, -520], [-86, -440], [-82, -380]], 5, "#525567"); });
  p.poly([[-20 + hx * 0.7, -594], [20 + hx * 0.7, -594], [1 + hx * 0.7, -562]], SKIN, 6);
  for (const s of [-1, 1]) { const x = s * 17 + hx * 0.8; p.stroke([[x, -574], [x + s * 2, -512]], 7, "#b9bac6"); p.dot(x + s * 2, -508, 6.5, "#d9dae4"); }
  }
  // wheel (front view) or its edge (3/4 view), then arms over the chest
  if (wheel !== undefined && !sideWheel) {
    for (const a of [1.5708, -1.5708, 3.14159]) p.band([WC, [WC[0] + WR * Math.sin(a + wa), WC[1] - WR * Math.cos(a + wa)]], "#3c3f4b", 13, 4);
    p.ell(WC[0], WC[1], 32, 29, "#4a4e5c", 6); p.poly(ell(WC[0], WC[1], WR, WR), null, 27); const R = ell(WC[0], WC[1], WR, WR); p.path(R, true); g.strokeStyle = "#565b6c"; g.lineWidth = 15; g.stroke();
  }
  for (const a of arms) if (a.front) {
    sleeve(curve(...a.q)); const h = a.q[2]; if (hold === "hat" && a === arms[1]) topHat(h[0] - 4, h[1] - 6, 0.9, o.axe ?? 14);
    if (sideWheel && a === arms[0]) p.band([[h[0] - 4, h[1] - 58], [h[0] + 14, h[1] + 62]], "#565b6c", 15, 6, "round");
    if (hold === "cup" && a === arms[1]) { p.poly([[h[0] - 24, h[1] - 42], [h[0] + 24, h[1] - 42], [h[0] + 18, h[1] + 24], [h[0] - 18, h[1] + 24]], "#f4f1ea", 6); p.poly([[h[0] - 22, h[1] - 20], [h[0] + 22, h[1] - 20], [h[0] + 20, h[1] + 6], [h[0] - 20, h[1] + 6]], "#b5653f", 4); p.poly(rr(h[0] - 27, h[1] - 53, h[0] + 27, h[1] - 39, 5), "#3a3d47", 5); hand([h[0] + 16, h[1] + 4]); }
    else {
      hand(h);
      if (o.pointing && a === arms[1]) { const d = rad(-6); p.stroke([h, [h[0] + 42 * Math.cos(d), h[1] + 42 * Math.sin(d)]], 21, INK); p.stroke([h, [h[0] + 42 * Math.cos(d), h[1] + 42 * Math.sin(d)]], 9.5, SKIN); p.dot(h[0], h[1], 11, SKIN); }
    }
  }
  // head: tilts about the chin
  const a2 = rad(A), cx = (x: number, y: number): P2 => [x * Math.cos(a2) - y * Math.sin(a2), x * Math.sin(a2) + y * Math.cos(a2)], chin: P2 = [0, -606], rc = cx(chin[0], chin[1] + 340);
  p.rot = [rad(A + headTilt), chin[0], chin[1], rc[0] - chin[0], rc[1] - 340 - chin[1] + bob];
  const H = blobPts(0, -722, { a: 127, b: 124, nTop: 2, nBot: 2.1, egg: -0.03, asym: 0.02 * facing, rot: 0, noise: 0.003, seed: 2 });
  p.shadedFill(H, SKIN, "#e3aa92", rad(-125), 126, 0.42, 1.02, 1.42); p.inkRing(H, 14, rad(62), 0.4);
  face(p, expr, hx, look || facing * 0.5, lid);
  hair(p, hx);
  if (hat) topHat(hx * 0.5, -822, 0.98, 0);
  if (hold === "axe") { p.rot = [rad(A), 0, -340, 0, bob]; drawAxe(p, AG, o.axe ?? -60, u); for (const a of arms) if (a.front) hand(a.q[2]); }
  p.rot = null;
  if (o.tint) { g.globalCompositeOperation = "source-atop"; g.fillStyle = o.tint; g.fillRect(-900, -1400, 1800, 1800); g.globalCompositeOperation = "source-over"; }
  g.restore();
};
