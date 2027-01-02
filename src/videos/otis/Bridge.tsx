// "The Man Who Cut His Own Elevator Rope" (Elisha Otis, 1854) on the bridge short's engine: post chain ink -> lens blur -> bloom +
// neutral tone map + grade. The blur passes are switched off in sharp shots and MSAA is 2 to keep 1080p renders quick.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, SHOTS, B, shotAt, dofAt, XFADE } from "./story";
import { Captions } from "./Captions";

export const OTIS_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("otis kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const all = useMemo(toggles, []), blur = dofAt(SHOTS[id - 1].k, f).cInf > 0;
  const on = useMemo(() => ({ ...all, lens: all.lens && blur }), [all, blur]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.night, 1),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => {
    const kids = [
      on.ink && <primitive key="ink" object={fx.ink} dispose={null} />,
      on.lens && on.pre && <primitive key="pre" object={fx.lens.pre} dispose={null} />,
      on.lens && <primitive key="lens" object={fx.lens.main} dispose={null} />,
      on.bloom && <primitive key="bloom" object={fx.bloom} dispose={null} />,
      <primitive key="tone" object={fx.tone} dispose={null} />,
      on.grade && <primitive key="grade" object={fx.grade} dispose={null} />,
      on.grain && <primitive key="grain" object={fx.grain} dispose={null} />,
    ].filter(Boolean) as React.ReactElement[];
    return <EffectComposer multisampling={2}>{kids}</EffectComposer>;
  }, [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(SHOTS[id - 1].k, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const sd = SHOTS[id - 1];
  gradeFor(fx.grade, sd.light, sd.light2 ?? sd.light, sd.light2 ? sd.mix!(f) : 0);
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** comic speed lines round the frame edge: white wedges that flicker every 2 frames */
const Lines: React.FC<{ f: number; k: number; cy?: number }> = ({ f, k, cy = 900 }) => {
  const sd = Math.floor(f / 2), h = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7 + sd * 74.7) * 43758.5453; return v - Math.floor(v); };
  return (
    <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * 6.283 + 0.1 * h(i, 1), r0 = 620 + 330 * h(i, 2), w = 0.008 + 0.016 * h(i, 3), c = Math.cos, s = Math.sin;
        return <path key={i} d={`M${540 + r0 * c(a)} ${cy + r0 * 1.25 * s(a)}L${540 + 1700 * c(a - w)} ${cy + 1700 * s(a - w)}L${540 + 1700 * c(a + w)} ${cy + 1700 * s(a + w)}Z`} fill="#ffffff" opacity={k * (0.45 + 0.5 * h(i, 4))} />; })}
    </svg></AbsoluteFill>
  );
};
const FLASHES: [number, number[]][] = [[B.chop, [0.55, 0.2]], [B.smash, [0.5, 0.15]], [B.cut2, [0.35]]];
export const OtisShort: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  if (!kit) return null;
  const s = shotAt(f), xn = XFADE[s.k] ?? 0, xf = f - s.a < xn && s.id > 1;
  let flash = 0; for (const [f0, v] of FLASHES) flash = Math.max(flash, v[f - f0] ?? 0);
  const lk = s.k === "cutit" ? 0.5 : s.k === "drop" && f >= B.drop ? 0.8 : s.k === "scream" ? 0.4 : f >= B.smash && f < B.smash + 7 ? 0.7 : 0;
  return (
    <AbsoluteFill style={{ background: "#16225a" }}>
      <ShotView key="base" id={s.id} kit={kit} alpha={1} />
      {xf && <ShotView key="xf" id={s.id - 1} kit={kit} alpha={1 - (f - s.a + 1) / (xn + 1)} />}
      {lk > 0 && <Lines f={f} k={lk} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <Captions f={f} />
    </AbsoluteFill>
  );
};
