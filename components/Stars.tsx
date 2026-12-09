// 星等顯示（Trustpilot／App Store／Google Play）（score 為 null 代表平台隱藏評分）
type R = { source: string; score: number | null; count: number; url: string; note?: string; few?: boolean };

export default function Stars({ r, compact = false }: { r?: R; compact?: boolean }) {
  if (!r) return null;
  const n = (v: number) => v.toLocaleString("en-US");
  const short = (v: number) => v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e4 ? `${+(v / 1e3).toFixed(0)}K` : n(v);
  if (r.score == null && r.few) {
    return (
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="stars none" title={r.note}>
        <span className="star-q" aria-hidden="true">？？？？？</span> <span>評論未滿門檻</span>
      </a>
    );
  }
  if (r.score == null) {
    return (
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="stars none" title={r.note}>
        <span className="star-mystery" aria-hidden="true"><span className="sm-bg">★★★★★</span><span className="sm-fg">★★★★★</span></span><b className="sm-q">?</b> <span>{r.count ? `評分隱藏 · ${n(r.count)} 則評價` : "尚無評價"}</span>
      </a>
    );
  }
  const pct = Math.max(0, Math.min(100, (r.score / 5) * 100));
  return (
    <a href={r.url} target="_blank" rel="noopener noreferrer" className="stars" title={`${r.source} ${r.score} 星，${n(r.count)} 則評價${r.note ? `（${r.note}）` : ""}`}>
      <span className="star-bar" aria-hidden="true"><span className="star-bg">★★★★★</span><span className="star-fg" style={{ width: `${pct}%` }}>★★★★★</span></span>
      <b>{r.score.toFixed(1)}</b>
      <span className="mut">{compact ? `(${short(r.count)}${r.source === "Trustpilot" || r.source === "PropFirmMatch" ? "" : ` · ${r.source}`})` : `· ${n(r.count)} 則${r.source === "PropFirmMatch" ? "" : ` ${r.source}`}評價`}</span>
    </a>
  );
}
