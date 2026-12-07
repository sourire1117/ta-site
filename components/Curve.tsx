// 伺服器端畫的累積折線圖（純 SVG，不需要套件）
export default function Curve({ points }: { points: { d: string; v: number }[] }) {
  const W = 1000, H = 260, P = 40;
  const vs = points.map((p) => p.v);
  const lo = Math.min(0, ...vs), hi = Math.max(0, ...vs);
  const y = (v: number) => P / 2 + (H - P) * (1 - (v - lo) / (hi - lo || 1));
  const x = (i: number) => P + ((W - P * 1.5) * i) / Math.max(1, points.length - 1);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const last = points[points.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }} role="img" aria-label={`累積損益，最新 ${Math.round(last.v)} 美元`}>
      <line x1={P} x2={W - P / 2} y1={y(0)} y2={y(0)} stroke="#34465a" strokeDasharray="4 4" />
      <text x={P - 6} y={y(0) + 4} textAnchor="end" fill="#8a97a6" fontSize="12">0</text>
      <text x={P} y={H - 2} fill="#8a97a6" fontSize="12">{points[0].d}</text>
      <text x={W - P / 2} y={H - 2} textAnchor="end" fill="#8a97a6" fontSize="12">{last.d}</text>
      <path d={path} fill="none" stroke={last.v < 0 ? "#d58a92" : "#6fb3a1"} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}
