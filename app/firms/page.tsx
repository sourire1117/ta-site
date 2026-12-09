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
          <p>台港澳華語交易員最常用的考試公司，每家規則用 ✔ ✘ 一眼看懂。⭐ 星等一律照 Trustpilot；OP、T1～T4 分級則是 TA 的綜合判斷：以 Trustpilot 評分與評價數為底，再加上華語圈交易員的實際口碑（論壇與社群討論、出金經驗、客服、規則對亞洲時段是否友善），所以分級和星等不一定完全一致。</p>
        </div>
      </div>
      <div className="wrap band">
        <FirmList firms={list} />
        <div className="note">TA 不收取任何折扣碼佣金，只是幫大家整理華語區目前最便宜的折扣碼與資源。規則每週自動查證，以官網為準。</div>
      </div>
    </main>
  );
}
