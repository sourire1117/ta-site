"use client";
// 潮汐主視覺：一個火柴人坐在岸邊的石頭上釣魚。
// 每次打開，浪的高度、節奏、天色都不一樣。
// 魚跳出水面＝一筆考試花費，火柴人會懊惱（抱頭）；大浪拍上來＝出金，火柴人把魚釣上來、舉手歡呼；
// 浪打上岸把火柴人淋濕＝一筆重置費（或其他花費）；流星劃過（白天是小鳥飛過）＝一句交易名言或一筆出金。
// 紀錄都從帳本資料來（沒登入時是示範資料）。
// mode="hero"：登入頁滿版；mode="bg"：全站背景（海在畫面下方、比較安靜）。
// 淺色模式是清晨的海，深色模式是夜晚的海，會跟著設定即時切換。
import { useEffect, useRef, useState } from "react";

export type TideRec = { date: string; company: string; type: string; usd: number };
type Pop = { id: number; x: number; y: number; r?: TideRec; q?: [string, string]; big: boolean };
// 流星帶來的交易名言
const SAYINGS: [string, string][] = [
  ["好交易的三個要素：停損、停損、還是停損。", "艾德・斯科塔"],
  ["第一條，不要賠錢；第二條，別忘了第一條。", "華倫・巴菲特"],
  ["別只想著賺錢，先保護好手上的。", "保羅・都鐸・瓊斯"],
  ["讓我賺大錢的不是想法，而是坐得住。", "傑西・李佛摩"],
  ["籌碼輸光了，就再也沒有下注的機會。", "賴瑞・海特"],
  ["每一筆交易的結果，都是不確定的。", "馬克・道格拉斯"],
  ["計畫你的交易，交易你的計畫。", "交易格言"],
  ["空手，也是一種部位。", "交易格言"],
];
type Pal = { sky: string[]; sea: string[]; ink: string; glow: number; orb: "moon" | "sun"; stars: boolean; foam: string; line: string; rock: string };

const DARK: Pal[] = [
  { sky: ["#04060b", "#0b1220", "#18233a"], sea: ["#0c1626", "#0f1d33", "#14263f", "#1b3150"], ink: "#cfe0ff", glow: 14, orb: "moon", stars: true, foam: "235,242,255", line: "220,232,255", rock: "#05070b" },
  { sky: ["#070a12", "#141b2e", "#2a2c45"], sea: ["#0d1424", "#121b30", "#18233b", "#202d48"], ink: "#ffe9d2", glow: 14, orb: "moon", stars: true, foam: "255,240,225", line: "255,236,220", rock: "#06070c" },
  { sky: ["#08090c", "#14171d", "#22262e"], sea: ["#101318", "#151920", "#1b2029", "#232a35"], ink: "#e8edf5", glow: 12, orb: "moon", stars: true, foam: "235,240,248", line: "225,232,245", rock: "#050608" },
];
const LIGHT: Pal[] = [
  { sky: ["#cfe3f4", "#e4eff7", "#f5f8f7"], sea: ["#bcd2e4", "#a9c4da", "#94b4cd", "#7fa2bf"], ink: "#1b222d", glow: 0, orb: "sun", stars: false, foam: "255,255,255", line: "255,255,255", rock: "#2a313c" },
  { sky: ["#d6e6f3", "#eaf1f6", "#faf7f0"], sea: ["#c3d5e3", "#b0c6d8", "#9bb6cc", "#86a5bf"], ink: "#22262d", glow: 0, orb: "sun", stars: false, foam: "255,255,255", line: "255,255,255", rock: "#2d3138" },
  { sky: ["#c8def2", "#e0ecf6", "#f3f7f9"], sea: ["#b6cde1", "#a2bfd7", "#8cafca", "#779dbb"], ink: "#181c22", glow: 0, orb: "sun", stars: false, foam: "255,255,255", line: "255,255,255", rock: "#262b33" },
];
const usd = (v: number) => (v < 0 ? "−" : "+") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");

