import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = pageMeta("/affiliate", "折扣碼說明", "TA 整理的 PropFirm、券商與工具折扣碼，以及推薦連結與合作回饋的說明");

export default function Affiliate() {
  return (
    <LegalPage title="折扣碼說明" updated="2026-12-10">
      <h2>一、折扣碼與合作</h2>
      <p>網站上的折扣碼與資源，是 TA 幫大家整合華語區目前能找到最划算的 code，讓大家用更低的價格購買考試、訂閱或工具。使用折扣碼不會讓你多付任何費用</p>
      <p>部分券商、PropFirm 或工具與 TA 有合作（卡片上會標示「TA 合作」，按鈕旁也會寫「含推薦連結」）。透過這些推薦連結、折扣碼或邀請碼註冊或購買，TA 可能因此獲得回饋，這是支持網站免費營運的方式之一；合作關係不會影響我們整理資訊的方式</p>
      <p><b>歡迎合作：</b>PropFirm、券商、交易工具或 KOL 想談合作、提供專屬折扣碼或刊登廣告，歡迎到 <Link href="/help">聯絡我們</Link> 或寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
      <h2>二、排名代表什麼</h2>
      <p>PropFirm 資助考試整理的排名依折扣碼使用量排序，反映的是大家實際使用的多寡，不是品質評分，也不是推薦或保證</p>
      <h2>三、整理不代表保證</h2>
      <ul>
        <li>TA 整理的 ✔ ✘ 規則是資訊整理，不是投資建議，也不是對任何公司的背書</li>
        <li>PropFirm、交易所與工具的規則、價格、出金條件隨時可能改變，購買前請以各公司官網最新公告為準</li>
        <li>你與第三方公司之間的考試、出金與帳戶問題，由該公司依其條款負責；<b>TA 不對第三方公司的履約、出金或營運結果負保證責任</b>，也不經手你的付款或資金</li>
      </ul>
      <h2>四、廣告與推廣標示</h2>
      <p>網站上的廣告會標示「AD」，合作對象會標示「TA 合作」；論壇中 KOL 或交易員發布的推廣內容，由發布者自行負責並須清楚標示</p>
      <h2>五、資訊有誤怎麼辦</h2>
      <p>發現折扣碼失效或規則有誤，歡迎到 <Link href="/help#contact">聯絡我們</Link> 告訴我們</p>
    </LegalPage>
  );
}
