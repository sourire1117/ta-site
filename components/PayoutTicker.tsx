import Icon from "@/components/Icon";
// 頁首下方的出金跑馬燈（只放 TA 認證過的出金）
import Link from "next/link";
import type { Payout } from "@/lib/payouts";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");

export default function PayoutTicker({ items }: { items: Payout[] }) {
  if (!items.length) return null;
  const row = items.map((p) => (
    <Link key={p.id} href={`/traders#p-${p.id}`} className="tick" style={{ color: "inherit", textDecoration: "none" }}><Icon name="party" size={14} className="tick-ic" /> <b>{p.trader}</b> 在 <b>{p.firm}</b> 出金 <b className="pos">{usd(p.amount_usd)} USD</b> <span className="mut">· {p.payout_date.slice(5).replace("-", "/")} · ✔ TA 認證</span></Link>
  ));
  return (
    <div className="ticker" role="region" aria-label="最新認證出金">
      <div className="ticker-track">{row}<span aria-hidden="true" style={{ display: "contents" }}>{row}</span></div>
    </div>
  );
}
