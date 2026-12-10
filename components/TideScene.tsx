"use client";
// 登入頁主視覺：夜晚的潮汐，一個火柴人站在岸邊看海。
// 每次打開，浪的高度、節奏、天色都不一樣；偶爾一條魚跳出水面帶出一筆資金紀錄，出金時會有一道大浪拍上來。
import { useEffect, useRef, useState } from "react";

export type TideRec = { date: string; company: string; type: string; usd: number };
type Pop = { id: number; x: number; y: number; r: TideRec; big: boolean };

const PALETTES = [
  { name: "深夜", sky: ["#04060b", "#0b1220", "#18233a"], sea: ["#0c1626", "#0f1d33", "#14263f", "#1b3150"], glow: "#cfe0ff", moon: true },
  { name: "黎明前", sky: ["#070a12", "#141b2e", "#2a2c45"], sea: ["#0d1424", "#121b30", "#18233b", "#202d48"], glow: "#ffe3c4", moon: false },
  { name: "霧夜", sky: ["#08090c", "#14171d", "#22262e"], sea: ["#101318", "#151920", "#1b2029", "#232a35"], glow: "#e8edf5", moon: true },
];
const usd = (v: number) => (v < 0 ? "−" : "+") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");

export default function TideScene({ records }: { records: TideRec[] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const P = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    // 每次不同的浪：每層由三個正弦波疊成
    const layers = [0, 1, 2, 3].map((k) => ({
      base: 0.7 + k * 0.07,
      waves: [0, 1, 2].map(() => ({ a: rnd(4, 14) * (1 + k * 0.35), f: rnd(0.002, 0.009), s: rnd(0.25, 0.9) * (k % 2 ? -1 : 1), p: rnd(0, 6.28) })),
    }));
    const stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.3, 1.3), t: rnd(0, 6.28) }));
    const exams = records.filter((r) => r.usd < 0), wins = records.filter((r) => r.usd > 0);
    let W = 0, H = 0, raf = 0, t0 = performance.now(), id = 0;
    let surge = 0; // 大浪的強度（出金時拍上來）
    type Fish = { x: number; start: number; dur: number; h: number; dir: number; rec: TideRec; shown: boolean };
    const fish: Fish[] = [];
    const resize = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const yAt = (k: number, x: number, t: number) => {
      const L = layers[k];
      let y = H * L.base;
      for (const w of L.waves) y += w.a * Math.sin(x * w.f + t * w.s + w.p);
      // 出金大浪：從右邊推上來的一道高峰
      if (surge > 0 && k >= 2) { const cx = W * (1.05 - (1 - surge) * 0.9); y -= surge * 90 * Math.exp(-(((x - cx) / (W * 0.12)) ** 2)); }
      return y;
    };
    const stick = (t: number) => {
      // 岸邊的石頭與火柴人（左下），面向大海
      const gx = W * 0.14, gy = H * 0.72;
      ctx.fillStyle = "#05070b";
      ctx.beginPath(); ctx.moveTo(0, gy + 18); ctx.quadraticCurveTo(gx - 40, gy - 6, gx + 34, gy + 4); ctx.quadraticCurveTo(gx + 70, gy + 12, gx + 90, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      const s = Math.max(1, Math.min(1.7, H / 560));
      const fx = gx + 6, fy = gy - 2;
      const sway = Math.sin(t * 0.6) * 1.2;
      ctx.save();
      ctx.strokeStyle = P.glow; ctx.lineWidth = 3.2 * s; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.shadowColor = P.glow; ctx.shadowBlur = 14;
      const head = { x: fx + sway * 0.4, y: fy - 74 * s };
      ctx.beginPath(); ctx.arc(head.x, head.y, 9 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(head.x, head.y + 9 * s); ctx.lineTo(fx, fy - 30 * s);            // 身體
      ctx.moveTo(fx, fy - 30 * s); ctx.lineTo(fx - 9 * s, fy);                      // 左腳
      ctx.moveTo(fx, fy - 30 * s); ctx.lineTo(fx + 8 * s, fy);                      // 右腳
      ctx.moveTo(fx + sway * 0.3, fy - 55 * s); ctx.lineTo(fx - 7 * s, fy - 34 * s); // 手垂著
      ctx.moveTo(fx + sway * 0.3, fy - 55 * s); ctx.lineTo(fx + 9 * s, fy - 35 * s);
      ctx.stroke();
      ctx.restore();
    };
    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      // 天空
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.sky[0]); g.addColorStop(0.5, P.sky[1]); g.addColorStop(1, P.sky[2]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const st of stars) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.8 + st.t); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, 6.28); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (P.moon) {
        const mx = W * 0.78, my = H * 0.2;
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, 120); mg.addColorStop(0, "rgba(230,238,255,.35)"); mg.addColorStop(1, "rgba(230,238,255,0)");
        ctx.fillStyle = mg; ctx.fillRect(mx - 120, my - 120, 240, 240);
        ctx.fillStyle = "#e9eefc"; ctx.beginPath(); ctx.arc(mx, my, 22, 0, 6.28); ctx.fill();
        // 月光倒影
        ctx.globalAlpha = 0.18; ctx.fillStyle = "#dfe8ff";
        for (let i = 0; i < 14; i++) { const yy = H * 0.72 + i * 12; const w = 40 + Math.sin(t * 1.4 + i) * 18 + i * 4; ctx.fillRect(mx - w / 2, yy, w, 2); }
        ctx.globalAlpha = 1;
      }
      // 魚：從水面跳出的弧線
      for (const f of fish) {
        const p = (t - f.start) / f.dur;
        if (p < 0 || p > 1) continue;
        const x = f.x + f.dir * p * 70, y = yAt(1, f.x, t) - Math.sin(p * Math.PI) * f.h;
        const ang = Math.atan2(-Math.cos(p * Math.PI) * f.h * Math.PI, f.dir * 70);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang * f.dir); if (f.dir < 0) ctx.scale(-1, 1);
        ctx.fillStyle = P.glow; ctx.shadowColor = P.glow; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.2, 0, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-17, -6); ctx.lineTo(-17, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (!f.shown && p > 0.45) { f.shown = true; const pid = ++id; setPops((ps) => [...ps.slice(-2), { id: pid, x: x / W, y: (y - 18) / H, r: f.rec, big: false }]); setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 3600); }
      }
      // 海浪（由遠到近）
      for (let k = 0; k < layers.length; k++) {
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, yAt(k, x, t));
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = P.sea[k]; ctx.fill();
        ctx.strokeStyle = `rgba(220,232,255,${0.06 + k * 0.035 + surge * 0.12})`; ctx.lineWidth = 1;
        ctx.beginPath(); for (let x = 0; x <= W + 8; x += 8) { const y = yAt(k, x, t); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      }
      // 浪花（大浪時）
      if (surge > 0.05) {
        const cx = W * (1.05 - (1 - surge) * 0.9);
        ctx.fillStyle = `rgba(235,242,255,${surge * 0.7})`;
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI; const r = 30 + (i % 5) * 9; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r - 10, yAt(3, cx, t) - Math.sin(a) * r * 0.6 * surge, 1.8 + (i % 3), 0, 6.28); ctx.fill(); }
      }
      stick(t);
      surge = Math.max(0, surge - 0.004);
      raf = requestAnimationFrame(draw);
    };
    // 每 3.5～6 秒一條魚帶出一筆考試紀錄；每 3 次換成一道出金大浪
    let n = 0;
    const spawn = () => {
      n++;
      const t = (performance.now() - t0) / 1000;
      if (n % 3 === 0 && wins.length) {
        surge = 1;
        const r = wins[Math.floor(Math.random() * wins.length)];
        const pid = ++id;
        setTimeout(() => { setPops((ps) => [...ps.slice(-2), { id: pid, x: 0.8, y: 0.56, r, big: true }]); setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 4200); }, 700);
      } else if (exams.length) {
        fish.push({ x: Math.random() < 0.7 ? rnd(W * 0.7, W * 0.93) : rnd(W * 0.24, W * 0.3), start: t, dur: rnd(1.6, 2.2), h: rnd(H * 0.12, H * 0.2), dir: Math.random() < 0.5 ? -1 : 1, rec: exams[Math.floor(Math.random() * exams.length)], shown: false });
        if (fish.length > 6) fish.shift();
      }
      timer = setTimeout(spawn, rnd(3500, 6000));
    };
    let timer = setTimeout(spawn, 1800);
    if (reduce) { draw(performance.now()); cancelAnimationFrame(raf); } else raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); };
  }, [records]);
  return (
    <div className="tidescene" aria-hidden="true">
      <canvas ref={cv} />
      {pops.map((p) => (
        <div key={p.id} className={"tide-pop" + (p.big ? " big" : "")} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
          <small>{p.r.date.slice(5).replace("-", "/")} · {p.r.company}</small>
          <b className={p.r.usd < 0 ? "neg" : "pos"}>{p.big ? "出金 " : p.r.type + " "}{usd(p.r.usd)}</b>
        </div>
      ))}
    </div>
  );
}
