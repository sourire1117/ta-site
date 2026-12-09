import { FIRMS, TIERS, FIRMS_UPDATED } from "@/lib/firms";
import Refs from "@/components/Refs";
import FirmList from "./FirmList";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "PropFirm 資助考試整理 · TA PropFirm 交易助教" };

export default async function Firms({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const { data: auth } = await (await supabaseServer()).auth.getUser();
  const order = TIERS.map((x) => x.t);
  const list = [...FIRMS].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || (b.rating.count - a.rating.count) || b.uses - a.uses);
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <img className="hero-logo" src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} style={{ width: "min(180px,45vw)" }} />
          <h1>PropFirm 資助考試整理</h1>
          <p>華語交易員最常用的考試公司，規則、帳戶規模與出金條件用 ✔ ✘ 一眼看懂。</p>
          <p className="hero-note">名單只收台灣可以報名的公司 · OP～T4＝評價＋華語圈口碑的 TA 綜合判斷 · 每週一更新</p>
        </div>
      </div>
      <div className="wrap band">
        {!auth.user ? <div className="demo-note">排名、折扣碼和官網都可以直接看；<b>各家詳細規則與帳戶規模</b>登入後就能查看 · <button className="linkish" data-login="/firms">使用 Google 登入</button> <span className="free-tag sm">免費</span></div> : null}
        <FirmList key={cat ?? ""} firms={list} loggedIn={!!auth.user} initial={cat} />
        <Refs updated={FIRMS_UPDATED} items={[
          { label: "各家 PropFirm 官方網站", href: "", note: "規則、帳戶規模、價格與限制國家（每家詳細頁都有連結）" },
          { label: "PropFirmMatch", href: "https://propfirmmatch.com", note: "認證交易員評分、評論數與規則整理" },
          { label: "Trustpilot", href: "https://www.trustpilot.com", note: "PropFirmMatch 未收錄的公司改用 Trustpilot 評分" },
        ]} />
        <div className="note">TA 不收取任何折扣碼佣金，只是幫大家整理華語區目前最便宜的折扣碼與資源。規則每週自動查證，以官網為準。</div>
      </div>
    </main>
  );
}
