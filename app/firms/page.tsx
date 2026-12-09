import { FIRMS, TIERS } from "@/lib/firms";
import FirmList from "./FirmList";

export const metadata = { title: "PropFirm 資助考試整理 · TA 交易助教" };

export default function Firms() {
  const order = TIERS.map((x) => x.t);
  const list = [...FIRMS].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || (b.rating.count - a.rating.count) || b.uses - a.uses);
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <img className="hero-logo" src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} style={{ width: "min(180px,45vw)" }} />
          <h1>PropFirm 資助考試整理</h1>
          <p>華語交易員最常用的考試公司，規則、帳戶規模與出金條件用 ✔ ✘ 一眼看懂。</p>
          <p className="hero-note">⭐ 星等照 PropFirmMatch 認證評論 · 名單＝PFM 上接受台灣交易員的公司 · OP～T4＝評價＋華語圈口碑的 TA 綜合判斷</p>
        </div>
      </div>
      <div className="wrap band">
        <FirmList firms={list} />
        <div className="note">TA 不收取任何折扣碼佣金，只是幫大家整理華語區目前最便宜的折扣碼與資源。規則每週自動查證，以官網為準。</div>
      </div>
    </main>
  );
}
