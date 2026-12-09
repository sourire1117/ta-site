"use client";
// 每月累積折線圖（Notion 風格）：每個月一個點，點上標金額，線下淡淡的面積。可像 TradingView 一樣縮放、拖曳，Y 軸固定在左邊。
import { useState } from "react";
import Zoomable, { type Vis } from "./Zoomable";

export type MSeries = { name: string; color: string; values: (number | null)[] };

const wan = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "−" : "";
  return a >= 10000 ? `${s}US$${+(a / 10000).toFixed(2)}萬` : `${s}US$${Math.round(a).toLocaleString("en-US")}`;
};
const usd = (v: number) => (v < 0 ? "−" : "") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");
const twd = (v: number) => (v < 0 ? "−" : "") + "NT$" + Math.round(Math.abs(v) * 32).toLocaleString("en-US");

export default function MonthlyLine({ months, series, height = 300, labels: labels_on = true }: { months: string[]; series: MSeries[]; height?: number; labels?: boolean }) {
  const [focus, setFocus] = useState<string | null>(null); // 滑到某條線或圖例 → 只顯示那條
  const [hover, setHover] = useState<number | null>(null);  // 滑鼠所在的月份
  const vis = focus ? series.filter((s) => s.name === focus) : series;
  const vals = vis.flatMap((s) => s.values.filter((v): v is number => v != null));
  if (months.length < 2 || !vals.length) return <p className="mut">這段期間的紀錄還不夠畫曲線。</p>;
  const H = height, AX = 70, PL = 14, PR = 48, T = 22, B = 62;
  // Y 軸刻度：依目前看得到的月份範圍自動調整（放大後刻度會變細，例如 5 萬 → 1 萬 → 5 千）
  const scale = (v: Vis) => {
    const n = months.length;
    const i0 = Math.max(0, Math.floor(v.from * (n - 1)) - 1), i1 = Math.min(n - 1, Math.ceil(v.to * (n - 1)) + 1);
    const seen = vis.flatMap((s) => s.values.slice(i0, i1 + 1).filter((x): x is number => x != null));
    const src = seen.length ? seen : vals;
    const mn = Math.min(...src), mx = Math.max(...src);
    const withZero = mn <= 0 && mx >= 0;
    const span0 = (withZero ? Math.max(mx, 0) - Math.min(mn, 0) : mx - mn) || Math.abs(mx) * 0.1 || 1;
    const rawLo = (withZero ? Math.min(0, mn) : mn) - span0 * 0.12, rawHi = (withZero ? Math.max(0, mx) : mx) + span0 * 0.12;
    const raw = (rawHi - rawLo) / 5 || 1, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw)!;
    const lo = Math.floor(rawLo / step) * step, hi = Math.ceil(rawHi / step) * step || step;
    const y = (val: number) => T + (H - T - B) * (1 - (val - lo) / (hi - lo));
    const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + step * i);
    return { y, ticks, lo, hi };
  };

  const axis = (v: Vis) => {
    const { y, ticks } = scale(v);
    return (
      <>
        <text x={AX - 8} y={12} textAnchor="end" fill="#8a94a3" fontSize="11">USD</text>
        {ticks.map((t, i) => <text key={i} x={AX - 8} y={y(t) + 4} textAnchor="end" fill="#8a94a3" fontSize="11">{wan(t)}</text>)}
      </>
    );
  };

  const plot = (W: number, v: Vis) => {
    const { y, ticks, lo, hi } = scale(v);
    const zeroY = y(Math.min(hi, Math.max(lo, 0)));
    const gap = (W - PL - PR) / (months.length - 1);
    const x = (i: number) => PL + gap * i;
    const monthEvery = gap >= 28 ? 1 : Math.ceil(28 / gap);
    const labelEvery = gap >= 64 ? 1 : Math.ceil(64 / gap);
    // 每個月份的數字標籤：最上面那條線標在點上方，其餘標在下方，再把太近的往下推開
    const labels: { x: number; y: number; t: string; c: string; k: string }[] = [];
    if (labels_on) {
      for (let i = 0; i < months.length; i++) {
        if (i % labelEvery && i !== months.length - 1) continue;
        const here = vis.map((s) => ({ s, v: s.values[i] })).filter((o): o is { s: MSeries; v: number } => o.v != null)
          .map((o) => ({ ...o, py: y(o.v) })).sort((a, b) => a.py - b.py);
        let prev = -Infinity;
        here.forEach((o, j) => {
          let ly = j === 0 ? o.py - 9 : o.py + 16;
          ly = Math.max(ly, prev + 13, T + 2);
          ly = Math.min(ly, H - B - 4);
          prev = ly;
          labels.push({ x: x(i), y: ly, t: wan(o.v), c: o.s.color, k: `${o.s.name}-${i}` });
        });
      }
    }
    const hx = hover != null ? x(hover) : 0;
    return (
      <svg width={W} height={H} style={{ display: "block", overflow: "hidden" }} role="img"
        aria-label={series.map((s) => { const v = [...s.values].reverse().find((n) => n != null) ?? 0; return `${s.name} ${usd(v)} USD`; }).join("，")}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round((e.clientX - r.left - PL) / gap); setHover(i >= 0 && i < months.length ? i : null); }}
        onMouseLeave={() => setHover(null)}>
        {ticks.map((v, i) => <line key={i} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="#eef1f5" />)}
        {lo <= 0 && hi >= 0 ? <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="#c9d3e0" strokeDasharray="4 4" /> : null}
        {months.map((m, i) => (i % monthEvery === 0 || i === months.length - 1 ? (
          <text key={m} x={x(i)} y={H - B + 18} fill={hover === i ? "#1f2733" : "#5f6b7b"} fontSize="11" textAnchor="end" transform={`rotate(-40 ${x(i)} ${H - B + 18})`}>{m}</text>
        ) : null))}
        {hover != null ? <line x1={hx} x2={hx} y1={T} y2={H - B} stroke="#bcc7d6" strokeDasharray="3 3" /> : null}
        {vis.map((s) => {
          const pts = s.values.map((v, i) => (v == null ? null : { px: x(i), py: y(v), v, i })).filter((p): p is { px: number; py: number; v: number; i: number } => !!p);
          if (!pts.length) return null;
          const line = pts.map((p, i) => `${i ? "L" : "M"}${p.px.toFixed(1)},${p.py.toFixed(1)}`).join("");
          const area = `${line}L${pts[pts.length - 1].px.toFixed(1)},${zeroY.toFixed(1)}L${pts[0].px.toFixed(1)},${zeroY.toFixed(1)}Z`;
          return (
            <g key={s.name}>
              <path d={area} fill={s.color} opacity={vis.length > 1 ? 0.06 : 0.1} />
              <path d={line} fill="none" stroke={s.color} strokeWidth={focus ? 2.6 : 2} strokeLinejoin="round" strokeLinecap="round" />
              {pts.map((p) => <circle key={p.i} cx={p.px} cy={p.py} r={hover === p.i ? 4.5 : 3} fill="#fff" stroke={s.color} strokeWidth="1.6" />)}
            </g>
          );
        })}
        {labels.map((l) => <text key={l.k} x={l.x} y={l.y} textAnchor="middle" fill={l.c} fontSize="10.5" style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 3 }}>{l.t}</text>)}
        {hover != null ? (() => {
          const rows = vis.map((s) => ({ s, v: s.values[hover] })).filter((o): o is { s: MSeries; v: number } => o.v != null);
          if (!rows.length) return null;
          const bw = 196, bh = 24 + rows.length * 34;
          const bx = hx + 12 + bw > W ? hx - 12 - bw : hx + 12;
          return (
            <g pointerEvents="none">
              <rect x={bx} y={T} width={bw} height={bh} rx="8" fill="#fff" stroke="#e4e9f0" style={{ filter: "drop-shadow(0 2px 6px rgba(31,39,51,.12))" }} />
              <text x={bx + 12} y={T + 18} fill="#6b7686" fontSize="12">{months[hover]}</text>
              {rows.map((o, j) => (
                <g key={o.s.name}>
                  <rect x={bx + 12} y={T + 30 + j * 34} width="8" height="8" rx="2" fill={o.s.color} />
                  <text x={bx + 26} y={T + 38 + j * 34} fill="#1f2733" fontSize="12">{o.s.name}　<tspan fontWeight="600" fill={o.v < 0 ? "#d0525f" : "#2f9e7a"}>{usd(o.v)} USD</tspan></text>
                  <text x={bx + 26} y={T + 52 + j * 34} fill="#8a94a3" fontSize="11">{twd(o.v)}</text>
                </g>
              ))}
            </g>
          );
        })() : null}
      </svg>
    );
  };

  return (
    <div>
      <Zoomable height={H} axisWidth={AX} axis={axis} plot={plot} />
      <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13 }}>
        {series.map((s) => {
          const v = [...s.values].reverse().find((n) => n != null) ?? 0;
          return (
            <li key={s.name}
              onPointerEnter={(e) => { if (e.pointerType === "mouse" && series.length > 1) setFocus(s.name); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") setFocus(null); }}
              onPointerUp={(e) => { if (e.pointerType !== "mouse" && series.length > 1) setFocus((f) => (f === s.name ? null : s.name)); }}
              style={{ display: "flex", alignItems: "center", gap: 6, cursor: series.length > 1 ? "pointer" : undefined, opacity: focus && focus !== s.name ? 0.4 : 1, padding: "2px 6px", borderRadius: 6, background: focus === s.name ? "var(--soft)" : undefined }}>
              <span style={{ width: 14, height: 3, background: s.color, borderRadius: 2 }} />
              <span>{s.name}</span>
              <span className={"num " + (v < 0 ? "neg" : "pos")}>{usd(v)} USD</span>
              <span className="num mut">（{twd(v)}）</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
