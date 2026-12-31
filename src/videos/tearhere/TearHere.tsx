import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import "@fontsource/lilita-one/400.css";
import "@fontsource/courier-prime/700.css";
import lines from "./lines.json";
import { FPS, Scene, shotAt, TOTAL } from "./scene";
import { cl, pop } from "./people";
export const TEAR_FRAMES = TOTAL;

const Inner: React.FC = () => {
	const f = useCurrentFrame(); const { camera, gl } = useThree();
	const s = useMemo(() => new Scene(), []);
	useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; }, [gl]);
	s.update(f, camera as THREE.PerspectiveCamera);
	return <><color attach="background" args={["#1a1433"]} /><primitive object={s.root} /></>;
};

const WHO: Record<string, string> = { COOK: "#d8313f", "PACKAGING GUY": "#1f8f8a", TRUCKER: "#2f7d4f", MOTHER: "#6a3a86" };
/** subtitles as torn diner order tickets */
const Ticket: React.FC = () => {
	const t = useCurrentFrame() / FPS, i = lines.findIndex((l, n) => t >= l.t - 0.05 && t < Math.min(l.t + l.d + 0.38, (lines[n + 1]?.t ?? 99) - 0.06));
	if (i < 0) return null;
	const l = lines[i], u = t - l.t + 0.05, p = pop(0, 0.22, u), hue = WHO[l.who];
	const parts = l.sub.split("*"), rot = (i % 2 ? 1 : -1) * 1.6;
	const big = l.sub.length < 16 ? 92 : l.sub.length < 27 ? 74 : 64;
	const zig = Array.from({ length: 27 }, (_, k) => `${100 - (k / 26) * 100}% ${k % 2 ? "100%" : "calc(100% - 16px)"}`).join(",");
	const words: { w: string; hi: boolean }[] = []; parts.forEach((x, k) => x.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, hi: k % 2 === 1 })));
	return (
		<div style={{ position: "absolute", left: 0, right: 0, top: 1385, display: "flex", justifyContent: "center", transform: `translateY(${(1 - p) * 90}px) rotate(${rot * p}deg) scale(${0.85 + 0.15 * p})`, opacity: cl(u * 12) }}>
			<div style={{ filter: "drop-shadow(0 12px 0 rgba(30,12,40,.45))" }}>
				<div style={{ background: "#fff4d8", minWidth: 470, maxWidth: 840, clipPath: `polygon(0 0,100% 0,${zig})`, paddingBottom: 34 }}>
					<div style={{ background: hue, color: "#fff4d8", fontFamily: "'Courier Prime'", fontWeight: 700, fontSize: 34, letterSpacing: 3, padding: "10px 26px 4px", display: "flex", justifyContent: "space-between", gap: 40 }}><span>{l.who}</span><span style={{ opacity: 0.75 }}>No.{String(i + 1).padStart(2, "0")}</span></div>
					<div style={{ fontFamily: "'Lilita One'", fontSize: big, lineHeight: 1.08, color: "#33203a", textAlign: "center", padding: "24px 38px 8px", textWrap: "balance" } as React.CSSProperties}>
						{words.map((x, k) => <React.Fragment key={k}><span style={{ display: "inline-block", color: x.hi ? hue : undefined, transform: x.hi ? `scale(${1 + 0.07 * Math.sin(Math.PI * cl((u - 0.12) / 0.3))})` : undefined }}>{x.w}</span>{" "}</React.Fragment>)}
					</div>
				</div>
			</div>
		</div>
	);
};

export const TearHere: React.FC = () => {
	const [ok, setOk] = useState(false); const [h] = useState(() => delayRender("fonts"));
	useEffect(() => { Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("700 40px 'Courier Prime'")]).then(() => { setOk(true); continueRender(h); }); }, [h]);
	const f = useCurrentFrame(), t = f / FPS;
	const fl = [35.32, 35.5, 38.06, 38.22].reduce((m, x) => Math.max(m, t >= x ? Math.exp(-(t - x) * 11) : 0), 0);
	return (
		<AbsoluteFill style={{ background: "#1a1433" }}>
			{ok && <ThreeCanvas key={shotAt(t)} width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 1.5, 2] }}><Inner /></ThreeCanvas>}
			<AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0) 55%, rgba(24,8,44,.5) 100%)" }} />
			<AbsoluteFill style={{ background: "#dcd0ff", opacity: fl * 0.28 }} />
			{ok && <Ticket />}
		</AbsoluteFill>
	);
};
