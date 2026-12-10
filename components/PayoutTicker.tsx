import Icon from "@/components/Icon";
// 頁首下方的跑馬燈：TA 認證過的出金，每 3 筆之間穿插一則廣告（data/ads.json）
import Link from "next/link";
import type { Payout } from "@/lib/payouts";
import ADS from "@/data/ads.json";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
type Ad = { active: boolean; brand: string; text: string; code: string; badge: string; href: string };

export default function PayoutTicker({ items }: { items: Payout[] }) {
  const ads = (ADS.ads as Ad[]).filter((a) => a.active);
  if (!items.length && !ads.length) return null;
  const out: React.ReactNode[] = [];
  items.forEach((p, i) => {
    out.push(<Link key={"p" + p.id} href={`/traders#p-${p.id}`} className="tick" style={{ color: "inherit", textDecoration: "none" }}><Icon name="party" size={14} className="tick-ic" /> <b>{p.trader}</b> 在 <b>{p.firm}</b> 出金 <b className="pos">{usd(p.amount_usd)} USD</b> <span className="mut">· {p.payout_date.slice(5).replace("-", "/")} · ✔ TA 認證</span></Link>);
    const a = ads.length && (i + 1) % 3 === 0 ? ads[Math.floor(i / 3) % ads.length] : null;
    if (a) out.push(
      <Link key={"a" + i} href={a.href} className="tick tick-ad">
        <span className="ad-tag">AD</span><b className="ad-brand">{a.brand}</b>{a.text}{a.code ? <b className="ad-code">{a.code}</b> : null}{a.badge ? <span className="ad-badge">{a.badge}</span> : null}
      </Link>
    );
  });
  if (!items.length) ads.forEach((a, i) => out.push(<Link key={"a" + i} href={a.href} className="tick tick-ad"><span className="ad-tag">AD</span><b className="ad-brand">{a.brand}</b>{a.text}{a.badge ? <span className="ad-badge">{a.badge}</span> : null}</Link>));
  return (
    <div className="ticker" role="region" aria-label="最新認證出金與優惠">
      <div className="ticker-track">{out}<span aria-hidden="true" style={{ display: "contents" }}>{out}</span></div>
    </div>
  );
}
