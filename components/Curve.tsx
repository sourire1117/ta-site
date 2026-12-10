import { TWD_RATE } from "@/lib/constants";
// 伺服器端畫的累積折線圖（純 SVG，不需要套件）。支援多條線，X 軸依日期。
export type Series = { name: string; color: string; points: { d: string; v: number }[]; bold?: boolean };

export const PALETTE = ["#8fb0d4", "#6fb3a1", "#cbb07a", "#d58a92", "#a99bd1", "#7fc4c9", "#d9a477", "#9fbf7a", "#c98bb9", "#b7c2cc", "#e0c36a", "#7d9fd8", "#c7a08e"];

const fmt = (v: number) => (v < 0 ? "−" : "") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");
const twd = (v: number) => (v < 0 ? "−" : "") + "NT$" + Math.round(Math.abs(v) * TWD_RATE).toLocaleString("en-US") + " 新台幣";

export default function Curve({ series, height = 260 }: { series: Series[]; height?: number }) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 2) return <p className="mut">紀錄還不夠畫曲線</p>;
  const W = 1000, H = height, L = 64, R = 16, T = 28, B = 28;
  const t = (d: string) => new Date(d + "T00:00:00Z").getTime();
  const t0 = Math.min(...all.map((p) => t(p.d))), t1 = Math.max(...all.map((p) => t(p.d)));
  const lo = Math.min(0, ...all.map((p) => p.v)), hi = Math.max(0, ...all.map((p) => p.v));
  const x = (d: string) => L + ((W - L - R) * (t(d) - t0)) / (t1 - t0 || 1);
  const y = (v: number) => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1));
  // 圓滑曲線（單調三次插值，不會畫出超過實際數值的凸起）；同一天的多筆合併成當天最後的數值
  const path = (raw: Series["points"]) => {
    const byDay = new Map<string, number>();
    raw.forEach((p) => byDay.set(p.d, p.v));
    const P = [...byDay].map(([d, v]) => [x(d), y(v)] as [number, number]);
    if (P.length === 1) return `M${P[0][0]},${P[0][1]}h2`;
    const n = P.length, dx: number[] = [], m: number[] = [], tg: number[] = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0] || 1e-6; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
    tg[0] = m[0]; tg[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) tg[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      d += `C${(P[i][0] + h).toFixed(1)},${(P[i][1] + h * tg[i]).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)},${(P[i + 1][1] - h * tg[i + 1]).toFixed(1)} ${P[i + 1][0].toFixed(1)},${P[i + 1][1].toFixed(1)}`;
    }
    return d;
  };
  const ticks = [lo, (lo + hi) / 2, hi].filter((v, i, a) => a.indexOf(v) === i);
  const years: string[] = [];
  for (let yr = new Date(t0).getUTCFullYear() + 1; yr <= new Date(t1).getUTCFullYear(); yr++) years.push(`${yr}-01-01`);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img"
        aria-label={series.map((s) => `${s.name} ${fmt(s.points[s.points.length - 1]?.v ?? 0)} USD`).join("，")}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#34343f" : "#1b1b22"} strokeDasharray={v === 0 ? "4 4" : undefined} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fill="#8a97a6" fontSize="12">{fmt(v)}</text>
          </g>
        ))}
        <text x={L - 8} y={12} textAnchor="end" fill="#6f6f7c" fontSize="11">USD</text>
        {lo < 0 && hi > 0 ? (
          <g>
            <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="#5a4a8a" strokeDasharray="5 4" />
            <text x={L - 8} y={y(0) + 4} textAnchor="end" fill="#c4b5fd" fontSize="12">回水線 0</text>
          </g>
        ) : null}
        {years.map((d) => (
          <g key={d}>
            <line x1={x(d)} x2={x(d)} y1={T} y2={H - B} stroke="#1b1b22" />
            <text x={x(d) + 4} y={H - 8} fill="#8a97a6" fontSize="12">{d.slice(0, 4)}</text>
          </g>
        ))}
        {years.length && x(years[0]) - L < 70 ? null : <text x={L} y={H - 8} fill="#8a97a6" fontSize="12">{new Date(t0).toISOString().slice(0, 7)}</text>}
        <defs>
          {series.map((s, i) => (
            <linearGradient key={i} id={`g${i}-${s.name.length}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {series.length === 1 ? (
          <path d={`${path(series[0].points)}V${y(lo)}H${x(series[0].points[0].d)}Z`} fill={`url(#g0-${series[0].name.length})`} stroke="none" />
        ) : null}
        {[...series].reverse().map((s) => (
          <path key={s.name} d={path(s.points)} fill="none" stroke={s.color} strokeWidth={s.bold ? 3 : 2} strokeLinejoin="round" strokeLinecap="round" opacity={s.bold ? 1 : 0.85} />
        ))}
      </svg>
      {series.length ? (
        <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 16px", fontSize: 13 }}>
          {[...series].sort((a, b) => (a.points.at(-1)?.v ?? 0) - (b.points.at(-1)?.v ?? 0)).map((s) => {
            const v = s.points.at(-1)?.v ?? 0;
            return (
              <li key={s.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 14, height: 3, background: s.color, borderRadius: 2 }} />
                <span>{s.name}</span>
                <span className={"num " + (v < 0 ? "neg" : "pos")}>{fmt(v)} USD</span>
                <span className="num mut">（{twd(v)}）</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
