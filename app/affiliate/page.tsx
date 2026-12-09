import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = { title: "折扣碼說明 · TA PropFirm 交易助教" };

export default function Affiliate() {
  return (
    <LegalPage title="折扣碼說明" updated="2026-12-09">
      <h2>一、TA 不收取折扣碼佣金</h2>
      <p><b>TA 不會從任何折扣碼或連結收取佣金或分潤。</b>網站上的折扣碼與資源，是 TA 幫大家整合華語區目前能找到最便宜的 code，讓大家用最低價購買考試、訂閱或工具。</p>
      <h2>二、排名代表什麼</h2>
      <p>PropFirm 資助考試整理的排名依折扣碼使用量排序，反映的是大家實際使用的多寡，不是品質評分，也不是推薦或保證。</p>
      <h2>三、整理不代表保證</h2>
      <ul>
        <li>TA 整理的 ✔ ✘ 規則是資訊整理，不是投資建議，也不是對任何公司的背書。</li>
        <li>PropFirm、交易所與工具的規則、價格、出金條件隨時可能改變，購買前請以各公司官網最新公告為準。</li>
        <li>你與第三方公司之間的考試、出金與帳戶問題，由該公司依其條款負責；<b>TA 不對第三方公司的履約、出金或營運結果負保證責任</b>，也不經手你的付款或資金。</li>
      </ul>
      <h2>四、若未來有合作</h2>
      <p>若日後 TA 與任何公司有付費合作或收取佣金，會先更新本頁並在相關頁面清楚標示。</p>
      <h2>五、資訊有誤怎麼辦</h2>
      <p>發現折扣碼失效或規則有誤，歡迎到 <Link href="/help#contact">Support & FAQ</Link> 告訴我們。</p>
    </LegalPage>
  );
}
