"use client";
// 潮汐主視覺：一個火柴人坐在岸邊的石頭上釣魚。
// 每次打開，浪的高度、節奏、天色都不一樣。
// 魚跳出水面＝一筆考試花費，火柴人會懊惱（抱頭）；大浪拍上來＝出金，火柴人把魚釣上來、舉手歡呼；
// 浪打上岸把火柴人淋濕＝一筆重置費（或其他花費）；流星劃過（白天是小鳥飛過）＝一句交易名言或一筆出金。
// 紀錄都從帳本資料來（沒登入時是示範資料）。
// mode="hero"：登入頁滿版；mode="bg"：全站背景（海在畫面下方、比較安靜）。
// 淺色模式是清晨的海，深色模式是夜晚的海，會跟著設定即時切換。
import { useEffect, useRef, useState } from "react";
import ADS from "@/data/ads.json";

type Ad = { active: boolean; brand: string; text: string; code: string; badge: string; href: string };
const AD_LIST = (ADS.ads as Ad[]).filter((a) => a.active);

export type TideRec = { date: string; company: string; type: string; usd: number };
// 出金公告：TA 認證過的出金（誰在哪家出金多少）
export type TideNews = { trader: string; firm: string; usd: number; date: string };
type Pop = { id: number; x: number; y: number; r?: TideRec; q?: [string, string]; a?: TideNews; big: boolean; slang?: boolean };
// 流星帶來的交易名言
const SAYINGS: [string, string][] = [
  ["好交易的三個要素：停損、停損、還是停損", "艾德・斯科塔"],
  ["第一條，不要賠錢；第二條，別忘了第一條", "華倫・巴菲特"],
  ["別只想著賺錢，先保護好手上的", "保羅・都鐸・瓊斯"],
  ["讓我賺大錢的不是想法，而是坐得住", "傑西・李佛摩"],
  ["籌碼輸光了，就再也沒有下注的機會", "賴瑞・海特"],
  ["每一筆交易的結果，都是不確定的", "馬克・道格拉斯"],
  ["計畫你的交易，交易你的計畫", "交易格言"],
  ["空手，也是一種部位", "交易格言"],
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
// 太陽／月亮戴上墨鏡時說的交易黑話
const SLANG: string[] = [
  "你聽過哪個交易員，是因為 50 塊錢的指標成功的嗎？",
  "不設停損，就是把錢交給市場保管",
  "凹單凹到天荒地老，帳戶也跟著老",
  "盤前說要守紀律，盤中說這次不一樣",
  "加碼攤平不是策略，是許願",
  "最貴的一堂課，通常叫「等它回來」",
  "看了十個指標，最後還是憑感覺下單",
  "爆倉不可怕，可怕的是重置費",
  "別人恐懼我貪婪，我恐懼的時候也很貪婪",
  "老師說會漲，市場說你哪位",
];
const usd = (v: number) => (v < 0 ? "−" : "+") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");

export default function TideScene({ records, news = [], mode = "hero", demo = false }: { records: TideRec[]; news?: TideNews[]; mode?: "hero" | "bg"; demo?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const carryRef = useRef<HTMLDivElement>(null);
  const fallRef = useRef<HTMLDivElement>(null); // 跟著墜落的星星／隕石跑的出金字幕
  const [fall, setFall] = useState<{ a?: TideNews; q?: [string, string]; r?: TideRec } | null>(null);
  const [carry, setCarry] = useState<{ a?: TideNews; q?: [string, string]; ad?: Ad; r?: TideRec } | null>(null);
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
    let act: { k: "fish" | "sad" | "catch" | "wet" | "cast" | "fight" | "gift"; at: number } = { k: "fish", at: 0 };
    let splash = 0; // 打上岸的浪花（淋濕火柴人）
    let meteor: { at: number; x: number; y: number; dur: number; gold?: boolean } | null = null; // 信差：白天小鳥、晚上流星
    const shooting: { at: number; x: number; y: number }[] = [];
    let starfall: { at: number; x: number; y0: number; day: boolean } | null = null;
    let shades: { at: number } | null = null; // 太陽／月亮長出手、戴上墨鏡講黑話 // 晚上有人出金：一顆星星墜進海裡
    let lastShoot = 0;
    const resets = records.filter((r) => r.type === "重置費");
    type Fish = { x: number; start: number; dur: number; h: number; dir: number; rec?: TideRec; r?: TideRec; q?: [string, string]; a?: TideNews; big?: boolean; shown: boolean };
    const fish: Fish[] = [];
    const resize = () => {
      const d = Math.min(bg ? (c.clientWidth < 760 ? 1 : 1.5) : 2, devicePixelRatio || 1); // 手機背景用 1 倍解析度，省電也比較順
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    let scrollAt = -1e9;
    const onScroll = () => { scrollAt = performance.now(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    // 字盡量出現在左右兩側（避開中間的內容欄 1180px）；畫面太窄時靠邊
    // 登入頁（滿版）沒有內容會擋住，字可以出現在海面任何地方
    const side = (right: boolean) => { if (!bg) return right ? 0.45 + Math.random() * 0.45 : 0.12 + Math.random() * 0.2; const g = Math.max(0, (W - 1180) / 2); const x = g > 210 ? (right ? W - g / 2 : g / 2) : right ? W - 120 : 120; return x / W; };
    // 避免字疊在一起：記住畫面上還在的字，新的字碰到就往上挪；魚的落點也避開
    const live: { x: number; y: number; until: number }[] = [];
    const place = (x: number, y: number, ms: number) => {
      const now = performance.now();
      for (let i = live.length - 1; i >= 0; i--) if (live[i].until < now) live.splice(i, 1);
      let yy = y;
      for (let k = 0; k < 5; k++) { if (!live.some((l) => Math.abs(l.x - x) * W < 240 && Math.abs(l.y - yy) * H < 70)) break; yy -= 74 / H; }
      live.push({ x, y: yy, until: now + ms });
      return Math.max(0.04, yy);
    };
    const fishX = (spread: number, t: number) => {
      let best = side(true) * W, bestD = -1;
      for (let i = 0; i < 8; i++) {
        const x = side(true) * W + (Math.random() * 2 - 1) * spread;
        const ds = [...live.map((l) => Math.abs(l.x * W - x)), ...fish.filter((f) => t - f.start < f.dur * 1.9).map((f) => Math.abs(f.x - x))];
        const d = ds.length ? Math.min(...ds) : 9999;
        if (d > 220) return x;
        if (d > bestD) { bestD = d; best = x; }
      }
      return best;
    };
    const yAt = (k: number, x: number, t: number) => {
      const L = layers[k];
      let y = H * L.base;
      for (const w of L.waves) y += w.a * Math.sin(x * w.f + t * w.s + w.p);
      if (surge > 0 && k >= 2) { const cx = W * (1.05 - (1 - surge) * 0.9); y -= surge * (bg ? 60 : 90) * Math.exp(-(((x - cx) / (W * 0.12)) ** 2)); }
      return y;
    };
    // 火柴人的姿勢在幾個動作之間平滑過渡（不會一格跳到下一格）
    const lerp = (a: number, b: number, w: number) => a + (b - a) * w;
    const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    type Pose = { lean: number; hx: number; hy: number; tx: number; ty: number; ox: number; oy: number; headDy: number };
    const POSES: Record<string, Pose> = {
      fish: { lean: 2, hx: 14, hy: 10, tx: 84, ty: -36, ox: 12, oy: 13, headDy: 0 },
      sad: { lean: 11, hx: 14, hy: 12, tx: 76, ty: 22, ox: -4, oy: -16, headDy: 4 },
      catch: { lean: -5, hx: 5, hy: -22, tx: 54, ty: -88, ox: -13, oy: -25, headDy: -2 },
      wet: { lean: -3, hx: 13, hy: 8, tx: 70, ty: -20, ox: 6, oy: -26, headDy: -1 },
      fight: { lean: -13, hx: 8, hy: 2, tx: 74, ty: 18, ox: 14, oy: 4, headDy: 1 },
      gift: { lean: 1, hx: 17, hy: -4, tx: 70, ty: -30, ox: 15, oy: -2, headDy: 2 },
      cast: { lean: -6, hx: 6, hy: -12, tx: -26, ty: -82, ox: 8, oy: -6, headDy: -1 },
    };
    const DUR: Record<string, number> = { fight: 3.2, sad: 3.4, catch: 5.4, wet: 5.6, cast: 1.8, gift: 5.6 };
    let nextIdle = 12 + Math.random() * 6;
    let stickFree = 4; // 火柴人每個動作結束後，至少休息 10 秒才接下一個
    let catchAmt = 0, caught = false; // 這次釣到的出金金額（放進釣魚箱時顯示 +多少）
    let boxCount = 0;  // 箱子裡累積的魚 // 偶爾自己甩竿、轉頭看看
    const stick = (t: number) => {
      const gx = W * (bg ? 0.08 : 0.14), gy = H * (top - 0.035);
      // 石頭（比海面高一點，火柴人坐在石頭上、背景是天空，比較清楚）
      ctx.fillStyle = P.rock;
      ctx.beginPath(); ctx.moveTo(0, gy + 6); ctx.quadraticCurveTo(gx - 30, gy - 16, gx + 30, gy - 2); ctx.quadraticCurveTo(gx + 62, gy + 6, gx + 74, gy + 40); ctx.quadraticCurveTo(gx + 96, gy + 90, gx + 110, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      const s = bg ? Math.max(0.85, Math.min(1.25, H / 760)) : Math.max(1, Math.min(1.6, H / 600));
      let since = t - act.at;
      // 釣魚箱（火柴人後面）：釣到的魚會被放進去
      const bxX = gx - 22 * s, bxY = gy - 18 * s, bw = 26 * s, bh = 16 * s;
      const lidOpen = act.k === "catch" && since > 2.3 && since < 3.6 ? Math.min(1, (since - 2.3) / 0.3) * Math.min(1, (3.6 - since) / 0.3) : 0;
      ctx.save();
      ctx.fillStyle = isDark() ? "#2a3a55" : "#e9eef4"; ctx.strokeStyle = P.ink; ctx.lineWidth = 2 * s; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.roundRect(bxX, bxY, bw, bh, 3 * s); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e5484d"; ctx.fillRect(bxX + 2 * s, bxY + bh * 0.45, bw - 4 * s, 3 * s); // 箱子上的紅色條紋
      ctx.save(); ctx.translate(bxX, bxY); ctx.rotate(-lidOpen * 1.1);
      ctx.fillStyle = isDark() ? "#34476a" : "#f5f7fa"; ctx.beginPath(); ctx.roundRect(-1 * s, -5 * s, bw + 2 * s, 5 * s, 2 * s); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.restore();
      if (act.k === "fight" && since > DUR.fight) { act = { k: "catch", at: t }; since = 0; caught = false; } // 博弈完 → 拉上來
      if (act.k !== "fish" && since > DUR[act.k]) { if (act.k !== "cast") stickFree = t + 10; act = { k: "fish", at: t }; since = 0; nextIdle = Math.max(stickFree, t + 12 + Math.random() * 6); }
      if (act.k === "fish" && t > nextIdle && t > stickFree) { act = { k: "cast", at: t }; since = 0; }
      const k = act.k;
      // 進入動作 0.35 秒、離開前 0.45 秒做平滑過渡
      const w = k === "fish" ? 0 : k === "cast" ? Math.sin(Math.min(1, since / DUR.cast) * Math.PI) : ease(since / 0.35) * ease((DUR[k] - since) / 0.45);
      const A = POSES.fish, B = POSES[k];
      const Q = (key: keyof Pose) => lerp(A[key], B[key], w);
      const stand = k === "wet" || k === "fight" ? (k === "fight" ? ease(since / 0.4) : w) : 0; // 被浪打到：氣得站起來
      const hipX = gx + 22 - 6 * s * stand, hipY = gy - 6 - 22 * s * stand;
      const breathe = Math.sin(t * 1.3) * 1.1 * s;
      // 被浪打到：前 2.6 秒對著海破口大罵（身體往前傾、跺腳、揮拳），之後擦頭、擦身體
      const scold = k === "wet" ? ease(since / 0.5) * ease((2.6 - since) / 0.3) : 0;
      const shake = k === "wet" ? Math.sin(since * 14) * 1.8 * s * scold : k === "sad" ? Math.sin(since * 8) * 1.2 * s * w : k === "fight" ? Math.sin(since * 31) * 1.6 * s : 0;
      const jump = k === "catch" ? Math.max(0, Math.sin(Math.min(since, 1.3) * Math.PI / 1.3)) * 9 * s : 0;
      const look = k === "fish" ? Math.sin(t * 0.35) * 2.2 * s : k === "gift" && since > 1.2 && since < 4.4 ? Math.sin(since * 2.2) * 3 * s : 0; // 閒著時慢慢轉頭看海
      const lean = Q("lean") * s + (9 + Math.sin(since * 14) * 2.5) * s * scold;
      const stomp = scold * Math.max(0, Math.sin(since * 7)) * 7 * s; // 跺腳
      const neck = { x: hipX + lean * 0.6, y: hipY - 34 * s + breathe - jump };
      const head = { x: neck.x + lean * 0.5 + shake + look, y: neck.y - 11 * s + Q("headDy") * s };
      const sh = { x: neck.x + 1 * s, y: neck.y + 6 * s };
      const hand = { x: sh.x + Q("hx") * s, y: sh.y + Q("hy") * s };
      const nib = k === "fish" ? Math.sin(t * 2.3) * 2.2 * s + Math.max(0, Math.sin(t * 0.9) - 0.92) * 40 * s : 0; // 偶爾有魚輕咬
      let tip = { x: hand.x + Q("tx") * s, y: hand.y + Q("ty") * s + nib };
      if (k === "fight") { const tug = Math.sin(since * 9) * 0.5 + Math.sin(since * 23) * 0.5; tip.x += tug * 6 * s; tip.y += 10 * s + tug * 9 * s; hand.x -= Math.max(0, Math.sin(since * 4.5)) * 8 * s; hand.y += Math.sin(since * 9) * 3 * s; } // 跟魚拉扯：竿尖被往下扯、整個人往後拉
      // 被浪打到：站起來把竿子插在石頭上，一手揮拳、一手叉腰
      const planted = k === "wet" && w > 0.5;
      let rodBase = { x: hand.x - 6 * s, y: hand.y + 4 * s };
      if (planted) {
        rodBase = { x: hipX + 26 * s, y: gy - 2 };
        tip = { x: hipX + 32 * s, y: gy - 92 * s };
        if (since < 2.6) { // 罵人：拳頭朝海用力上下揮
          const pump = Math.sin(since * 14);
          hand.x = sh.x + (21 + pump * 3) * s; hand.y = sh.y - (8 + pump * 13) * s;
        } else if (since < 3.8) { // 擦頭：兩手在頭上搓
          const p = since - 2.6;
          hand.x = head.x + 3 * s + Math.cos(p * 15) * 7 * s; hand.y = head.y - 3 * s + Math.sin(p * 15) * 4 * s;
        } else { // 擦身體：手在胸口上下抹
          const p = since - 3.8;
          hand.x = sh.x + 7 * s + Math.sin(p * 12) * 2 * s; hand.y = sh.y + (11 + Math.sin(p * 12) * 10) * s;
        }
      }
      const other = { x: sh.x + Q("ox") * s + (k === "wet" ? Math.sin(since * 22) * 5 * s : 0), y: sh.y + Q("oy") * s + (k === "wet" ? -8 * s * w + Math.cos(since * 22) * 3 * s : 0) }; // 揮拳
      if (planted) {
        if (since >= 2.6 && since < 3.8) { const p = since - 2.6; other.x = head.x - 4 * s - Math.cos(p * 15) * 6 * s; other.y = head.y - 1 * s - Math.sin(p * 15) * 4 * s; } // 擦頭
        else if (since >= 3.8) { const p = since - 3.8; other.x = sh.x - 3 * s + Math.cos(p * 12) * 2 * s; other.y = sh.y + (16 - Math.sin(p * 12) * 8) * s; } // 擦手臂
        else { other.x = sh.x - 4 * s; other.y = sh.y + 22 * s; } // 叉腰
      }
      const knee = { x: hipX + lerp(16, 3, stand) * s, y: hipY - 2 * s - jump + lerp(0, 12, stand) * s };
      const swing = Math.sin(t * 1.7) * 3.5 * s;
      const drawBody = () => {
        ctx.beginPath(); ctx.arc(head.x, head.y, 8.5 * s, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(neck.x, neck.y); ctx.quadraticCurveTo(hipX + lean * 0.4, (neck.y + hipY) / 2, hipX, hipY - jump);
        ctx.moveTo(hipX, hipY - jump); ctx.lineTo(knee.x, knee.y); ctx.lineTo(knee.x + lerp(2, 4, stand) * s + swing * (1 - stand) + stomp * 0.4, knee.y + lerp(18, 16, stand) * s - stomp);
        ctx.moveTo(hipX, hipY - jump); ctx.lineTo(knee.x - lerp(3, 8, stand) * s, knee.y + 1 * s); ctx.lineTo(knee.x - lerp(1, 9, stand) * s - swing * 0.8 * (1 - stand), knee.y + lerp(19, 16, stand) * s);
        ctx.moveTo(sh.x, sh.y); ctx.quadraticCurveTo((sh.x + hand.x) / 2 - 2 * s, (sh.y + hand.y) / 2 + 3 * s, hand.x, hand.y);
        ctx.moveTo(sh.x, sh.y); ctx.quadraticCurveTo((sh.x + other.x) / 2 + 2 * s, (sh.y + other.y) / 2 + 3 * s, other.x, other.y);
        ctx.stroke();
        if (planted && since < 2.6) { ctx.save(); ctx.fillStyle = ctx.strokeStyle as string; ctx.beginPath(); ctx.arc(hand.x, hand.y, 3.4 * s, 0, 6.28); ctx.fill(); ctx.restore(); } // 拳頭
        // 漁夫帽
        ctx.beginPath(); ctx.moveTo(head.x - 13 * s, head.y - 5 * s); ctx.quadraticCurveTo(head.x, head.y - 9 * s, head.x + 13 * s, head.y - 5 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(head.x - 7 * s, head.y - 7 * s); ctx.quadraticCurveTo(head.x - 6 * s, head.y - 15 * s, head.x, head.y - 15 * s); ctx.quadraticCurveTo(head.x + 6 * s, head.y - 15 * s, head.x + 7 * s, head.y - 7 * s); ctx.stroke();
        // 釣竿
        ctx.save(); ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(rodBase.x, rodBase.y);
        const bend = k === "catch" ? 22 * s * w : k === "fight" ? (26 + Math.sin(since * 23) * 6) * s * ease(since / 0.3) : 0;
        ctx.quadraticCurveTo((rodBase.x + tip.x) / 2 - bend, (rodBase.y + tip.y) / 2 - bend * 0.4, tip.x, tip.y);
        ctx.stroke(); ctx.restore();
      };
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      // 白天先畫一圈淡白的外框，讓火柴人跟海面分開
      if (!isDark()) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 7 * s; drawBody(); }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 3 * s; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
      drawBody();
      // 釣線、浮標或釣到的魚
      ctx.lineWidth = 1; ctx.globalAlpha = 0.8; ctx.shadowBlur = 0;
      if (k === "gift") {
        // 魚自己從浮標跳上岸，火柴人接住、一臉困惑，再放進箱子
        const bx0 = tip.x + 30 * s, by0 = yAt(0, bx0, t);
        let fx = 0, fy = 0, rot = 0, show = true;
        if (since < 1.2) { const m = since / 1.2; fx = lerp(bx0, hand.x + 4 * s, m); fy = lerp(by0, hand.y - 4 * s, m) - Math.sin(m * Math.PI) * 70 * s; rot = -1.2 + m * 2.6; }
        else if (since < 3.8) { fx = hand.x + 4 * s; fy = hand.y - 4 * s; rot = Math.PI / 2 + Math.sin(since * 9) * 0.35; }
        else if (since < 4.4) { const m = (since - 3.8) / 0.6; fx = lerp(hand.x + 4 * s, bxX + bw / 2, m); fy = lerp(hand.y - 4 * s, bxY - 4 * s, m) - Math.sin(m * Math.PI) * 24 * s; rot = Math.PI / 2 + m * 3; }
        else show = false;
        if (since < 0.5) { // 起跳水花
          ctx.save(); ctx.fillStyle = isDark() ? "rgba(225,236,255,.85)" : "rgba(80,130,190,.85)";
          for (let i = 0; i < 7; i++) { const a2 = Math.PI * (0.2 + (i / 6) * 0.6), q = since / 0.5; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.arc(bx0 + Math.cos(a2) * 18 * s * q, by0 - Math.sin(a2) * 26 * s * q + 20 * s * q * q, 1.6 * s, 0, 6.28); ctx.fill(); }
          ctx.restore();
        }
        if (show) {
          ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = P.ink; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
          ctx.translate(fx, fy); ctx.rotate(rot);
          ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(11 * s, 0); ctx.quadraticCurveTo(2 * s, -7 * s, -7 * s, 0); ctx.quadraticCurveTo(2 * s, 7 * s, 11 * s, 0); ctx.moveTo(-7 * s, 0); ctx.lineTo(-14 * s, -5 * s); ctx.moveTo(-7 * s, 0); ctx.lineTo(-14 * s, 5 * s); ctx.stroke();
          ctx.restore();
        }
      }
      if (k === "catch" && since > 2.0) {
        // 把魚放進釣魚箱，箱子上浮出 +多少
        const m = Math.min(1, (since - 2.0) / 0.5);
        const fx2 = lerp(tip.x, bxX + bw / 2, m), fy2 = lerp(tip.y + 40 * s, bxY - 6 * s, m) - Math.sin(m * Math.PI) * 30 * s;
        if (since < 2.6) {
          ctx.globalAlpha = 1; ctx.fillStyle = P.ink; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
          ctx.save(); ctx.translate(fx2, fy2); ctx.rotate(Math.PI / 2 + m * 2);
          ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(12 * s, 0); ctx.quadraticCurveTo(2 * s, -8 * s, -8 * s, 0); ctx.quadraticCurveTo(2 * s, 8 * s, 12 * s, 0); ctx.moveTo(-8 * s, 0); ctx.lineTo(-15 * s, -6 * s); ctx.moveTo(-8 * s, 0); ctx.lineTo(-15 * s, 6 * s); ctx.stroke();
          ctx.restore();
        }
        if (since > 2.6) {
          if (!caught) { caught = true; boxCount++; }
          const r = Math.min(1, (since - 2.6) / 1.8);
          ctx.globalAlpha = Math.min(1, r * 5) * (1 - r); ctx.shadowBlur = 0;
          ctx.fillStyle = "#1f9e6e"; ctx.font = `700 ${19 * s}px "IBM Plex Mono", monospace`;
          const txt = `+$${Math.round(catchAmt).toLocaleString("en-US")}`;
          ctx.strokeStyle = isDark() ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.9)"; ctx.lineWidth = 4;
          ctx.strokeText(txt, bxX - 4 * s, bxY - 12 * s - r * 34 * s); ctx.fillStyle = isDark() ? "#6fe0b4" : "#1f9e6e"; ctx.fillText(txt, bxX - 4 * s, bxY - 12 * s - r * 34 * s);
        }
      } else if (k === "catch" && w > 0.3) {
        const sw = Math.sin(since * 6) * 10 * s;
        const fy = tip.y + 34 * s, fxp = tip.x + sw;
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(fxp, fy); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = P.ink; ctx.shadowColor = P.ink; ctx.shadowBlur = P.glow;
        ctx.save(); ctx.translate(fxp, fy + 10 * s); ctx.rotate(Math.PI / 2 + Math.sin(since * 8) * 0.45);
        ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(12 * s, 0); ctx.quadraticCurveTo(2 * s, -8 * s, -8 * s, 0); ctx.quadraticCurveTo(2 * s, 8 * s, 12 * s, 0); ctx.moveTo(-8 * s, 0); ctx.lineTo(-15 * s, -6 * s); ctx.moveTo(-8 * s, 0); ctx.lineTo(-15 * s, 6 * s); ctx.stroke();
        ctx.restore();
      } else if (k === "fight") {
        const wx = tip.x + (46 + Math.sin(since * 5) * 14) * s, wy = yAt(0, wx, t) + 2;
        ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(wx, wy); ctx.stroke();
        // 魚在水下掙扎：水花一直噴
        ctx.fillStyle = isDark() ? "rgba(225,236,255,.85)" : "rgba(80,130,190,.85)";
        for (let i = 0; i < 7; i++) { const ph = (since * 2.2 + i / 7) % 1; const ang = Math.PI * (0.2 + (i / 6) * 0.6); ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(wx + Math.cos(ang) * 16 * s * ph, wy - Math.sin(ang) * 22 * s * ph + 18 * s * ph * ph, 1.6 * s, 0, 6.28); ctx.fill(); }
        ctx.globalAlpha = 0.6; ctx.strokeStyle = isDark() ? "rgba(225,236,255,.6)" : "rgba(80,130,190,.6)";
        for (let i = 0; i < 2; i++) { const ph = (since * 1.6 + i * 0.5) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.ellipse(wx, wy + 1, (6 + ph * 22) * s, (2 + ph * 5) * s, 0, 0, 6.28); ctx.stroke(); }
        ctx.globalAlpha = 0.8; ctx.strokeStyle = P.ink;
      } else {
        const wx = tip.x + 30 * s, wy = yAt(0, tip.x + 30 * s, t);
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo(tip.x + 20 * s, (tip.y + wy) / 2 + 14 * s, wx, wy); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = "#e5484d"; ctx.beginPath(); ctx.arc(wx, wy - 2, 2.4 * s, 0, 6.28); ctx.fill(); // 紅色浮標
      }
      ctx.restore();
      const sinceAll = since;
      const bubble = (txt: string, life: number, from = 0) => {
        const since = sinceAll - from; if (since < 0 || since > life) return;
        ctx.save(); ctx.globalAlpha = Math.min(1, since * 4) * Math.min(1, Math.max(0, (life - since) / 0.5));
        ctx.font = `600 ${12.5 * s}px "Noto Sans TC", sans-serif`;
        const tw = ctx.measureText(txt).width, bx = head.x + 14 * s, by = head.y - 30 * s - since * 4;
        ctx.fillStyle = isDark() ? "rgba(10,14,22,.8)" : "rgba(255,255,255,.95)"; ctx.strokeStyle = isDark() ? "rgba(220,232,255,.4)" : "rgba(30,36,46,.25)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(bx, by - 13 * s, tw + 14 * s, 20 * s, 8 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = P.ink; ctx.fillText(txt, bx + 7 * s, by + 2 * s);
        ctx.restore();
      };
      if (k === "wet") {
        const drop = isDark() ? "rgba(190,215,255,.95)" : "rgba(40,100,170,.85)";
        ctx.save(); ctx.fillStyle = drop;
        // 身上一直滴水（越擦越少）
        for (let i = 0; i < 10; i++) {
          const ph = (since * 1.5 + i * 0.29) % 1;
          const dx = head.x + (i - 5) * 3 * s, dy = head.y + 4 * s + ph * 50 * s;
          ctx.globalAlpha = Math.max(0, 1 - since / 4.6) * (1 - ph);
          ctx.beginPath(); ctx.ellipse(dx, dy, 1.4 * s, 2.6 * s, 0, 0, 6.28); ctx.fill();
        }
        // 擦的時候水珠從手邊甩出去
        if (since > 2.6) for (let i = 0; i < 6; i++) {
          const ph = (since * 2.4 + i / 6) % 1, ang = -0.4 + i * 0.5;
          const ox = hand.x + Math.cos(ang) * 16 * s * ph, oy = hand.y - Math.sin(ang) * 10 * s * ph + 22 * s * ph * ph;
          ctx.globalAlpha = (1 - ph) * Math.max(0, Math.min(1, (5.4 - since) / 0.5));
          ctx.beginPath(); ctx.arc(ox, oy, 1.5 * s, 0, 6.28); ctx.fill();
        }
        ctx.restore();
        // 罵人時頭旁邊冒出生氣符號
        if (scold > 0.05) {
          ctx.save(); ctx.strokeStyle = "#e5484d"; ctx.lineWidth = 2.2 * s; ctx.lineCap = "round"; ctx.globalAlpha = scold;
          const pulse = 1 + Math.sin(since * 16) * 0.18, cx = head.x - 12 * s, cy = head.y - 14 * s;
          for (let i = 0; i < 4; i++) {
            const a = i * Math.PI / 2 + Math.PI / 4, r1 = 2.5 * s * pulse, r2 = 6.5 * s * pulse;
            ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.quadraticCurveTo(cx + Math.cos(a + 0.5) * r2, cy + Math.sin(a + 0.5) * r2, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
          }
          // 噴口水的短線（朝海）
          for (let i = 0; i < 3; i++) { const ph = (since * 3 + i / 3) % 1; ctx.globalAlpha = scold * (1 - ph); ctx.beginPath(); ctx.moveTo(head.x + (10 + ph * 10) * s, head.y + (i - 1) * 4 * s); ctx.lineTo(head.x + (14 + ph * 12) * s, head.y + (i - 1) * 5 * s); ctx.stroke(); }
          ctx.restore();
        }
        bubble("#%@&*!", 1.3);
        bubble("$#@!!💢", 1.3, 1.3);
      }
      if (k === "sad") bubble("唉…又沒上魚", 2.3);
      if (k === "gift") { bubble("？？？", 1.4, 1.3); bubble("……這是送我的？", 2.0, 2.7); }
      if (k === "fight") { bubble("有了！有了！", 1.3); bubble("嘿咻——！", 1.4, 1.25); }
      if (k === "catch") bubble(since < 2.4 ? "上魚啦！" : "鎖住獲利！", 4.2);
    };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      // 背景模式：桌機約 30fps、手機約 24fps；使用者正在滑頁面時先不重畫，讓捲動更順
      if (bg && (now - last < (W < 760 ? 42 : 33) || now - scrollAt < 160)) return;
      last = now;
      const t = (now - t0) / 1000;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, P.sky[0]); g.addColorStop(0.55, P.sky[1]); g.addColorStop(1, P.sky[2]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (P.stars) for (const st of stars) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.8 + st.t); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, 6.28); ctx.fill(); }
      ctx.globalAlpha = 1;
      // 背景的小流星（晚上，不帶字）
      if (isDark()) for (const sm of shooting) {
        const p = (t - sm.at) / 0.9; if (p < 0 || p > 1) continue;
        const hx = sm.x - p * W * 0.22, hy = sm.y + p * H * 0.12;
        const gr = ctx.createLinearGradient(hx, hy, hx + 80, hy - 44); gr.addColorStop(0, `rgba(255,255,255,${0.8 * (1 - p)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = gr; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 80, hy - 44); ctx.stroke();
      }
      if (meteor) {
        // 信差慢慢飛過（約 6 秒），字跟著一起移動
        const p = (t - meteor.at) / meteor.dur;
        const el = carryRef.current;
        if (p > 1) { meteor = null; if (el) el.style.opacity = "0"; setCarry(null); }
        else {
          const hx = meteor.x - p * (W + 120), hy = meteor.y + p * H * 0.05 + (isDark() ? 0 : Math.sin(t * 2.4) * 6); // 等速慢慢飛過整個畫面上方
          if (el) { const half = Math.min(el.offsetWidth / 2 + 8, W / 2); el.style.left = `${Math.max(half, Math.min(W - half, hx))}px`; el.style.top = `${hy + 20}px`; el.style.opacity = String(Math.min(1, p * 6, (1 - p) * 6)); }
          if (!isDark()) {
            // 白天：一隻小鳥叼著紙條飛過（出金公告是金色的鳥，後面拖著彩帶）
            const w = (meteor.gold ? 19 : 15) + Math.sin(t * 9) * 6;
            if (meteor.gold) {
              ctx.save(); ctx.strokeStyle = "rgba(217,164,65,.75)"; ctx.lineWidth = 3; ctx.lineCap = "round";
              ctx.beginPath(); for (let i = 0; i <= 12; i++) { const rx = hx + 14 + i * 9, ry = hy + 6 + Math.sin(t * 6 - i * 0.7) * 5; if (i) ctx.lineTo(rx, ry); else ctx.moveTo(rx, ry); } ctx.stroke();
              ctx.fillStyle = "#f4c95d"; for (let i = 0; i < 5; i++) { const sx2 = hx + 20 + i * 22 + Math.sin(t * 3 + i) * 4, sy2 = hy - 8 + Math.cos(t * 4 + i) * 6; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8 + i); ctx.beginPath(); ctx.arc(sx2, sy2, 1.8, 0, 6.28); ctx.fill(); }
              ctx.restore();
            }
            ctx.strokeStyle = meteor.gold ? "#c8902e" : P.ink; ctx.lineWidth = meteor.gold ? 3 : 2.4; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(hx - w, hy - 2); ctx.quadraticCurveTo(hx - w / 2, hy - 10, hx, hy); ctx.quadraticCurveTo(hx + w / 2, hy - 10, hx + w, hy - 2); ctx.stroke();
            ctx.strokeStyle = "rgba(30,36,46,.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy + 12); ctx.stroke();
          } else {
            // 晚上：一顆流星拖著長長的尾巴
            const gr = ctx.createLinearGradient(hx, hy, hx + 170, hy - 50);
            const mc = meteor.gold ? "255,214,120" : "255,255,255"; // 出金公告是金色流星
            gr.addColorStop(0, `rgba(${mc},.95)`); gr.addColorStop(1, `rgba(${mc},0)`);
            ctx.strokeStyle = gr; ctx.lineWidth = 2.4; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 170, hy - 50); ctx.stroke();
            if (meteor.gold) { // 金色流星：尾巴有閃爍的小星星
              ctx.save(); ctx.fillStyle = "#ffe39a";
              for (let i = 0; i < 9; i++) { const d = 20 + i * 18, sx2 = hx + d, sy2 = hy - d * 0.3 + Math.sin(t * 7 + i) * 5; ctx.globalAlpha = (1 - i / 9) * (0.5 + 0.5 * Math.sin(t * 10 + i * 2)); ctx.beginPath(); for (let k3 = 0; k3 < 8; k3++) { const r = k3 % 2 ? 1 : 3.2; const a = (k3 / 8) * Math.PI * 2; ctx.lineTo(sx2 + Math.cos(a) * r, sy2 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
              ctx.restore();
            }
            ctx.fillStyle = meteor.gold ? "#ffe39a" : "#fff"; ctx.shadowColor = meteor.gold ? "#ffcf5a" : "#fff"; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.arc(hx, hy, 3, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
            ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy + 14); ctx.stroke();
          }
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
      if (shades) {
        const e = t - shades.at, R = P.orb === "moon" ? 22 : 26, TOT = 7.5;
        if (e > TOT) shades = null;
        else {
          // 0～0.8 秒手長出來、0.8～1.5 秒把墨鏡戴上、最後 1 秒拿下來收手
          const grow = Math.min(1, e / 0.8), put = Math.min(1, Math.max(0, (e - 0.8) / 0.7)), off = Math.max(0, (e - (TOT - 1)) / 1);
          const arm = grow * (1 - off * 0.6);
          const gy = lerp(my + 46, my - 3, put * (1 - off)); // 墨鏡的高度：從下面拿上來
          const ink = isDark() ? "#e9eefc" : "#3a3326";
          ctx.save(); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
          for (const side of [-1, 1]) {
            const sx = mx + side * R * 0.95, sy = my + 6;
            const hx2 = lerp(sx + side * 26 * arm, mx + side * 15, put * (1 - off)), hy2 = lerp(sy + 18 * arm, gy + 2, put * (1 - off));
            const ex = (sx + hx2) / 2 + side * 14 * arm, ey = (sy + hy2) / 2 + 8 * arm;
            if (arm > 0.02) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx2, hy2); ctx.stroke(); }
          }
          // 墨鏡
          if (grow > 0.6) {
            ctx.fillStyle = "#111318"; ctx.strokeStyle = "#111318"; ctx.lineWidth = 2;
            const lw = R * 0.62, lh = R * 0.42;
            for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(mx + side * (R * 0.1) + (side < 0 ? -lw : 0), gy - lh / 2, lw, lh, [3, 3, lh / 2, lh / 2]); ctx.fill(); }
            ctx.beginPath(); ctx.moveTo(mx - R * 0.12, gy - lh * 0.25); ctx.lineTo(mx + R * 0.12, gy - lh * 0.25); ctx.stroke();
            ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.4;
            for (const side of [-1, 1]) { const lx = mx + side * (R * 0.1 + lw * 0.3) - (side < 0 ? lw * 0.4 : 0); ctx.beginPath(); ctx.moveTo(lx, gy - lh * 0.25); ctx.lineTo(lx + 5, gy - lh * 0.05); ctx.stroke(); }
            // 一抹壞笑
            if (put > 0.9 && off < 0.5) { ctx.strokeStyle = isDark() ? "#9aa6bf" : "#8a6a2c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx + 3, my + R * 0.35, R * 0.28, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
          }
          ctx.restore();
        }
      }
      ctx.globalAlpha = P.orb === "moon" ? 0.18 : 0.35; ctx.fillStyle = P.orb === "moon" ? "#dfe8ff" : "#fff7e6";
      for (let i = 0; i < 12; i++) { const yy = H * top + 8 + i * 11; const w = 40 + Math.sin(t * 1.4 + i) * 18 + i * 4; ctx.fillRect(mx - w / 2, yy, w, 2); }
      ctx.globalAlpha = 1;
      for (const f of fish) {
        const p = (t - f.start) / f.dur;
        if (p < 0 || t - f.start > f.dur + 2.8) continue;
        // 水花與漣漪：跳出水面、落回水面時各有一圈水波，跳起時帶起一道水柱
        const sc = f.big ? 1.6 : 1, x0 = f.x, x1 = f.x + f.dir * (f.big ? 170 : 120);
        const waterC = f.a ? "255,214,120" : P.line;
        const ripple = (cx: number, age: number, n = 3) => {
          if (age < 0 || age > 1) return;
          const cy = yAt(1, cx, t) + 2;
          for (let i = 0; i < n; i++) { const a2 = age - i * (n > 3 ? 0.12 : 0.16); if (a2 <= 0) continue;
            ctx.strokeStyle = `rgba(${waterC},${(isDark() ? 0.7 : 0.9) * (1 - a2)})`; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.ellipse(cx, cy, (10 + a2 * 70) * sc, (3 + a2 * 12) * sc, 0, 0, 6.28); ctx.stroke(); }
        };
        const crown = (cx: number, age: number, up: number) => {
          if (age < 0 || age > 1) return;
          const cy = yAt(1, cx, t);
          ctx.fillStyle = isDark() ? `rgba(225,236,255,${0.9 * (1 - age)})` : `rgba(80,130,190,${0.85 * (1 - age)})`;
          for (let i = 0; i < 9; i++) {
            const a2 = Math.PI * (0.15 + (i / 8) * 0.7), v = (24 + (i % 3) * 10) * sc;
            const dx = cx + Math.cos(a2) * v * age * 1.4, dy = cy - Math.sin(a2) * v * up * age * 2 + 90 * age * age * sc;
            ctx.beginPath(); ctx.ellipse(dx, dy, 1.5 * sc, 2.6 * sc, 0, 0, 6.28); ctx.fill();
          }
          // 水柱（跳出時）
          if (up > 1 && age < 0.5) { const hgt = (1 - age * 2) * 26 * sc; const g2 = ctx.createLinearGradient(cx, cy - hgt, cx, cy); g2.addColorStop(0, `rgba(${P.foam},0)`); g2.addColorStop(1, `rgba(${P.foam},${0.6 * (1 - age * 2)})`); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(cx - 6 * sc, cy); ctx.quadraticCurveTo(cx, cy - hgt * 2, cx + 6 * sc, cy); ctx.fill(); }
        };
        const e0 = t - f.start, eL = t - (f.start + f.dur); // 秒數：起跳後、落水後
        ripple(x0, e0 / 1.8); crown(x0, e0 / 0.7, 1.4);
        // 落水：一圈圈慢慢擴散的水波，加上水面亮光一閃
        ripple(x1, eL / 2.6, 5); crown(x1, eL / 0.8, 1.7); crown(x1 + f.dir * 6, (eL - 0.12) / 0.7, 1.1);
        { const la = eL / 0.8; if (la > 0 && la < 1) { const cy = yAt(1, x1, t); const g3 = ctx.createRadialGradient(x1, cy, 0, x1, cy, 40 * sc); g3.addColorStop(0, `rgba(${P.foam},${0.45 * (1 - la)})`); g3.addColorStop(1, `rgba(${P.foam},0)`); ctx.fillStyle = g3; ctx.beginPath(); ctx.ellipse(x1, cy, 40 * sc, 10 * sc, 0, 0, 6.28); ctx.fill(); } }
        if (p > 1) continue;
        // 大魚／金魚在最高點多停一下（跟字幕一樣久），小魚照一般拋物線
        const hang = f.big ? 0.4 : 1;
        const arc = (q: number) => Math.pow(Math.max(0, Math.sin(q * Math.PI)), hang);
        const D = f.big ? 170 : 120; // 跳躍的水平距離：真的往前跳出去再落下
        if ((f.x < W * 0.2 && f.dir < 0) || (f.x > W * 0.8 && f.dir > 0)) f.dir = -f.dir as 1 | -1; // 靠邊的魚往畫面內跳
        const x = f.x + f.dir * p * D, y = yAt(1, f.x + f.dir * p * D, t) - arc(p) * f.h;
        // 魚身後甩出的一串水滴
        ctx.fillStyle = isDark() ? "rgba(220,232,255,.7)" : "rgba(80,130,190,.7)";
        for (let i = 1; i <= 5; i++) { const pp = p - i * 0.035; if (pp <= 0) continue; const tx = f.x + f.dir * pp * D, ty = yAt(1, f.x + f.dir * pp * D, t) - arc(pp) * f.h + i * i * 0.8; ctx.globalAlpha = 1 - i / 6; ctx.beginPath(); ctx.arc(tx, ty, (2.2 - i * 0.3) * sc, 0, 6.28); ctx.fill(); }
        ctx.globalAlpha = 1;
        const ang = Math.atan2(-(arc(Math.min(1, p + 0.01)) - arc(Math.max(0, p - 0.01))) / 0.02 * f.h, D);
        // 只畫水面以上的部分：魚從水裡鑽出來、最後鑽回水裡
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, yAt(1, x, t) + 1); ctx.clip();
        ctx.translate(x, y); ctx.rotate(ang * f.dir); if (f.dir < 0) ctx.scale(-1, 1); if (f.big) ctx.scale(2.3, 2.3);
        const flap = Math.sin(t * 24 + f.x) * (0.25 + 0.25 * Math.abs(Math.cos(p * Math.PI))); // 甩尾巴：出水和落水時甩得最用力
        const bend = flap * 3;
        ctx.fillStyle = f.a ? "#e7b04a" : P.ink; ctx.shadowColor = f.a ? "#ffd36b" : P.ink; ctx.shadowBlur = f.a ? 16 : P.glow ? 10 : 0;
        // 魚：跟火柴人一樣用線條畫（身體一個弧形、尾巴兩條線），不畫眼睛
        ctx.shadowBlur = f.a ? 12 : P.glow ? 8 : 0;
        ctx.strokeStyle = f.a ? "#e7b04a" : P.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.quadraticCurveTo(2, -8 + bend, -8, bend * 0.6);
        ctx.quadraticCurveTo(2, 8 + bend, 12, 0);
        const tx0 = -8, ty0 = bend * 0.6, ta = flap * 1.1;
        ctx.moveTo(tx0, ty0); ctx.lineTo(tx0 - 7 * Math.cos(ta - 0.7), ty0 + 7 * Math.sin(ta - 0.7));
        ctx.moveTo(tx0, ty0); ctx.lineTo(tx0 - 7 * Math.cos(ta + 0.7), ty0 + 7 * Math.sin(ta + 0.7));
        ctx.stroke();
        ctx.restore();
        if (!f.shown && p > (f.big ? 0.14 : 0.45)) {
          f.shown = true;
          const pid = ++id;
          if (f.a) { // 金色的魚跳起來：論壇的認證出金（字幕貼近魚的最高點）
            { const px = Math.min(1 - 150 / W, Math.max(150 / W, (f.x + f.dir * 12) / W)); setPops((ps) => [...ps.slice(-2), { id: pid, x: px, y: place(px, Math.min(top - 0.06, (yAt(1, f.x, t) - f.h - 12) / H), 5000), a: f.a, big: false }]); } setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 5000);
          } else if (f.big && f.r) { // 大魚帶來一筆自己帳本的紀錄
            { const px = Math.min(1 - 150 / W, Math.max(150 / W, (f.x + f.dir * (f.big ? 85 : 60)) / W)); setPops((ps) => [...ps.slice(-2), { id: pid, x: px, y: place(px, Math.min(top - 0.1, (yAt(1, f.x, t) - f.h - 8) / H), 4600), r: f.r, big: false }]); } setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 4600);
          } else if (f.big) { // 大魚跳起來說一句名言
            { const px = Math.min(1 - 150 / W, Math.max(150 / W, (f.x + f.dir * (f.big ? 85 : 60)) / W)); setPops((ps) => [...ps.slice(-2), { id: pid, x: px, y: place(px, Math.min(top - 0.1, (yAt(1, f.x, t) - f.h - 8) / H), 5400), q: f.q, big: false }]); } setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 5400);
          } else { // 小魚跑了＝又花了一筆考試費，火柴人懊惱
            if (act.k === "fish" && t > stickFree) act = { k: "sad", at: t };
            { const px = Math.min(1 - 120 / W, Math.max(120 / W, (f.x + f.dir * (f.big ? 85 : 60)) / W)); setPops((ps) => [...ps.slice(-2), { id: pid, x: px, y: place(px, Math.min(top - 0.06, (yAt(1, f.x, t) - f.h - 6) / H), 3400), r: f.rec, big: false }]); } setTimeout(() => setPops((ps) => ps.filter((q) => q.id !== pid)), 3400);
          }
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
        // 大浪的浪頭：一條白色泡沫線，不用滿滿的泡泡
        const cx = W * (1.05 - (1 - surge) * 0.9);
        ctx.save(); ctx.strokeStyle = `rgba(${P.foam},${surge * 0.9})`; ctx.lineWidth = 2.4; ctx.lineCap = "round";
        ctx.beginPath(); for (let x = cx - W * 0.16; x <= cx + W * 0.16; x += 6) { const y = yAt(3, x, t) - 2; if (x === cx - W * 0.16) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
        ctx.fillStyle = `rgba(${P.foam},${surge * 0.7})`;
        for (let i = 0; i < 7; i++) { const x = cx - 40 + i * 14, y = yAt(3, x, t) - 6 - Math.abs(Math.sin(t * 3 + i)) * 10 * surge; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.28); ctx.fill(); }
        ctx.restore();
      }
      if (starfall) {
        // 晚上：星星墜進海裡；白天：隕石拖著火焰掉進海裡。出金字幕跟著一起掉
        const e = t - starfall.at, fallT = 3.4, sf = starfall;
        const sea = yAt(1, sf.x, t);
        const fe = fallRef.current;
        if (e < fallT) {
          const p = e / fallT, q = p * p;
          const x = sf.x - 60 * p, y = sf.y0 + (sea - sf.y0) * q;
          if (sf.day) {
            // 火焰尾巴＋煙
            const gr = ctx.createLinearGradient(x, y, x + 40, y - 130); gr.addColorStop(0, "rgba(255,140,40,.95)"); gr.addColorStop(0.35, "rgba(255,200,90,.6)"); gr.addColorStop(1, "rgba(255,220,150,0)");
            ctx.strokeStyle = gr; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y - 130); ctx.stroke();
            ctx.fillStyle = "rgba(120,110,100,.18)";
            for (let i = 1; i <= 5; i++) { const k = i / 5; ctx.beginPath(); ctx.arc(x + 40 * k + Math.sin(t * 3 + i) * 4, y - 130 * k, 6 + 8 * k, 0, 6.28); ctx.fill(); }
            ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); ctx.shadowColor = "#ff8a2a"; ctx.shadowBlur = 18;
            ctx.fillStyle = "#6b4a32"; ctx.beginPath();
            for (let i = 0; i < 8; i++) { const a2 = (i / 8) * Math.PI * 2, r = 10 + ((i * 37) % 5); ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); }
            ctx.closePath(); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = "#4a3222"; ctx.beginPath(); ctx.arc(-3, -2, 2.4, 0, 6.28); ctx.arc(4, 3, 1.8, 0, 6.28); ctx.fill();
            ctx.restore();
          } else {
            const gr = ctx.createLinearGradient(x, y, x + 30, y - 110); gr.addColorStop(0, "rgba(255,236,170,.95)"); gr.addColorStop(1, "rgba(255,236,170,0)");
            ctx.strokeStyle = gr; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y - 110); ctx.stroke();
            ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3); ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffd76a"; ctx.shadowBlur = 22;
            ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10; const a2 = (i / 10) * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r); } ctx.closePath(); ctx.fill();
            ctx.restore();
          }
          if (fe) { const half = Math.min(fe.offsetWidth / 2 + 8, W / 2); fe.style.left = `${Math.max(half, Math.min(W - half, x + 10))}px`; fe.style.top = `${y + 18}px`; fe.style.opacity = String(Math.min(1, e * 3)); }
        } else if (e < fallT + 2.6) {
          // 落水：一圈一圈漣漪；白天的隕石還會噴起水柱和蒸氣
          const p = (e - fallT) / 2.6, x = sf.x - 60;
          const c = sf.day ? "255,170,90" : "255,214,120";
          const gl = ctx.createRadialGradient(x, sea + 6, 0, x, sea + 6, 90); gl.addColorStop(0, `rgba(${c},${0.45 * (1 - p)})`); gl.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = gl; ctx.fillRect(x - 90, sea - 30, 180, 120);
          for (let i = 0; i < 4; i++) { const pp = p - i * 0.15; if (pp <= 0) continue; ctx.strokeStyle = sf.day ? `rgba(80,130,190,${0.8 * (1 - pp)})` : `rgba(255,226,150,${0.8 * (1 - pp)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, sea + 2, 14 + pp * 90, 4 + pp * 16, 0, 0, 6.28); ctx.stroke(); }
          if (sf.day && p < 0.5) {
            const h2 = (1 - p * 2) * 60; const g2 = ctx.createLinearGradient(x, sea - h2, x, sea); g2.addColorStop(0, `rgba(${P.foam},0)`); g2.addColorStop(1, `rgba(${P.foam},${0.75 * (1 - p * 2)})`);
            ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(x - 12, sea); ctx.quadraticCurveTo(x, sea - h2 * 2, x + 12, sea); ctx.fill();
            ctx.fillStyle = `rgba(235,240,245,${0.5 * (1 - p * 2)})`; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 20 + i * 10, sea - 20 - p * 80 - (i % 2) * 12, 10 + p * 20, 0, 6.28); ctx.fill(); }
          }
          if (fe) { const half = Math.min(fe.offsetWidth / 2 + 8, W / 2); fe.style.left = `${Math.max(half, Math.min(W - half, x + 10))}px`; fe.style.top = `${sea - 70 - fe.offsetHeight}px`; fe.style.opacity = String(Math.max(0, 1 - Math.max(0, p - 0.6) / 0.4)); }
        } else { starfall = null; if (fe) fe.style.opacity = "0"; setFall(null); }
      }
      // 浪打上石頭：先有一道明顯的浪捲起來拍向石頭，再噴出浪花淋在火柴人身上
      const crestX = W * (bg ? 0.08 : 0.14) + 96, crestY = H * top;
      const sp = 1 - splash; // 0→1
      if (splash > 0.02) {
        const rise = Math.sin(Math.min(1, sp / 0.55) * Math.PI) * (bg ? 95 : 130); // 浪的高度
        ctx.save();
        ctx.fillStyle = P.sea[3]; ctx.strokeStyle = isDark() ? "rgba(225,235,255,.8)" : "rgba(255,255,255,.95)"; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(crestX + 160, crestY + 30);
        ctx.quadraticCurveTo(crestX + 70, crestY + 10, crestX + 30, crestY - rise * 0.75);
        ctx.quadraticCurveTo(crestX + 10, crestY - rise * 1.05, crestX - 20, crestY - rise * 0.9); // 浪頭往石頭捲
        ctx.quadraticCurveTo(crestX - 4, crestY - rise * 0.62, crestX + 8, crestY - rise * 0.5);
        ctx.quadraticCurveTo(crestX + 10, crestY, crestX - 10, crestY + 40);
        ctx.lineTo(crestX + 160, crestY + 40); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(crestX + 120, crestY + 18); ctx.quadraticCurveTo(crestX + 60, crestY, crestX + 30, crestY - rise * 0.75); ctx.quadraticCurveTo(crestX + 10, crestY - rise * 1.05, crestX - 20, crestY - rise * 0.9); ctx.stroke();
        // 浪頭內側的漸層與細白線（讓浪看起來有層次）
        const lg = ctx.createLinearGradient(crestX, crestY - rise, crestX, crestY + 20);
        lg.addColorStop(0, `rgba(${P.foam},.35)`); lg.addColorStop(1, `rgba(${P.foam},0)`);
        ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(crestX + 30, crestY - rise * 0.75); ctx.quadraticCurveTo(crestX + 10, crestY - rise * 1.05, crestX - 20, crestY - rise * 0.9); ctx.quadraticCurveTo(crestX - 4, crestY - rise * 0.62, crestX + 8, crestY - rise * 0.5); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 1.2; ctx.globalAlpha = 0.6;
        for (let k2 = 1; k2 <= 2; k2++) { ctx.beginPath(); ctx.moveTo(crestX + 130, crestY + 20 + k2 * 6); ctx.quadraticCurveTo(crestX + 70, crestY + k2 * 8, crestX + 34 + k2 * 6, crestY - rise * (0.7 - k2 * 0.15)); ctx.stroke(); }
        ctx.globalAlpha = 1;
        ctx.restore();
      }
      stick(t);
      if (splash > 0.02 && sp > 0.3) {
        // 浪花：一層柔和的水霧，加上少量水滴（不要太多泡泡）
        const ph = (sp - 0.3) / 0.7, a0 = Math.min(1, (1 - ph) * 1.5);
        const mx0 = crestX - 30 - ph * 40, my0 = crestY - (bg ? 70 : 100) + ph * 40;
        const mist = ctx.createRadialGradient(mx0, my0, 0, mx0, my0, 80 + ph * 40);
        mist.addColorStop(0, `rgba(${P.foam},${0.55 * a0})`); mist.addColorStop(1, `rgba(${P.foam},0)`);
        ctx.fillStyle = mist; ctx.beginPath(); ctx.ellipse(mx0, my0, 90 + ph * 40, 50 + ph * 20, -0.3, 0, 6.28); ctx.fill();
        ctx.save(); ctx.fillStyle = isDark() ? `rgba(225,236,255,${a0})` : `rgba(90,140,195,${a0 * 0.85})`;
        for (let i = 0; i < 14; i++) {
          const a = Math.PI * (0.55 + (i / 14) * 0.4), v = 70 + (i % 4) * 26;
          const px = crestX - 20 + Math.cos(a) * v * ph * 1.2, py = crestY - (bg ? 80 : 110) - Math.sin(a) * v * ph * 0.8 + 160 * ph * ph;
          const vy = -Math.sin(a) * v * 0.8 + 320 * ph, ang = Math.atan2(vy, Math.cos(a) * v);
          ctx.save(); ctx.translate(px, py); ctx.rotate(ang - Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.quadraticCurveTo(2.6, 0, 0, 2.6); ctx.quadraticCurveTo(-2.6, 0, 0, -4.5); ctx.fill(); ctx.restore();
        }
        ctx.restore();
      }
      if (isDark() && t - lastShoot > rnd(3, 7)) { lastShoot = t; shooting.push({ at: t, x: rnd(W * 0.3, W), y: rnd(H * 0.03, H * 0.3) }); if (shooting.length > 4) shooting.shift(); }
      splash = Math.max(0, splash - (bg ? 0.016 : 0.009));
      surge = Math.max(0, surge - (bg ? 0.008 : 0.004));
    };
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const spawn = () => {
      n++;
      const t = (performance.now() - t0) / 1000;
      if (!document.hidden) {
        const say = () => SAYINGS[Math.floor(Math.random() * SAYINGS.length)];
        // 小鳥、隕石、流星、星星、魚帶來的內容：論壇出金（少一點）、名人語錄、自己帳本的紀錄（多一點）
        const pickC = (): { a?: TideNews; q?: [string, string]; r?: TideRec } => {
          const k = Math.random(), hasA = news.length > 0, hasR = records.length > 0;
          if (hasA && k < 0.2) return { a: news[Math.floor(Math.random() * news.length)] };
          if (hasR && k >= 0.6) return { r: records[Math.floor(Math.random() * records.length)] };
          return { q: say() };
        };
        const stickOK = () => act.k === "fish" && t > stickFree;
        const pop = (p: Omit<Pop, "id">, ms: number, delay = 0) => { const pid = ++id; setTimeout(() => { setPops((ps) => [...ps.slice(-2), { id: pid, ...p, y: place(p.x, p.y, ms + 300) }]); setTimeout(() => setPops((ps) => ps.filter((x) => x.id !== pid)), ms); }, delay); };
        // 依序輪流，但每次順序有點隨機：信差（白天小鳥／晚上流星）、大魚、小魚、出金大浪、淋濕
        const roll = Math.random();
        if (roll > 0.86 && !shades && !meteor) {
          // 太陽／月亮突然長出手戴上墨鏡，講一句交易黑話
          shades = { at: t };
          const mx0 = W * 0.8, my0 = H * (bg ? 0.16 : 0.2);
          pop({ x: Math.min(1 - 200 / W, mx0 / W), y: (my0 + 70) / H, q: [SLANG[Math.floor(Math.random() * SLANG.length)], isDark() ? "月亮" : "太陽"], big: false, slang: true }, 5600, 1500); // 字貼在太陽／月亮正下方
          timer = setTimeout(spawn, rnd(bg ? 2600 : 2000, bg ? 4200 : 3400) + 4000);
          return;
        }
        if (roll < 0.28 && !shades) {
          // 信差：報誰誰誰出金了（沒有出金公告時改說名言）
          const mxs = W + 60, mys = H * (bg ? rnd(0.1, 0.13) : rnd(0.08, 0.12));
          if (!meteor) {
            meteor = { at: t, x: mxs, y: mys, dur: isDark() ? 10 : 12 };
            // 信差帶來：論壇的認證出金（多數）、廣告、或一句名言
            // 小鳥／流星帶的是論壇出金（像以前的跑馬燈）或廣告；名言改由大魚在左右兩側說
            if (AD_LIST.length && Math.random() < 0.12) setCarry({ ad: AD_LIST[Math.floor(Math.random() * AD_LIST.length)] });
            else { const c = pickC(); meteor.gold = !!c.a; setCarry(c); }
          }
        } else if (roll < 0.4 && !starfall) {
          // 有人出金：晚上一顆星星、白天一顆隕石墜進海裡，出金字幕跟著一起掉
          const x = side(true) * W + rnd(-30, 30);
          starfall = { at: t, x: x + 60, y0: rnd(H * 0.04, H * 0.12), day: !isDark() };
          setFall(pickC()); // 出金、語錄或自己的紀錄
        } else if (roll < 0.56) {
          // 大魚跳起來：出金是金色的魚；語錄、自己的紀錄是一般的大魚
          const c = pickC();
          fish.push({ x: fishX(50, t), start: t, dur: rnd(5.6, 6.6), h: (Math.random() < 0.3 ? rnd(H * (bg ? 0.2 : 0.26), H * (bg ? 0.36 : 0.4)) : rnd(H * (bg ? 0.08 : 0.14), H * (bg ? 0.14 : 0.22))), dir: Math.random() < 0.5 ? -1 : 1, ...c, big: true, shown: false });
        } else if (roll < 0.64 && wins.length && stickOK()) {
          surge = 1; act = { k: "fight", at: t }; caught = false; // 出金：大浪拍上來，火柴人釣到魚、放進釣魚箱
          const wr = wins[Math.floor(Math.random() * wins.length)]; catchAmt = wr.usd;
          pop({ x: side(true), y: top - 0.06, r: wr, big: true }, 4600, 3300);
        } else if (roll < 0.76 && (resets.length || exams.length) && stickOK()) {
          stickFree = t + 99; // 浪打過來前先占住火柴人
          // 浪打上岸淋濕火柴人：帶出一筆重置費（沒有就用其他花費）
          splash = 1;
          const pool = resets.length ? resets : exams;
          const r = pool[Math.floor(Math.random() * pool.length)];
          setTimeout(() => { act = { k: "wet", at: (performance.now() - t0) / 1000 }; }, bg ? 900 : 1300);
          // 字放在火柴人頭上一點點
          const sS = bg ? Math.max(0.85, Math.min(1.25, H / 760)) : Math.max(1, Math.min(1.6, H / 600));
          const hx0 = W * (bg ? 0.08 : 0.14) + 30 * sS, hy0 = H * (top - 0.035) - 150 * sS;
          pop({ x: hx0 / W, y: hy0 / H, r, big: false }, 3800, bg ? 900 : 1300);
        } else if (stickOK() && Math.random() < 0.3) {
          act = { k: "gift", at: t }; // 魚自己跳上岸送到火柴人手上
        } else if (exams.length) {
          fish.push({ x: fishX(70, t), start: t, dur: rnd(2.4, 3), h: (Math.random() < 0.25 ? rnd(H * (bg ? 0.16 : 0.2), H * (bg ? 0.26 : 0.3)) : rnd(H * (bg ? 0.06 : 0.1), H * (bg ? 0.1 : 0.16))), dir: Math.random() < 0.5 ? -1 : 1, rec: exams[Math.floor(Math.random() * exams.length)], shown: false });
        }
        if (fish.length > 8) fish.shift();
      }
      timer = setTimeout(spawn, rnd(bg ? 2600 : 2000, bg ? 4200 : 3400)); // 動畫頻率：約每 2～4 秒一個
    };
    timer = setTimeout(spawn, bg ? 1500 : 1200);
    if (reduce) { requestAnimationFrame((n0) => { draw(n0); cancelAnimationFrame(raf); }); } else raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); mo.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, [records, news, mode]);
  const ov = (
    <div className={"tide-ov" + (mode === "bg" ? " is-bg" : "")} aria-hidden="true">
      <div ref={fallRef} className={"tide-pop carry fall" + (fall?.a ? " news" : fall?.q ? " quote" : " rec")} style={{ opacity: 0, visibility: fall ? "visible" : "hidden" }}>
        {fall?.a ? <><small className="pay-meta"><i className="pay-date">{fall.a.date.slice(5).replace("-", "/")}</i><i className="pay-tag">VERIFIED PAYOUT</i></small><span className="ann"><b className="pay-trader">{fall.a.trader}</b><i className="pay-at">at</i><b className="pay-firm">{fall.a.firm}</b></span><b className="pos pay-amt">{usd(fall.a.usd)}<small>USD</small></b></>
          : fall?.r ? <><small>{demo ? <span className="demo-mini">示範帳本</span> : null}{fall.r.date.slice(5).replace("-", "/")} · {fall.r.company}</small><b className={fall.r.usd < 0 ? "neg" : "pos"}>{fall.r.usd > 0 ? "Payout " : fall.r.type + " "}{usd(fall.r.usd)}</b></>
          : fall?.q ? <><span>{fall.q[0]}</span><small>— {fall.q[1]}</small></> : null}
      </div>
      <div ref={carryRef} className={"tide-pop carry" + (carry?.q ? " quote" : "") + (carry?.a ? " news" : "") + (carry?.ad ? " adpop" : "")} style={{ opacity: 0, visibility: carry ? "visible" : "hidden" }}>
        {carry?.a ? <><small className="pay-meta"><i className="pay-date">{carry.a.date.slice(5).replace("-", "/")}</i><i className="pay-tag">VERIFIED PAYOUT</i></small><span className="ann"><b className="pay-trader">{carry.a.trader}</b><i className="pay-at">at</i><b className="pay-firm">{carry.a.firm}</b></span><b className="pos pay-amt">{usd(carry.a.usd)}<small>USD</small></b></>
          : carry?.ad ? <><span className="ad-tag">AD</span><span className="ann"><b>{carry.ad.brand}</b> {carry.ad.text}{carry.ad.code ? <> <b className="ad-code">{carry.ad.code}</b></> : null}</span>{carry.ad.badge ? <span className="ad-badge">{carry.ad.badge}</span> : null}</>
          : carry?.r ? <><small>{demo ? <span className="demo-mini">示範帳本</span> : null}{carry.r.date.slice(5).replace("-", "/")} · {carry.r.company}</small><b className={carry.r.usd < 0 ? "neg" : "pos"}>{carry.r.usd > 0 ? "Payout " : carry.r.type + " "}{usd(carry.r.usd)}</b></>
          : carry?.q ? <><span>{carry.q[0]}</span><small>— {carry.q[1]}</small></> : null}
      </div>
      {pops.map((p) => (
        <div key={p.id} className={"tide-pop" + (p.big ? " big" : "") + (p.q ? " quote" : "") + (p.a ? " news" : "") + (p.slang ? " slang" : "")} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
          {p.a ? <><small className="pay-meta"><i className="pay-date">{p.a.date.slice(5).replace("-", "/")}</i><i className="pay-tag">VERIFIED PAYOUT</i></small><span className="ann"><b className="pay-trader">{p.a.trader}</b><i className="pay-at">at</i><b className="pay-firm">{p.a.firm}</b></span><b className="pos pay-amt">{usd(p.a.usd)}<small>USD</small></b></>
          : p.q ? <><span>{p.q[0]}</span><small>— {p.q[1]}</small></> : p.r ? <>
            <small>{demo ? <span className="demo-mini">示範帳本</span> : null}{p.r.date.slice(5).replace("-", "/")} · {p.r.company}</small>
            <b className={p.r.usd < 0 ? "neg" : "pos"}>{p.big || p.r.usd > 0 ? "Payout " : p.r.type + " "}{usd(p.r.usd)}</b>
          </> : null}
        </div>
      ))}
    </div>
  );
  return (
    <>
      <div className={"tidescene" + (mode === "bg" ? " is-bg" : "")} aria-hidden="true"><canvas ref={cv} /></div>
      {ov}
    </>
  );
}
