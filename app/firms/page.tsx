import { FIRMS, TIERS, FIRMS_UPDATED } from "@/lib/firms";
import Refs from "@/components/Refs";
import FirmList from "./FirmList";

export const dynamic = "force-dynamic";

export const metadata = { title: "PropFirm 資助考試整理 · TA PropFirm 交易助教" };

export default async function Firms({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const order = TIERS.map((x) => x.t);
  const list = [...FIRMS].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || (b.rating.count - a.rating.count) || b.uses - a.uses);
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <img className="hero-logo for-light" src="/brand/ta-sign-navy.webp" alt="TA" width={900} height={494} style={{ width: "min(180px,45vw)" }} /><img className="hero-logo for-dark" src="/brand/ta-sign.webp" alt="" aria-hidden="true" width={900} height={494} style={{ width: "min(180px,45vw)" }} />
          <h1>PropFirm 資助考試整理</h1>
          <p>華語交易員最常用的考試公司，規則、帳戶規模與出金條件用 <span className="ok-mark">✔</span> <span className="no-mark">✘</span> 一眼看懂</p>
        </div>
      </div>
      <div className="wrap band">
        <FirmList key={cat ?? ""} firms={list} loggedIn initial={cat} />
        <Refs updated={FIRMS_UPDATED} extra="名單只收台灣可以報名的公司 · OP～T4＝評價＋華語圈口碑的 TA 綜合判斷 · 每週一更新" items={[
          { label: "各家 PropFirm 官方網站", href: "", note: "規則、帳戶規模、價格與限制國家（每家詳細頁都有連結）" },
          { label: "PropFirmMatch", href: "https://propfirmmatch.com", note: "認證交易員評分、評論數與規則整理" },
          { label: "Trustpilot", href: "https://www.trustpilot.com", note: "PropFirmMatch 未收錄的公司改用 Trustpilot 評分" },
        ]} />
        <div className="note">TA 幫大家整理華語區目前最划算的折扣碼與資源，標示「TA 合作」的為合作對象。規則每週自動查證，以官網為準。歡迎 PropFirm、券商與 KOL 洽談合作，詳見 <a href="/affiliate">折扣碼說明</a></div>
      </div>
    </main>
  );
}