export default function TideScene({ records, mode = "hero" }: { records: TideRec[]; mode?: "hero" | "bg" }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bg = mode === "bg";
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = Math.floor(Math.random() * 3);
    const isDark = () => document.documentElement.dataset.theme === "dark";
    let P: Pal = (isDark() ? DARK : LIGHT)[pick];
    const mo = new MutationObserver(() => { P = (isDark() ? DARK : LIGHT)[pick]; });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const top = bg ? 0.8 : 0.7, gapK = bg ? 0.05 : 0.07, ampK = bg ? 0.6 : 1;
    const layers = [0, 1, 2, 3].map((k) => ({
      base: top + k * gapK,
      waves: [0, 1, 2].map(() => ({ a: rnd(4, 14) * (1 + k * 0.35) * ampK, f: rnd(0.002, 0.009), s: rnd(0.25, 0.9) * (k % 2 ? -1 : 1), p: rnd(0, 6.28) })),
    }));
    const stars = Array.from({ length: bg ? 70 : 110 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rnd(0.3, 1.3), t: rnd(0, 6.28) }));
    const birds = Array.from({ length: 3 }, () => ({ x: Math.random(), y: rnd(0.12, 0.3), s: rnd(0.006, 0.012), p: rnd(0, 6.28) }));
    const exams = records.filter((r) => r.usd < 0), wins = records.filter((r) => r.usd > 0);
    let W = 0, H = 0, raf = 0, id = 0, last = 0;
    const t0 = performance.now();
    let surge = 0;
    // 火柴人的動作：fish＝靜靜釣魚、sad＝懊惱抱頭、catch＝把魚釣上來歡呼
    let act: { k: "fish" | "sad" | "catch" | "wet"; at: number } = { k: "fish", at: 0 };
    let splash = 0; // 打上岸的浪花（淋濕火柴人）
    let meteor: { at: number; x: number; y: number } | null = null; // 流星
    const resets = records.filter((r) => r.type === "重置費");
    type Fish = { x: number; start: number; dur: number; h: number; dir: number; rec: TideRec; shown: boolean };
    const fish: Fish[] = [];
    const resize = () => {
      const d = Math.min(bg ? 1.5 : 2, devicePixelRatio || 1);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const yAt = (k: number, x: number, t: number) => {
      const L = layers[k];
      let y = H * L.base;
      for (const w of L.waves) y += w.a * Math.sin(x * w.f + t * w.s + w.p);
      if (surge > 0 && k >= 2) { const cx = W * (1.05 - (1 - surge) * 0.9); y -= surge * (bg ? 60 : 90) * Math.exp(-(((x - cx) / (W * 0.12)) ** 2)); }
      return y;
    };
    const stick = (t: number) => {
      const gx = W * (bg ? 0.07 : 0.14), gy = H * (top + 0.02);
      // 石頭
      ctx.fillStyle = isDark() ? P.rock : P.rock;
      ctx.beginPath(); ctx.moveTo(0, gy + 18); ctx.quadraticCurveTo(gx - 40, gy - 6, gx + 34, gy + 4); ctx.quadraticCurveTo(gx + 70, gy + 12, gx + 90, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      const s = bg ? Math.max(0.8, Math.min(1.2, H / 800)) : Math.max(1, Math.min(1.6, H / 600));
      const since = t - act.at;
      if (act.k !== "fish" && since > (act.k === "catch" ? 3.4 : act.k === "wet" ? 3.2 : 2.6)) act = { k: "fish", at: t };
      const k = act.k;
      // 坐在石頭邊緣，腳垂下來
      const hipX = gx + 24, hipY = gy - 2;
      const breathe = Math.sin(t * 1.2) * 0.8;
      const sadBob = k === "sad" ? Math.sin(since * 9) * 1.5 * Math.max(0, 1 - since / 2.6) : k === "wet" ? Math.sin(since * 40) * 1.6 * Math.max(0, 1 - since / 1.6) : 0; // 淋濕時甩頭
      const jump = k === "catch" ? Math.max(0, Math.sin(Math.min(since, 1.2) * Math.PI / 1.2)) * 8 * s : 0;
      const lean = k === "sad" ? 10 * s : k === "catch" ? -4 * s : 2 * s;
      const neck = { x: hipX + lean * 0.6, y: hipY - 34 * s + breathe - jump };
      const head = { x: neck.x + lean * 0.5 + sadBob, y: neck.y - 11 * s + (k === "sad" ? 4 * s : 0) };
      ctx.save();
      ctx.strokeStyle = P.ink; ctx.lineWidth = 3 * s; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
      // 頭與身體
      ctx.beginPath(); ctx.arc(head.x, head.y, 8.5 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(neck.x, neck.y); ctx.lineTo(hipX, hipY - jump);
      // 腳：坐姿，膝蓋向前、小腿垂下石頭邊
      const knee = { x: hipX + 16 * s, y: hipY - 2 * s - jump };
      const swing = Math.sin(t * 1.6) * 3 * s;
      ctx.moveTo(hipX, hipY - jump); ctx.lineTo(knee.x, knee.y); ctx.lineTo(knee.x + 2 * s + swing, knee.y + 18 * s);
      ctx.moveTo(hipX, hipY - jump); ctx.lineTo(knee.x - 3 * s, knee.y + 1 * s); ctx.lineTo(knee.x - 1 * s - swing, knee.y + 19 * s);
      const sh = { x: neck.x + 1 * s, y: neck.y + 6 * s };
      // 釣竿根部（手的位置）與竿尖
      let hand = { x: sh.x + 14 * s, y: sh.y + 10 * s };
      let tip = { x: hand.x + 70 * s, y: hand.y - 46 * s };
      if (k === "fish") {
        const nib = Math.sin(t * 2.3) * 2 * s; tip = { x: tip.x, y: tip.y + nib };
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(hand.x, hand.y);
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(hand.x - 2 * s, hand.y + 3 * s);
      } else if (k === "sad") {
        // 一手抱頭、一手還握著竿子（竿子垂下）
        tip = { x: hand.x + 62 * s, y: hand.y + 8 * s };
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - 6 * s, sh.y - 6 * s); ctx.lineTo(head.x - 4 * s, head.y - 6 * s);
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(hand.x, hand.y);
      } else {
        // 釣到了：雙手高舉竿子
        hand = { x: sh.x + 4 * s, y: sh.y - 22 * s };
        tip = { x: hand.x + 50 * s, y: hand.y - 64 * s };
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(hand.x, hand.y);
        ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - 12 * s, sh.y - 24 * s);
      }
      ctx.stroke();
      // 釣竿
      ctx.lineWidth = 2 * s; ctx.shadowBlur = P.glow * 0.6;
      ctx.beginPath(); ctx.moveTo(hand.x - 6 * s, hand.y + 4 * s);
      if (k === "catch") ctx.quadraticCurveTo(hand.x + 36 * s, hand.y - 60 * s, tip.x, tip.y); // 竿子被魚拉彎
      else ctx.lineTo(tip.x, tip.y);
      ctx.stroke();
      // 釣線
      ctx.lineWidth = 1; ctx.globalAlpha = 0.75; ctx.shadowBlur = 0;
      if (k === "catch") {
        const sw = Math.sin(since * 6) * 10 * s;
        const fy = tip.y + 34 * s, fxp = tip.x + sw;
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(fxp, fy); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = P.ink; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
        ctx.save(); ctx.translate(fxp, fy + 10 * s); ctx.rotate(Math.PI / 2 + Math.sin(since * 8) * 0.4);
        ctx.beginPath(); ctx.ellipse(0, 0, 12 * s, 4.6 * s, 0, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(-18 * s, -6 * s); ctx.lineTo(-18 * s, 6 * s); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else {
        const wx = tip.x + 26 * s, wy = yAt(0, tip.x + 26 * s, t);
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo(tip.x + 18 * s, (tip.y + wy) / 2 + 14 * s, wx, wy); ctx.stroke();
        ctx.globalAlpha = 0.9; ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(wx, wy - 1, 1.8 * s, 0, 6.28); ctx.fill(); // 浮標
      }
      ctx.restore();
      // 淋濕：頭上和竿子滴水、身上的水珠
      if (k === "wet") {
        ctx.save(); ctx.fillStyle = isDark() ? "rgba(190,215,255,.9)" : "rgba(60,110,170,.75)";
        for (let i = 0; i < 9; i++) {
          const ph = (since * 1.4 + i * 0.37) % 1;
          const dx = head.x + (i - 4) * 3.2 * s, dy = head.y + 6 * s + ph * 46 * s;
          ctx.globalAlpha = Math.max(0, 1 - since / 3.2) * (1 - ph);
          ctx.beginPath(); ctx.ellipse(dx, dy, 1.3 * s, 2.4 * s, 0, 0, 6.28); ctx.fill();
        }
        ctx.globalAlpha = Math.max(0, 1 - since / 2.4); ctx.fillStyle = P.ink;
        ctx.font = `${12 * s}px "Noto Sans TC", sans-serif`; ctx.fillText("全濕了…", head.x + 12 * s, head.y - 14 * s - since * 5);
        ctx.restore();
      }
      // 懊惱時頭上冒出的小字
      if (k === "sad" && since < 2.2) {
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - since / 2.2); ctx.fillStyle = P.ink;
        ctx.font = `${12 * s}px "Noto Sans TC", sans-serif`; ctx.fillText("唉…", head.x + 10 * s, head.y - 14 * s - since * 6);
        ctx.restore();
      }
    };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (bg && now - last < 33) return; // 背景模式約 30fps，省電
      last = now;
      const t = (now - t0) / 1000;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.sky[0]); g.addColorStop(0.55, P.sky[1]); g.addColorStop(1, P.sky[2]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (P.stars) for (const st of stars) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.8 + st.t); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, 6.28); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (meteor) {
        const p = (t - meteor.at) / 1.1;
        if (p > 1) meteor = null;
        else if (!isDark()) {
          // 白天：一隻小鳥飛過來，叼著紙條帶來名言
          const hx = meteor.x - p * W * 0.28, hy = meteor.y + p * H * 0.16 + Math.sin(p * 12) * 3;
          const w = 13 + Math.sin(t * 14) * 5;
          ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(hx - w, hy - 2); ctx.quadraticCurveTo(hx - w / 2, hy - 9, hx, hy); ctx.quadraticCurveTo(hx + w / 2, hy - 9, hx + w, hy - 2); ctx.stroke();
          ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "rgba(30,36,46,.5)"; ctx.lineWidth = 1;
          ctx.fillRect(hx - 5, hy + 4, 10, 7); ctx.strokeRect(hx - 5, hy + 4, 10, 7);
        } else {
          const hx = meteor.x - p * W * 0.28, hy = meteor.y + p * H * 0.16;
          const gr = ctx.createLinearGradient(hx, hy, hx + 120, hy - 68);
          const col = isDark() ? "255,255,255" : "255,214,140";
          gr.addColorStop(0, `rgba(${col},${0.95 * (1 - p * 0.6)})`); gr.addColorStop(1, `rgba(${col},0)`);
          ctx.strokeStyle = gr; ctx.lineWidth = 2.2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 120, hy - 68); ctx.stroke();
          ctx.fillStyle = `rgba(${col},1)`; ctx.shadowColor = `rgba(${col},1)`; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
        }
      }
      const mx = W * 0.8, my = H * (bg ? 0.16 : 0.2);
      if (P.orb === "moon") {
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, 120); mg.addColorStop(0, "rgba(230,238,255,.33)"); mg.addColorStop(1, "rgba(230,238,255,0)");
        ctx.fillStyle = mg; ctx.fillRect(mx - 120, my - 120, 240, 240);
        ctx.fillStyle = "#e9eefc"; ctx.beginPath(); ctx.arc(mx, my, 22, 0, 6.28); ctx.fill();
      } else {
        const sg = ctx.createRadialGradient(mx, my, 0, mx, my, 180); sg.addColorStop(0, "rgba(255,238,205,.75)"); sg.addColorStop(1, "rgba(255,238,205,0)");
        ctx.fillStyle = sg; ctx.fillRect(mx - 180, my - 180, 360, 360);
        ctx.fillStyle = "#fff4dc"; ctx.beginPath(); ctx.arc(mx, my, 26, 0, 6.28); ctx.fill();
        ctx.strokeStyle = "rgba(40,48,60,.45)"; ctx.lineWidth = 1.3;
        for (const b of birds) { const bx = ((b.x + t * b.s * 0.1) % 1.1) * W, by = b.y * H + Math.sin(t + b.p) * 4, w = 7 + Math.sin(t * 4 + b.p) * 2;
          ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.quadraticCurveTo(bx - w / 2, by - 4, bx, by); ctx.quadraticCurveTo(bx + w / 2, by - 4, bx + w, by); ctx.stroke(); }
      }
      ctx.globalAlpha = P.orb === "moon" ? 0.18 : 0.35; ctx.fillStyle = P.orb === "moon" ? "#dfe8ff" : "#fff7e6";
      for (let i = 0; i < 12; i++) { const yy = H * top + 8 + i * 11; const w = 40 + Math.sin(t * 1.4 + i) * 18 + i * 4; ctx.fillRect(mx - w / 2, yy, w, 2); }
      ctx.globalAlpha = 1;
      for (const f of fish) {
        const p = (t - f.start) / f.dur;
        if (p < 0 || p > 1) continue;
        const x = f.x + f.dir * p * 70, y = yAt(1, f.x, t) - Math.sin(p * Math.PI) * f.h;
        const ang = Math.atan2(-Math.cos(p * Math.PI) * f.h * Math.PI, f.dir * 70);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang * f.dir); if (f.dir < 0) ctx.scale(-1, 1);
        ctx.fillStyle = P.ink; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow ? 10 : 0;
        ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.2, 0, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-17, -6); ctx.lineTo(-17, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (!f.shown && p > 0.45) {
          f.shown = true; act = { k: "sad", at: t }; // 魚跑了＝又花了一筆考試費，火柴人懊惱
          const pid = ++id; setPops((ps) => [...ps.slice(-2), { id: pid, x: x / W, y: (y - 18) / H, r: f.rec, big: false }]); setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 3600);
        }
      }
      for (let k = 0; k < layers.length; k++) {
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, yAt(k, x, t));
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = P.sea[k]; ctx.fill();
        ctx.strokeStyle = `rgba(${P.line},${0.08 + k * 0.05 + surge * 0.15})`; ctx.lineWidth = 1;
        ctx.beginPath(); for (let x = 0; x <= W + 8; x += 8) { const y = yAt(k, x, t); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      }
      if (surge > 0.05) {
        const cx = W * (1.05 - (1 - surge) * 0.9);
        ctx.fillStyle = `rgba(${P.foam},${surge * 0.8})`;
        for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI; const r = 30 + (i % 5) * 9; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r - 10, yAt(3, cx, t) - Math.sin(a) * r * 0.6 * surge, 1.8 + (i % 3), 0, 6.28); ctx.fill(); }
      }
      if (splash > 0.02) {
        // 浪打上石頭：一道白色浪花往左上噴，落在火柴人身上
        const sx = W * (bg ? 0.07 : 0.14) + 60, sy = H * (top + 0.02);
        const ph = 1 - splash;
        ctx.save(); ctx.fillStyle = `rgba(${P.foam},${Math.min(1, splash * 1.4) * (isDark() ? 0.85 : 0.95)})`;
        if (!isDark()) { ctx.strokeStyle = "rgba(120,150,185,.45)"; ctx.lineWidth = 0.8; }
        for (let i = 0; i < 46; i++) {
          const a = Math.PI * (0.55 + (i / 46) * 0.4), v = 70 + (i % 7) * 18;
          const px = sx + Math.cos(a) * v * ph * 1.4, py = sy - Math.sin(a) * v * ph * 1.6 + 120 * ph * ph;
          ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 4), 0, 6.28); ctx.fill(); if (!isDark()) ctx.stroke();
        }
        ctx.restore();
      }
      stick(t);
      splash = Math.max(0, splash - 0.012);
      surge = Math.max(0, surge - (bg ? 0.008 : 0.004));
    };
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const spawn = () => {
      n++;
      const t = (performance.now() - t0) / 1000;
      if (!document.hidden) {
        if (n % 4 === 0) {
          // 流星劃過：帶來一句交易名言（偶爾是一筆出金）
          const mxs = rnd(W * 0.55, W * 0.95), mys = rnd(H * 0.06, H * 0.2);
          meteor = { at: t, x: mxs, y: mys };
          const lx = Math.min(0.82, Math.max(0.3, (mxs - W * 0.28) / W)), ly = (mys + H * 0.16) / H + 0.02;
          const pid = ++id;
          const r = wins.length && Math.random() < 0.3 ? wins[Math.floor(Math.random() * wins.length)] : undefined;
          const q = r ? undefined : SAYINGS[Math.floor(Math.random() * SAYINGS.length)];
          setTimeout(() => { setPops((ps) => [...ps.slice(-2), { id: pid, x: lx, y: ly + 0.08, r, q, big: false }]); setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== pid)), 5200); }, 1000);
        } else if (n % 5 === 0 && (resets.length || exams.length)) {
          // 浪打上岸淋濕火柴人：帶出一筆重置費（沒有就用其他花費）
          splash = 1;
          const pool = resets.length ? resets : exams;
          const r = pool[Math.floor(Math.random() * pool.length)];
          const pid = ++id;
          setTimeout(() => { act = { k: "wet", at: (performance.now() - t0) / 1000 }; setPops((ps) => [...ps.slice(-2), { id: pid, x: bg ? 0.14 : 0.24, y: top - 0.22, r, big: false }]); setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 3600); }, 450);
        } else if (n % 3 === 0 && wins.length) {
          surge = 1; act = { k: "catch", at: t }; // 出金：大浪拍上來，火柴人釣到魚
          const r = wins[Math.floor(Math.random() * wins.length)];
          const pid = ++id;
          setTimeout(() => { setPops((ps) => [...ps.slice(-2), { id: pid, x: 0.82, y: top - 0.04, r, big: true }]); setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 4200); }, 700);
        } else if (exams.length) {
          fish.push({ x: rnd(W * 0.62, W * 0.93), start: t, dur: rnd(1.6, 2.2), h: rnd(H * (bg ? 0.06 : 0.12), H * (bg ? 0.1 : 0.2)), dir: Math.random() < 0.5 ? -1 : 1, rec: exams[Math.floor(Math.random() * exams.length)], shown: false });
          if (fish.length > 6) fish.shift();
        }
      }
      timer = setTimeout(spawn, rnd(bg ? 6000 : 3500, bg ? 10000 : 6000));
    };
    timer = setTimeout(spawn, bg ? 3500 : 1800);
    if (reduce) { requestAnimationFrame((n0) => { draw(n0); cancelAnimationFrame(raf); }); } else raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); mo.disconnect(); };
  }, [records, mode]);
  return (
    <div className={"tidescene" + (mode === "bg" ? " is-bg" : "")} aria-hidden="true">
      <canvas ref={cv} />
      {pops.map((p) => (
        <div key={p.id} className={"tide-pop" + (p.big ? " big" : "") + (p.q ? " quote" : "")} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
          {p.q ? <><span>{p.q[0]}</span><small>— {p.q[1]}</small></> : p.r ? <>
            <small>{p.r.date.slice(5).replace("-", "/")} · {p.r.company}</small>
            <b className={p.r.usd < 0 ? "neg" : "pos"}>{p.big || p.r.usd > 0 ? "出金 " : p.r.type + " "}{usd(p.r.usd)}</b>
          </> : null}
        </div>
      ))}
    </div>
  );
}
