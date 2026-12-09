// Trustpilot 星等顯示（score 為 null 代表平台隱藏評分）
type R = { source: string; score: number | null; count: number; url: string; note?: string };

export default function Stars({ r, compact = false }: { r?: R; compact?: boolean }) {
  if (!r) return null;
  const n = (v: number) => v.toLocaleString("en-US");
  if (r.score == null) {
    return (
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="stars none" title={r.note}>
        <span>☆☆☆☆☆</span> <span>{r.count ? `評分隱藏 · ${n(r.count)} 則評價` : "尚無評價"}</span>
      </a>
    );
  }
  const pct = Math.max(0, Math.min(100, (r.score / 5) * 100));
  return (
    <a href={r.url} target="_blank" rel="noopener noreferrer" className="stars" title={`${r.source} ${r.score} 星，${n(r.count)} 則評價`}>
      <span className="star-bar" aria-hidden="true"><span className="star-bg">★★★★★</span><span className="star-fg" style={{ width: `${pct}%` }}>★★★★★</span></span>
      <b>{r.score.toFixed(1)}</b>
      <span className="mut">{compact ? `(${n(r.count)})` : `· ${n(r.count)} 則 ${r.source} 評價`}</span>
    </a>
  );
}
