import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = { title: "服務條款 · TA 交易助教" };

export default function Terms() {
  return (
    <LegalPage title="服務條款" updated="2026-12-08">
      <h2>一、服務內容</h2>
      <p>TA 交易助教（以下稱「本站」）提供 PropFirm 考試、券商與交易輔助軟體的<b>資金紀錄工具</b>、PropFirm 資訊整理、出金論壇與折扣碼資訊。使用本站即表示你同意本條款與 <Link href="/privacy">隱私權政策</Link>。</p>
      <h2>二、交易免責聲明</h2>
      <ul>
        <li>本站是<b>資金紀錄與資訊整理工具</b>，不是投資顧問，不提供任何投資建議，也<b>不保證任何交易成果</b>或考試通過。</li>
        <li>交易有風險，可能損失全部資金。是否報名考試、交易或入金，由你自行判斷並承擔結果。</li>
        <li>PropFirm與券商的規則、價格、出金條件會變動，請以各官網最新公告為準。本站整理的內容可能有延遲或錯誤。</li>
        <li>帳本的盈虧、匯率換算（固定 1 USD = 32 TWD）與 AI 讀出的金額僅供參考，請自行核對。</li>
      </ul>
      <h2>三、推廣分潤揭露</h2>
      <p>完整說明請見 <Link href="/affiliate">Affiliate Disclosure</Link>。</p>
      <p>本站部分 PropFirm連結與折扣碼是推廣連結。你透過這些連結或折扣碼購買時，本站或合作的 KOL 可能獲得佣金，<b>不會讓你多付錢</b>。排行依折扣碼使用量排序，並不代表本站推薦或保證該公司。</p>
      <h2>四、帳號與使用規範</h2>
      <ul>
        <li>只能用自己的 Google 帳號登入，請妥善保管你的 Google 帳號。</li>
        <li>不得上傳他人的個人資料、偽造的出金證明，或任何違法內容。</li>
        <li>不得以程式大量存取、攻擊、干擾本站運作，或嘗試讀取他人資料。</li>
        <li>出金論壇的認證只代表本站確認過考試或出金紀錄，不代表本站為其交易能力背書；本站不經手任何課程販售。</li>
      </ul>
      <h2>五、資料歸屬</h2>
      <p>你輸入的帳本資料屬於你本人。你可以隨時刪除；本站只在提供服務所需的範圍內使用（詳見 <Link href="/privacy">隱私權政策</Link>）。</p>
      <h2>六、停權與終止</h2>
      <p>若違反本條款，本站可以先通知、限制功能，情節重大時得停用帳號。你也可以隨時到 <Link href="/account">帳戶與資料</Link> 刪除資料或申請刪除帳戶。</p>
      <h2>七、責任限制</h2>
      <p>本站以「現況」提供服務，會盡力維持正常運作與資料安全，但不保證服務不中斷或完全沒有錯誤。對於因使用或無法使用本站所產生的交易損失，本站不負賠償責任，法律另有規定者除外。</p>
      <h2>八、條款修改與準據法</h2>
      <p>本條款若有修改會在此頁更新日期。本條款以中華民國法律為準據法。</p>
      <h2>九、聯絡方式</h2>
      <p>有任何問題，請到 <Link href="/help">Support & FAQ</Link> 留言，或寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a>。</p>
    </LegalPage>
  );
}
