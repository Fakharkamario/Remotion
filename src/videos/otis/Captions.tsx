// Word-by-word captions: 1-3 spoken words per card from words.json, white heavy rounded sans with a black outline.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import "@fontsource/poppins/800.css";
import { W, FPS } from "./story";
const MAXC = 15;
type Card = { a: number; b: number; text: string };
export const CARDS: Card[] = (() => {
  const g: { p: number; ws: typeof W }[] = [];
  for (const w of W) {
    const l = g[g.length - 1], pw = l?.ws[l.ws.length - 1];
    const fits = l && l.p === w.p && l.ws.length < 3 && !/[.,!?:]$/.test(pw.w) && w.s - pw.e < 0.28 && (l.ws.map((x) => x.w).join(" ") + " " + w.w).length <= MAXC;
    if (fits) l.ws.push(w); else g.push({ p: w.p, ws: [w] });
  }
  return g.map((c, i) => { const a = Math.round(c.ws[0].s * FPS), e = Math.round(c.ws[c.ws.length - 1].e * FPS), nx = g[i + 1] ? Math.round(g[i + 1].ws[0].s * FPS) : Infinity; return { a, b: Math.min(nx, e + 8), text: c.ws.map((x) => x.w).join(" ").replace(/[.,:]+$/, "") }; });
})();
export const Captions: React.FC<{ f: number }> = ({ f }) => {
  const [h] = useState(() => delayRender("caption font"));
  useEffect(() => { document.fonts.load("800 92px Poppins").then(() => continueRender(h)); }, [h]);
  const c = CARDS.find((x) => f >= x.a && f < x.b); if (!c) return null;
  const n = f - c.a, k = [0.82, 1.07, 1.02][n] ?? 1;
  const st: React.CSSProperties = { fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: c.text.length > 13 ? 84 : 92, lineHeight: 1.05, letterSpacing: -1, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill><div style={{ position: "absolute", left: 0, right: 0, top: 1344, transform: `translateY(-50%) scale(${k})`, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative" }}>
        <div style={{ ...st, color: "#000", WebkitTextStroke: "18px #000", strokeLinejoin: "round", filter: "drop-shadow(0 8px 8px rgba(0,0,0,0.45))" } as React.CSSProperties}>{c.text}</div>
        <div style={{ ...st, color: "#fff", position: "absolute", left: 0, top: 0 }}>{c.text}</div>
      </div></div></AbsoluteFill>
  );
};
