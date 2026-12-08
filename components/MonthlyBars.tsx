// 每月對比長條圖：左邊花費、右邊出金（純 SVG）
export type Month = { m: string; cost: number; payout: number };

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US") + " USD";
const twd = (v: number) => "NT$" + Math.round(v * 32).toLocaleString("en-US");
const short = (v: number) => (v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : "$" + Math.round(v));

export default function MonthlyBars({ months, costLabel, payoutLabel }: { months: Month[]; costLabel: string; payoutLabel: string }) {
  if (!months.length) return <p className="mut">還沒有資料。</p>;
  const W = 1000, H = 280, L = 56, R = 10, T = 22, B = 40;
  const max = Math.max(1, ...months.flatMap((m) => [m.cost, m.payout]));
  const step = (W - L - R) / months.length;
  const bw = Math.max(3, Math.min(18, step * 0.36));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, max / 2, max];
  const every = Math.ceil(months.length / 12);
  const COST = "#d58a92", PAY = "#6fb3a1";
  const totC = months.reduce((a, m) => a + m.cost, 0), totP = months.reduce((a, m) => a + m.payout, 0);
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img"
        aria-label={`每月${costLabel}與${payoutLabel}，共 ${months.length} 個月`}>
        <text x={L - 8} y={T - 8} textAnchor="end" fill="#6f6f7c" fontSize="11">USD</text>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#34343f" : "#1b1b22"} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fill="#8a97a6" fontSize="12">{short(v)}</text>
          </g>
        ))}
        {months.map((m, i) => {
          const cx = L + step * i + step / 2;
          return (
            <g key={m.m}>
              <title>{`${m.m}\n${costLabel} ${usd(m.cost)}（${twd(m.cost)}）\n${payoutLabel} ${usd(m.payout)}（${twd(m.payout)}）`}</title>
              <rect x={cx - bw - 1} y={y(m.cost)} width={bw} height={Math.max(0, y(0) - y(m.cost))} rx={Math.min(4, bw / 2)} fill={COST} />
              <rect x={cx + 1} y={y(m.payout)} width={bw} height={Math.max(0, y(0) - y(m.payout))} rx={Math.min(4, bw / 2)} fill={PAY} />
              {i % every === 0 ? (
                <text x={cx} y={H - 18} textAnchor="middle" fill="#8a97a6" fontSize="12">{m.m.slice(2).replace("-", "/")}</text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13 }}>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: COST, borderRadius: 3 }} />{costLabel}<span className="num neg">{usd(totC)}</span><span className="num mut">（{twd(totC)}）</span></li>
        <li style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, background: PAY, borderRadius: 3 }} />{payoutLabel}<span className="num pos">{usd(totP)}</span><span className="num mut">（{twd(totP)}）</span></li>
        <li className="mut">出金 ÷ 花費 = <span className="num" style={{ color: "var(--ink)" }}>{totC ? Math.round((totP / totC) * 100) : 0}%</span></li>
      </ul>
    </div>
  );
}
