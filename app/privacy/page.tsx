import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = { title: "隱私權政策 · TA PropFirm 交易助教" };

export default function Privacy() {
  return (
    <LegalPage title="隱私權政策" updated="2026-12-08">
      <h2>一、我們蒐集哪些資料</h2>
      <ul>
        <li><b>Google 帳號基本資料：</b>你用 Google 登入時，Google 提供的名字、Email、大頭照。本站不會拿到、也不保存你的 Google 密碼。</li>
        <li><b>你自己輸入的帳本資料：</b>日期、公司、分類、類型、金額、帳戶規模、備註。</li>
        <li><b>你上傳的發票或出金截圖：</b>只用來讓 AI 讀出金額與日期，讀完就丟掉，本站不保存圖片或 PDF 原檔。</li>
        <li><b>聯絡表單：</b>你填寫的 Email 與留言內容。</li>
        <li><b>使用紀錄：</b>AI 讀取次數（用來限制每日次數，防止濫用），以及主機自動產生的基本連線紀錄。</li>
      </ul>
      <h2>二、資料用途</h2>
      <ul>
        <li>讓你登入，並只讓你自己看到自己的帳本。</li>
        <li>計算盈虧、畫出曲線與統計圖。</li>
        <li>回覆你的聯絡與合作詢問。</li>
        <li>維護網站安全、防止濫用。</li>
      </ul>
      <p>我們<b>不會販售</b>你的資料，也不會把你的帳本內容提供給 PropFirm、券商或廣告商。</p>
      <h2>三、資料存放與第三方服務</h2>
      <ul>
        <li><b>Supabase</b>（資料庫與登入，主機位於日本東京）：存放帳號與帳本資料。</li>
        <li><b>Vercel</b>（網站主機）：提供網頁服務。</li>
        <li><b>Anthropic</b>（AI 讀取發票）：你按下「交給 TA 處理」時，檔案會傳給 Anthropic 的 API 讀取內容，讀完回傳結果。</li>
        <li><b>Google</b>（登入）：只用於驗證身分。</li>
      </ul>
      <h2>四、資料安全</h2>
      <ul>
        <li>全站使用 HTTPS 加密連線。</li>
        <li>資料庫開啟「列層級安全」（RLS）：每一筆紀錄都綁定你的帳號，其他使用者在技術上讀不到、也改不到。</li>
        <li>AI 與資料庫的金鑰只放在伺服器端，不會出現在你的瀏覽器裡。</li>
      </ul>
      <h2>五、保存期間</h2>
      <p>帳本資料保存到你自己刪除或申請刪除帳戶為止。聯絡表單留言在處理完畢後最多保存一年。</p>
      <h2>六、你的權利</h2>
      <p>你可以隨時查看、修改、刪除自己的紀錄；也可以到 <Link href="/account">帳戶與資料</Link> 一鍵刪除全部帳本資料，或申請刪除整個帳戶。刪除帳戶的申請會在 30 天內完成，完成後無法復原。</p>
      <h2>七、Cookie</h2>
      <p>本站只使用維持登入狀態必要的 Cookie，不使用廣告追蹤 Cookie，詳見 <Link href="/cookies">Cookie 政策</Link>。</p>
      <h2>八、政策修改</h2>
      <p>本政策若有修改，會在此頁更新日期；重大修改會在網站上公告。</p>
      <h2>九、聯絡方式</h2>
      <p>對隱私有任何疑問，請到 <Link href="/help">Support & FAQ</Link> 留言，或寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a>。</p>
    </LegalPage>
  );
}
