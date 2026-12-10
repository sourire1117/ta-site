"use client";
import { TWD_RATE } from "@/lib/constants";
// 下單軟體／輔助程式開銷：只會一直花錢，所以用「每月花了多少（依軟體堆疊）」＋「各軟體佔比」呈現，不畫盈虧曲線
import Zoomable from "./Zoomable";
import { useState } from "react";

type Row = { date: string; company: string; usd: number };
const COLORS = ["#4f7fd9", "#e0a24a", "#5fb89a", "#a078d8", "#e58a95", "#5bb5c9", "#8a94a3", "#c9a227"];
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const twd = (v: number) => "NT$" + Math.round(v * TWD_RATE).toLocaleString("en-US") + " 新台幣";

export default function SoftwareSpend({ rows, months }: { rows: Row[]; months: string[] }) {
  const [hov, setHov] = useState<{ i: number; x: number } | null>(null); // 滑鼠指著哪個月
  const [hl, setHl] = useState<string | null>(null); // 滑鼠指著哪個軟體（下面的佔比列表）
  if (!rows.length) return <p className="mut">這段期間沒有下單軟體／輔助程式的紀錄</p>;
  // 每個軟體總花費（正數＝花掉的錢；退款會抵掉）
  const by = new Map<string, { name: string; total: number; n: number; first: string; last: string }>();
  rows.forEach((r) => {
    const e = by.get(r.company) ?? { name: r.company, total: 0, n: 0, first: r.date, last: r.date };
    e.total += -r.usd; e.n++; if (r.date < e.first) e.first = r.date; if (r.date > e.last) e.last = r.date;
    by.set(r.company, e);
  });
  const list = [...by.values()].sort((a, b) => b.total - a.total);
  const color = new Map(list.map((x, i) => [x.name, COLORS[i % COLORS.length]]));
  const total = list.reduce((a, x) => a + x.total, 0);
  // 每月 × 軟體
  const cell = new Map<string, Map<string, number>>();
  rows.forEach((r) => { const m = r.date.slice(0, 7); const mm = cell.get(m) ?? new Map(); mm.set(r.company, (mm.get(r.company) ?? 0) - r.usd); cell.set(m, mm); });
  const mTot = months.map((m) => [...(cell.get(m)?.values() ?? [])].reduce((a, b) => a + Math.max(0, b), 0));
  const active = months.filter((_, i) => mTot[i] > 0).length;
  const avg = months.length ? total / months.length : 0;
  const max = Math.max(1, ...mTot);
  const last12 = mTot.slice(-12).reduce((a, b) => a + b, 0);

  const AX = 56, T = 24, B = 40, H = 260;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const axis = (
    <>
      <text x={AX - 8} y={12} textAnchor="end" fill="#8a94a3" fontSize="11">USD</text>
      {ticks.map((v) => <text key={v} x={AX - 8} y={y(v) + 4} textAnchor="end" fill="#8a94a3" fontSize="12">{usd(v)}</text>)}
    </>
  );
  const plot = (W: number) => {
    const step = W / months.length, bw = Math.max(4, Math.min(30, step * 0.6));
    const every = step >= 30 ? 1 : Math.ceil(30 / step);
    return (
      <svg width={W} height={H} style={{ display: "block" }} role="img" aria-label={`每月下單軟體／輔助程式開銷，共 ${usd(total)} USD`}>
        {ticks.map((v) => <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#c9d3e0" : "#eef1f5"} />)}
        {months.map((m, i) => {
          const cx = step * i + step / 2;
          let acc = 0;
          const parts = list.map((x) => ({ x, v: Math.max(0, cell.get(m)?.get(x.name) ?? 0) })).filter((p) => p.v > 0);
          const newYear = i === 0 || m.endsWith("-01");
          return (
            <g key={m}>
              <rect x={cx - step / 2} y={T} width={step} height={H - T - B} fill={hov?.i === i ? "rgba(120,140,170,.08)" : "transparent"} onMouseMove={() => setHov({ i, x: cx })} onMouseLeave={() => setHov(null)} />
              {parts.map((p) => { const y0 = y(acc), y1 = y(acc + p.v); acc += p.v; return <rect key={p.x.name} x={cx - bw / 2} y={y1} width={bw} height={Math.max(0, y0 - y1)} rx={2} fill={color.get(p.x.name)} opacity={hl && hl !== p.x.name ? 0.18 : 1} style={{ transition: "opacity .2s", pointerEvents: "none" }} />; })}
              {mTot[i] > 0 && step >= 44 ? <text x={cx} y={y(mTot[i]) - 5} textAnchor="middle" fill="#5f6b7b" fontSize="10">{usd(mTot[i])}</text> : null}
              {i % every === 0 ? <text x={cx} y={H - 22} textAnchor="middle" fill="#5f6b7b" fontSize="11">{m.slice(5)}月</text> : null}
              {newYear ? <text x={cx} y={H - 6} textAnchor="middle" fill="#8a94a3" fontSize="11">{m.slice(0, 4)}</text> : null}
            </g>
          );
        })}
        {hov ? (() => {
          // 滑鼠指著的月份：合計＋每個軟體＋每一筆扣款
          const m = months[hov.i];
          const items = rows.filter((r) => r.date.slice(0, 7) === m).sort((a, b) => a.date.localeCompare(b.date));
          const lh = 18, bw2 = 250, shown = items.slice(0, 8), bh = 44 + Math.max(1, shown.length) * lh + (items.length > 8 ? lh : 0);
          const bx = hov.x + 14 + bw2 > W ? hov.x - 14 - bw2 : hov.x + 14;
          return (
            <g pointerEvents="none">
              <rect x={bx} y={T} width={bw2} height={bh} rx="10" fill="var(--card, #fff)" stroke="#d7dde6" style={{ filter: "drop-shadow(0 6px 16px rgba(31,39,51,.18))" }} />
              <text x={bx + 12} y={T + 20} fill="#1f2733" fontSize="12.5" fontWeight="600">{m.replace("-", " 年 ")} 月</text>
              <text x={bx + bw2 - 12} y={T + 20} textAnchor="end" fontSize="12" fontWeight="700" fill="#d0525f">−{usd(mTot[hov.i])} USD</text>
              {shown.length ? shown.map((r, j) => (
                <text key={j} x={bx + 12} y={T + 42 + j * lh} fontSize="11.5" fill="#4a5566">
                  <tspan fill={color.get(r.company)}>●</tspan> <tspan fill="#8a94a3">{r.date.slice(5).replace("-", "/")}</tspan> {r.company.length > 16 ? r.company.slice(0, 16) + "…" : r.company}
                  <tspan x={bx + bw2 - 12} textAnchor="end" fill="#d0525f">{r.usd < 0 ? "−" : "+"}{usd(Math.abs(r.usd))}</tspan>
                </text>
              )) : <text x={bx + 12} y={T + 42} fontSize="12" fill="#8a94a3">這個月沒有扣款</text>}
              {items.length > 8 ? <text x={bx + 12} y={T + 42 + 8 * lh} fontSize="11" fill="#8a94a3">…還有 {items.length - 8} 筆</text> : null}
            </g>
          );
        })() : null}
      </svg>
    );
  };

  return (
    <div>
      <div className="grid3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", marginBottom: 14 }}>
        <Kpi label="總開銷" v={total} />
        <Kpi label="平均每月" v={avg} note={`${months.length} 個月中有 ${active} 個月有扣款`} />
        <Kpi label="最近 12 個月" v={last12} />
        <Kpi label="花最多的軟體" text={list[0].name} sub={`${usd(list[0].total)} USD（${twd(list[0].total)}）`} note={`佔總開銷 ${Math.round((list[0].total / total) * 100)}%`} />
      </div>
      <h4 style={{ fontSize: 15, margin: "4px 0 6px" }}>每月花了多少（依軟體分色）</h4>
      <Zoomable height={H} axisWidth={AX} axis={axis} plot={plot} />
      <h4 style={{ fontSize: 15, margin: "18px 0 8px" }}>各軟體佔比</h4>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {list.map((x) => {
          const pct = total ? (x.total / total) * 100 : 0;
          return (
            <div key={x.name} className={"sw-item" + (hl === x.name ? " on" : "")} onMouseEnter={() => setHl(x.name)} onMouseLeave={() => setHl(null)} tabIndex={0} onFocus={() => setHl(x.name)} onBlur={() => setHl(null)}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", alignItems: "baseline", fontSize: 14 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: color.get(x.name), display: "inline-block" }} />
                <b style={{ fontWeight: 600 }}>{x.name}</b>
                <span className="num neg">{usd(x.total)} USD</span>
                <span className="num mut">{twd(x.total)}</span>
                <span className="mut" style={{ marginLeft: "auto", fontSize: 13 }}>{x.n} 筆 · {x.first} ～ {x.last}</span>
              </div>
              <div style={{ height: 8, background: "var(--soft)", borderRadius: 6, marginTop: 4, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: color.get(x.name), borderRadius: 6 }} />
              </div>
              <div className="num mut" style={{ fontSize: 12, marginTop: 2 }}>{pct.toFixed(1)}%</div>
              {hl === x.name ? (
                <div className="sw-detail">
                  {rows.filter((r) => r.company === x.name).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map((r, i) => (
                    <span key={i}><i className="mut">{r.date}</i><b className={r.usd < 0 ? "neg" : "pos"}>{r.usd < 0 ? "−" : "+"}{usd(Math.abs(r.usd))}</b></span>
                  ))}
                  {x.n > 12 ? <span className="mut">…還有 {x.n - 12} 筆</span> : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Kpi({ label, v, text, sub, note }: { label: string; v?: number; text?: string; sub?: string; note?: string }) {
  return (
    <div style={{ background: "var(--soft)", borderRadius: 12, padding: "10px 14px" }}>
      <div className="mut" style={{ fontSize: 13 }}>{label}</div>
      {text ? <b style={{ fontSize: 20, display: "block" }}>{text}</b> : <b className="num neg" style={{ fontSize: 22, display: "block" }}>{usd(v ?? 0)} <span style={{ fontSize: 12, opacity: .7 }}>USD</span></b>}
      <div className="num mut" style={{ fontSize: 12 }}>{sub ?? twd(v ?? 0)}</div>
      {note ? <div className="mut" style={{ fontSize: 12 }}>{note}</div> : null}
    </div>
  );
}
