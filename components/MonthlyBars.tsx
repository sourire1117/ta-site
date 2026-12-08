"use client";
// 每月對比長條圖：可以選年份／區間，也可以左右滑動（純 SVG）
import { useEffect, useMemo, useRef, useState } from "react";

export type Month = { m: string; cost: number; soft: number; payout: number };

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US") + " USD";
const twd = (v: number) => "NT$" + Math.round(v * 32).toLocaleString("en-US");
const short = (v: number) => (v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : "$" + Math.round(v));

export default function MonthlyBars({ months, costLabel, payoutLabel }: { months: Month[]; costLabel: string; payoutLabel: string }) {
  const years = useMemo(() => [...new Set(months.map((m) => m.m.slice(0, 4)))], [months]);
  const [range, setRange] = useState("all");
  const box = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => {
    if (range === "all") return months;
    if (range === "12") return months.slice(-12);
    if (range === "6") return months.slice(-6);
    return months.filter((m) => m.m.startsWith(range));
  }, [months, range]);
  // 一進來先捲到最新的月份
  useEffect(() => { const el = box.current; if (el) el.scrollLeft = el.scrollWidth; }, [shown]);

  if (!months.length) return <p className="mut">還沒有資料。</p>;
  const COL = 80, L = 56, R = 12, T = 28, B = 40, H = 320;
  const W = Math.max(700, L + R + COL * shown.length);
  const max = Math.max(1, ...shown.flatMap((m) => [m.cost, m.soft, m.payout]));
  const step = (W - L - R) / shown.length;
  const bw = Math.max(5, Math.min(16, step * 0.24));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const COST = "#e58a95", SOFT = "#6f9be6", PAY = "#5fb89a";
  const totS = shown.reduce((a, m) => a + m.soft, 0), totC = shown.reduce((a, m) => a + m.cost, 0), totP = shown.reduce((a, m) => a + m.payout, 0);
  const opts: [string, string][] = [["all", "全部"], ["12", "近 12 個月"], ["6", "近 6 個月"], ...years.map((y): [string, string] => [y, y + " 年"])];

  return (
    <div>
      <div role="group" aria-label="選擇區間" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {opts.map(([k, t]) => (
          <button key={k} type="button" className="btn sm" aria-pressed={range === k} onClick={() => setRange(k)}
            style={range === k ? { background: "var(--soft)", borderColor: "#bcd0ee", color: "var(--acc2)", fontWeight: 600 } : undefined}>{t}</button>
        ))}
      </div>
      <div ref={box} style={{ overflowX: "auto", paddingBottom: 6 }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: "block", maxWidth: "none" }} role="img"
          aria-label={`每月${costLabel}與${payoutLabel}，共 ${shown.length} 個月`}>
          <text x={L - 8} y={12} textAnchor="end" fill="#8a94a3" fontSize="11">USD</text>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#c9d3e0" : "#eef1f5"} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" fill="#8a94a3" fontSize="12">{short(v)}</text>
            </g>
          ))}
          {shown.map((m, i) => {
            const cx = L + step * i + step / 2;
            const newYear = i === 0 || m.m.endsWith("-01");
            return (
              <g key={m.m}>
                <title>{`${m.m}\n${costLabel} ${usd(m.cost)}（${twd(m.cost)}）\n交易輔助軟體 ${usd(m.soft)}（${twd(m.soft)}）\n${payoutLabel} ${usd(m.payout)}（${twd(m.payout)}）`}</title>
                <rect x={cx - step / 2} y={T} width={step} height={H - T - B} fill="transparent" />
                {([[m.cost, COST, "#b8606b", -1.5], [m.soft, SOFT, "#3f6fc4", -0.5], [m.payout, PAY, "#3d8f73", 0.5]] as const).map(([v, c, tc, k], j) => {
                  const x0 = cx + k * (bw + 2);
                  return (
                    <g key={j}>
                      <rect x={x0} y={y(v)} width={bw} height={Math.max(0, y(0) - y(v))} rx={Math.min(3, bw / 2)} fill={c} />
                      {v ? <text x={x0 + bw / 2} y={y(v) - 4 - (j === 1 ? 10 : 0)} textAnchor="middle" fill={tc} fontSize="9">{short(v)}</text> : null}
                    </g>
                  );
                })}
                <text x={cx} y={H - 22} textAnchor="middle" fill="#5f6b7b" fontSize="12">{m.m.slice(5)}月</text>
                {newYear ? <text x={cx} y={H - 6} textAnchor="middle" fill="#8a94a3" fontSize="11">{m.m.slice(0, 4)}</text> : null}
              </g>
            );
          })}
        </svg>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13 }}>
        <li className="mut">{shown[0]?.m} ～ {shown[shown.length - 1]?.m}</li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: COST, borderRadius: 3 }} />{costLabel}<span className="num neg">{usd(totC)}</span><span className="num mut">（{twd(totC)}）</span></li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: SOFT, borderRadius: 3 }} />交易輔助軟體<span className="num neg">{usd(totS)}</span><span className="num mut">（{twd(totS)}）</span></li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: PAY, borderRadius: 3 }} />{payoutLabel}<span className="num pos">{usd(totP)}</span><span className="num mut">（{twd(totP)}）</span></li>
        <li className="mut">出金 ÷ 花費 = <span className="num" style={{ color: "var(--ink)" }}>{totC ? Math.round((totP / totC) * 100) : 0}%</span></li>
      </ul>
    </div>
  );
}
