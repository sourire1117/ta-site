// 每月累積折線圖（Notion 風格）：每個月一個點，點上標金額，線下淡淡的面積。純 SVG。
export type MSeries = { name: string; color: string; values: (number | null)[] };

const wan = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "−" : "";
  return a >= 10000 ? `${s}US$${(a / 10000).toFixed(1)}萬` : `${s}US$${Math.round(a).toLocaleString("en-US")}`;
};
const usd = (v: number) => (v < 0 ? "−" : "") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");
const twd = (v: number) => (v < 0 ? "−" : "") + "NT$" + Math.round(Math.abs(v) * 32).toLocaleString("en-US");

export default function MonthlyLine({ months, series, height = 300, labels = true }: { months: string[]; series: MSeries[]; height?: number; labels?: boolean }) {
  const vals = series.flatMap((s) => s.values.filter((v): v is number => v != null));
  if (months.length < 2 || !vals.length) return <p className="mut">紀錄還不夠畫曲線。</p>;
  const W = 760, H = height, L = 64, R = 40, T = 24, B = 56;
  const rawLo = Math.min(0, ...vals), rawHi = Math.max(0, ...vals);
  const raw = (rawHi - rawLo) / 4 || 1, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw)!;
  const lo = Math.floor(rawLo / step) * step, hi = Math.ceil(rawHi / step) * step || step;
  const x = (i: number) => L + ((W - L - R) * i) / (months.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + step * i);
  const every = Math.max(1, Math.ceil(months.length / 30));
  const labelEvery = Math.max(1, Math.ceil(months.length / 18));
  return (
    <div>
      <div style={{ overflowX: "auto" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: Math.max(560, months.length * 34), height: "auto", display: "block" }} role="img"
        aria-label={series.map((s) => { const v = [...s.values].reverse().find((n) => n != null) ?? 0; return `${s.name} ${usd(v)} USD`; }).join("，")}>
        <text x={L - 8} y={12} textAnchor="end" fill="#8a94a3" fontSize="11">USD</text>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#eef1f5" />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fill="#8a94a3" fontSize="11">{wan(v)}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="#c9d3e0" strokeDasharray="4 4" />
        {months.map((m, i) => (i % every === 0 || i === months.length - 1 ? (
          <text key={m} x={x(i)} y={H - B + 16} fill="#5f6b7b" fontSize="11" textAnchor="end" transform={`rotate(-40 ${x(i)} ${H - B + 16})`}>{m}</text>
        ) : null))}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v), v] as const)).filter((p): p is readonly [number, number, number] => !!p);
          if (!pts.length) return null;
          const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
          const area = `${line}L${pts[pts.length - 1][0].toFixed(1)},${y(0).toFixed(1)}L${pts[0][0].toFixed(1)},${y(0).toFixed(1)}Z`;
          return (
            <g key={s.name}>
              <path d={area} fill={s.color} opacity={series.length > 1 ? 0.06 : 0.1} />
              <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              {pts.map((p, i) => (
                <g key={i}>
                  <circle cx={p[0]} cy={p[1]} r="2.6" fill="#fff" stroke={s.color} strokeWidth="1.6">
                    <title>{`${s.name}　${usd(p[2])} USD（${twd(p[2])}）`}</title>
                  </circle>
                  {labels && (i % labelEvery === 0 || i === pts.length - 1) ? (
                    <text x={p[0]} y={p[1] + (si % 2 ? 14 : -8)} textAnchor="middle" fill="#7d8796" fontSize="9.5">{wan(p[2])}</text>
                  ) : null}
                </g>
              ))}
            </g>
          );
        })}
      </svg>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13 }}>
        {series.map((s) => {
          const v = [...s.values].reverse().find((n) => n != null) ?? 0;
          return (
            <li key={s.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 14, height: 2, background: s.color, borderRadius: 2 }} />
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
