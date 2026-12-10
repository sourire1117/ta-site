"use client";
import { TWD_RATE } from "@/lib/constants";
// 每月對比長條圖：可像 TradingView 一樣縮放、拖曳（純 SVG）
import Zoomable from "./Zoomable";
import { useRef, useState } from "react";

// items：這個月的每一筆（滑鼠移上去時列出來）
export type Month = { m: string; cost: number; soft: number; payout: number; items?: { d: string; c: string; t: string; v: number; k: "cost" | "soft" | "payout" }[] };

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US") + " USD";
const twd = (v: number) => "NT$" + Math.round(v * TWD_RATE).toLocaleString("en-US") + " 新台幣";
const short = (v: number) => (v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : "$" + Math.round(v));

export default function MonthlyBars({ months, costLabel, payoutLabel, rangeText }: { months: Month[]; costLabel: string; payoutLabel: string; rangeText?: string }) {
  const shown = months;
  const [hov, setHov] = useState<{ i: number; x: number; k: "cost" | "soft" | "payout" | null } | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const downX = useRef(0); // 點柱子：在圖下方展開這個月的全部紀錄
  if (!months.length) return <p className="mut">這段期間沒有資料</p>;
  const AX = 56, T = 30, B = 40, H = 320;
  const max = Math.max(1, ...shown.flatMap((m) => [m.cost, m.soft, m.payout]));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const COST = "#e58a95", SOFT = "#6f9be6", PAY = "#5fb89a";
  const totS = shown.reduce((a, m) => a + m.soft, 0), totC = shown.reduce((a, m) => a + m.cost, 0), totP = shown.reduce((a, m) => a + m.payout, 0);

  const axis = (
    <>
      <text x={AX - 8} y={12} textAnchor="end" fill="#8a94a3" fontSize="11">USD</text>
      {ticks.map((v) => <text key={v} x={AX - 8} y={y(v) + 4} textAnchor="end" fill="#8a94a3" fontSize="12">{short(v)}</text>)}
    </>
  );
  const plot = (W: number) => {
    const step = W / shown.length;
    const bw = Math.max(3, Math.min(18, step * 0.24));
    const showVal = step >= 54;
    const monthEvery = step >= 30 ? 1 : Math.ceil(30 / step);
    return (
      <svg width={W} height={H} style={{ display: "block" }} role="img" aria-label={`每月${costLabel}與${payoutLabel}，共 ${shown.length} 個月`}>
        {ticks.map((v) => <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#c9d3e0" : "#eef1f5"} />)}
        {shown.map((m, i) => {
          const cx = step * i + step / 2;
          const newYear = i === 0 || m.m.endsWith("-01");
          return (
            <g key={m.m}>
              <rect x={cx - step / 2} y={T} width={step} height={H - T - B} fill={hov?.i === i ? "rgba(120,140,170,.08)" : "transparent"}
                onMouseMove={(e) => { const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect(); const lx = e.clientX - r.left; const k = lx < cx - bw - 1 ? "cost" : lx < cx + 1 ? "soft" : "payout"; setHov({ i, x: cx, k: Math.abs(lx - cx) > bw * 2.5 ? null : k }); }}
                onMouseLeave={() => setHov(null)} style={{ cursor: "pointer" }} />
              {newYear && i ? <line x1={cx - step / 2} x2={cx - step / 2} y1={T} y2={H - B} stroke="#e4e9f0" /> : null}
              {([[m.cost, COST, "#b8606b", -1.5], [m.soft, SOFT, "#3f6fc4", -0.5], [m.payout, PAY, "#3d8f73", 0.5]] as const).map(([v, c, tc, k], j) => {
                const x0 = cx + k * (bw + 2);
                return (
                  <g key={j}>
                    <rect x={x0} y={y(v)} width={bw} height={Math.max(0, y(0) - y(v))} rx={Math.min(3, bw / 2)} fill={c} />
                    {v && showVal ? <text x={x0 + bw / 2} y={y(v) - 4 - (j === 1 ? 10 : 0)} textAnchor="middle" fill={tc} fontSize="9.5">{short(v)}</text> : null}
                  </g>
                );
              })}
              {i % monthEvery === 0 ? <text x={cx} y={H - 22} textAnchor="middle" fill="#5f6b7b" fontSize="12">{m.m.slice(5)}月</text> : null}
              {newYear ? <text x={cx} y={H - 6} textAnchor="middle" fill="#8a94a3" fontSize="11">{m.m.slice(0, 4)}</text> : null}
            </g>
          );
        })}
        {hov ? (() => {
          // 滑鼠移到某個月：綠色＝出金、紅色＝成本、藍色＝輔助軟體，分組列出（指著哪根柱子，那組排第一個）
          const m = shown[hov.i];
          const items = m.items ?? [];
          const order: ("payout" | "cost" | "soft")[] = hov.k ? [hov.k, ...(["payout", "cost", "soft"] as const).filter((x) => x !== hov.k)] : ["payout", "cost", "soft"];
          const lab = { cost: costLabel, soft: "下單軟體／輔助程式", payout: payoutLabel };
          const col = { cost: "#d0525f", soft: "#3f6fc4", payout: "#2f9e7a" };
          const dot = { cost: COST, soft: SOFT, payout: PAY };
          const tot = { cost: m.cost, soft: m.soft, payout: m.payout };
          const groups = order.map((k) => ({ k, list: items.filter((it) => it.k === k).sort((a, b) => a.d.localeCompare(b.d)) })).filter((g) => g.list.length || tot[g.k]);
          const PER = 4, lh = 18;
          const rows: { kind: "h" | "i" | "more"; k: "payout" | "cost" | "soft"; it?: (typeof items)[number]; n?: number }[] = [];
          for (const g of groups) { rows.push({ kind: "h", k: g.k }); g.list.slice(0, PER).forEach((it) => rows.push({ kind: "i", k: g.k, it })); if (g.list.length > PER) rows.push({ kind: "more", k: g.k, n: g.list.length - PER }); }
          const bw2 = 268, bh = 34 + Math.max(1, rows.length) * lh + groups.length * 4 + 6;
          const bx = hov.x + 14 + bw2 > W ? hov.x - 14 - bw2 : hov.x + 14;
          let yy = T + 26;
          const net = m.payout - m.cost - m.soft;
          return (
            <g pointerEvents="none">
              <rect x={bx} y={T} width={bw2} height={bh} rx="10" fill="var(--card, #fff)" stroke="#d7dde6" style={{ filter: "drop-shadow(0 6px 16px rgba(31,39,51,.18))" }} />
              <text x={bx + 12} y={T + 20} fill="#1f2733" fontSize="12.5" fontWeight="600">{m.m.replace("-", " 年 ")} 月</text>
              <text x={bx + bw2 - 12} y={T + 20} textAnchor="end" fontSize="12" fontWeight="600" fill={net >= 0 ? "#2f9e7a" : "#d0525f"}>當月淨額 {net >= 0 ? "+" : "−"}${Math.round(Math.abs(net)).toLocaleString("en-US")}</text>
              {rows.length ? rows.map((r, j) => {
                if (r.kind === "h") yy += 4;
                yy += lh;
                const y0 = yy;
                if (r.kind === "h") return (
                  <g key={j} opacity={hov.k && hov.k !== r.k ? 0.55 : 1}>
                    <rect x={bx + 12} y={y0 - 9} width={9} height={9} rx={2} fill={dot[r.k]} />
                    <text x={bx + 26} y={y0} fontSize="12" fontWeight="600" fill={col[r.k]}>{lab[r.k]}</text>
                    <text x={bx + bw2 - 12} y={y0} textAnchor="end" fontSize="12" fontWeight="700" fill={col[r.k]}>{r.k === "payout" ? "+" : "−"}${Math.round(tot[r.k]).toLocaleString("en-US")}</text>
                  </g>
                );
                if (r.kind === "more") return <text key={j} x={bx + 26} y={y0} fontSize="11" fill="#4f7cf7" fontWeight="600" opacity={hov.k && hov.k !== r.k ? 0.55 : 1}>…還有 {r.n} 筆，點一下柱子看全部</text>;
                const it = r.it!;
                return (
                  <text key={j} x={bx + 26} y={y0} fontSize="11.5" fill="#4a5566" opacity={hov.k && hov.k !== r.k ? 0.55 : 1}>
                    <tspan fill="#8a94a3">{it.d.slice(5).replace("-", "/")}</tspan> {it.c.length > 14 ? it.c.slice(0, 14) + "…" : it.c}
                    <tspan x={bx + bw2 - 12} textAnchor="end" fill={col[it.k]}>{it.v < 0 ? "−" : "+"}${Math.round(Math.abs(it.v)).toLocaleString("en-US")}</tspan>
                  </text>
                );
              }) : <text x={bx + 12} y={T + 44} fontSize="12" fill="#8a94a3">這個月沒有紀錄</text>}
            </g>
          );
        })() : null}
      </svg>
    );
  };

  return (
    <div>
      {/* 圖表會攔截拖曳，所以在外層判斷「點一下」（沒拖動）就展開滑鼠所在的月份 */}
      <div onPointerDown={(e) => { downX.current = e.clientX; }} onClick={(e) => { if (Math.abs(e.clientX - downX.current) < 5 && hov) { const mm = shown[hov.i]?.m; if (mm) setPin((p) => (p === mm ? null : mm)); } }}>
        <Zoomable height={H} axisWidth={AX} axis={axis} plot={plot} />
      </div>
      {pin ? (() => {
        const m = shown.find((x) => x.m === pin);
        if (!m) return null;
        const lab = { cost: costLabel, soft: "下單軟體／輔助程式", payout: payoutLabel } as const;
        const groups = (["payout", "cost", "soft"] as const).map((k) => ({ k, list: (m.items ?? []).filter((it) => it.k === k).sort((a, b) => a.d.localeCompare(b.d)) })).filter((g) => g.list.length);
        const net = m.payout - m.cost - m.soft;
        return (
          <div className="mb-pin" role="region" aria-label={`${m.m} 全部紀錄`}>
            <div className="mb-pin-h">
              <b>{m.m.replace("-", " 年 ")} 月 · 全部 {(m.items ?? []).length} 筆</b>
              <span className={net >= 0 ? "pos" : "neg"} style={{ fontWeight: 600 }}>當月淨額 {net >= 0 ? "+" : "−"}${Math.round(Math.abs(net)).toLocaleString("en-US")} USD</span>
              <button type="button" className="btn sm" onClick={() => setPin(null)}>收起</button>
            </div>
            <div className="mb-pin-g">
              {groups.map((g) => (
                <div key={g.k} className={"mb-col k-" + g.k}>
                  <div className="mb-col-h"><i />{lab[g.k]}<span>{g.k === "payout" ? "+" : "−"}${Math.round(g.k === "payout" ? m.payout : g.k === "cost" ? m.cost : m.soft).toLocaleString("en-US")}</span></div>
                  <ul>{g.list.map((it, i) => <li key={i}><span className="mut">{it.d.slice(5).replace("-", "/")}</span><span className="mb-c">{it.c}<small className="mut"> {it.t}</small></span><b>{it.v < 0 ? "−" : "+"}${Math.round(Math.abs(it.v)).toLocaleString("en-US")}</b></li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        );
      })() : null}
      <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13 }}>
        <li className="mut">{rangeText ?? `${shown[0]?.m} ～ ${shown[shown.length - 1]?.m}`}</li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: COST, borderRadius: 3 }} />{costLabel}<span className="num neg">{usd(totC)}</span><span className="num mut">（{twd(totC)}）</span></li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: SOFT, borderRadius: 3 }} />下單軟體／輔助程式<span className="num neg">{usd(totS)}</span><span className="num mut">（{twd(totS)}）</span></li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: PAY, borderRadius: 3 }} />{payoutLabel}<span className="num pos">{usd(totP)}</span><span className="num mut">（{twd(totP)}）</span></li>
        <li className="mut">回本率（出金 ÷ 花費）= <span className="num" style={{ color: "var(--ink)" }}>{totC + totS ? Math.round((totP / (totC + totS)) * 100) : 0}%</span><span style={{ marginLeft: 6 }}>：每花 $100，拿回 ${totC + totS ? Math.round((totP / (totC + totS)) * 100) : 0}；超過 100% 才算回本</span></li>
      </ul>
    </div>
  );
}
