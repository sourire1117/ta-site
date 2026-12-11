import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = pageMeta("/cookies", "Cookie 政策", "TA PropFirm 交易助教使用的 Cookie 與追蹤技術說明");

export default function Cookies() {
  return (
    <LegalPage title="Cookie 政策" updated="2026-12-08">
      <h2>一、什麼是 Cookie</h2>
      <p>Cookie 是網站存在你瀏覽器裡的小檔案，用來記住登入狀態等資訊</p>
      <h2>二、我們使用的 Cookie</h2>
      <ul>
        <li><b>必要 Cookie（登入）：</b>由 Supabase 設定，用來維持你的 Google 登入狀態。沒有它就無法使用帳本，因此無法關閉。登出後即失效</li>
      </ul>
      <ul>
        <li><b>瀏覽器本機儲存（localStorage）：</b>記住你選的深色／淺色模式（ta-theme）、圖表收起或展開（ta-fold）等介面偏好，只存在你自己的瀏覽器，不會傳給本站伺服器</li>
      </ul>
      <p>目前本站<b>沒有使用</b>廣告追蹤、再行銷或第三方分析 Cookie</p>
      <h2>三、第三方資源</h2>
      <ul>
        <li><b>Google Fonts：</b>網頁字型從 Google 載入，你的瀏覽器會連線到 Google 伺服器（會傳送 IP 位址等基本連線資訊），但不會設定追蹤 Cookie</li>
        <li><b>Google 登入：</b>按下「用 Google 登入」後會前往 Google 頁面，Google 會依其自身政策使用 Cookie</li>
      </ul>
      <h2>四、未來若加入分析工具</h2>
      <p>若未來加入流量分析或其他追蹤技術，會先更新本頁，並在需要時徵求你的同意</p>
      <h2>五、如何管理 Cookie</h2>
      <p>你可以在瀏覽器設定中刪除或封鎖 Cookie，但封鎖必要 Cookie 會導致無法登入。更多資料處理方式請見 <Link href="/privacy">隱私權政策</Link></p>
    </LegalPage>
  );
}
