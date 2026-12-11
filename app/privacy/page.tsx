import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = pageMeta("/privacy", "隱私權政策", "TA PropFirm 交易助教如何蒐集、使用、保存與刪除你的個人資料");

export default function Privacy() {
  return (
    <LegalPage title="隱私權政策" updated="2026-12-10">
      <p>本政策依《個人資料保護法》說明本站如何蒐集、處理與利用你的個人資料。本站由 <b>TA Trading Assistant</b> 個人經營，個人資料的蒐集者即為本站經營者，聯絡信箱：<a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
      <h2>一、我們蒐集哪些資料</h2>
      <ul>
        <li><b>Google 帳號基本資料：</b>你用 Google 登入時，Google 提供的名字、Email、大頭照。本站不會拿到、也不保存你的 Google 密碼</li>
        <li><b>你自己輸入的帳本資料：</b>日期、公司、分類、類型、金額、帳戶規模、備註</li>
        <li><b>你上傳的發票或出金截圖：</b>只用來讓 AI 讀出金額與日期，讀完就丟掉，本站不保存圖片或 PDF 原檔</li>
        <li><b>自訂頭像與顯示名稱：</b>你在「帳戶與資料」上傳的頭像會存放在本站的圖片空間，並以公開網址顯示；顯示名稱由你自行設定</li>
        <li><b>出金論壇的公開內容：</b>出金論壇開放所有訪客瀏覽（不用登入）。你在論壇發布的文章、留言，以及通過認證後顯示的名稱、頭像、出金公司與金額，<b>所有訪客都看得到</b>；網站右上角的通知、背景動畫也會顯示已認證的出金（名稱、公司與金額）。發文、留言與按讚需要登入。出金證明在公開前會先遮蔽帳號與其他個資，Email、真實姓名不會公開</li>
        <li><b>聯絡表單：</b>你填寫的 Email 與留言內容</li>
        <li><b>使用紀錄：</b>AI 讀取次數（用來限制每日次數，防止濫用），以及主機自動產生的基本連線紀錄</li>
      </ul>
      <h2>二、資料用途</h2>
      <ul>
        <li>讓你登入，並只讓你自己看到自己的帳本</li>
        <li>計算盈虧、畫出曲線與統計圖</li>
        <li>回覆你的聯絡與合作詢問</li>
        <li>維護網站安全、防止濫用</li>
      </ul>
      <p>我們<b>不會販售</b>你的資料，也不會把你的帳本內容提供給 PropFirm、券商或廣告商</p>
      <h2>三、資料存放與第三方服務</h2>
      <ul>
        <li><b>Supabase</b>（資料庫與登入，主機位於日本東京）：存放帳號與帳本資料</li>
        <li><b>Vercel</b>（網站主機）：提供網頁服務</li>
        <li><b>Anthropic</b>（AI 讀取發票）：你上傳發票或報表時，檔案會傳給 Anthropic 的 API 讀取內容。本站讀完就丟棄檔案、不會存下來；Anthropic 依其商業服務條款<b>不會拿 API 資料訓練模型</b>，並會在約 30 天內自動刪除（違反其使用政策或法律要求時可能保存較久），詳見 <a href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data" target="_blank" rel="noopener noreferrer">Anthropic 資料保存說明</a></li>
        <li><b>Resend</b>（寄信）：寄送客服回覆、檢舉通知時，會把收件 Email 與信件內容交給 Resend 寄出</li>
        <li><b>Google</b>（登入）：只用於驗證身分</li>
        <li>資料主要存放在日本，並可能因上述服務的運作而在其他國家傳輸或處理。除法律要求外，不會提供給其他第三方</li>
      </ul>
      <h2>四、資料安全</h2>
      <ul>
        <li>全站使用 HTTPS 加密連線</li>
        <li>資料庫開啟「列層級安全」（RLS）：每一筆紀錄都綁定你的帳號，其他使用者在技術上讀不到、也改不到</li>
        <li>AI 與資料庫的金鑰只放在伺服器端，不會出現在你的瀏覽器裡</li>
      </ul>
      <h2>五、保存期間與刪除帳戶後的處理</h2>
      <ul>
        <li>帳本資料保存到你自己刪除或申請刪除帳戶為止。聯絡表單留言與附件在處理完畢後最多保存一年</li>
        <li>刪除帳戶時，帳本、論壇文章、留言、按讚與交易員認證資料會一起刪除</li>
        <li>已公開的出金紀錄會解除與你帳號的連結，你也可以來信要求一併刪除；你上傳的頭像、文章圖片與影片檔，會在刪除帳戶後 30 天內清除</li>
      </ul>
      <h2>六、資料外洩時的通知</h2>
      <p>如果發生可能影響你個人資料的資安事件，我們會在查明後盡快以 Email 通知受影響的使用者，說明發生了什麼、影響範圍與你可以採取的措施，並在網站上公告</p>
      <h2>七、年齡限制</h2>
      <p>本站內容涉及槓桿交易與付費考試，僅提供給<b>年滿 18 歲</b>的使用者。未滿 18 歲請不要註冊或使用帳本、論壇等會員功能；若發現未成年帳號，我們會刪除其資料</p>
      <h2>八、你的權利</h2>
      <p>依《個人資料保護法》第 3 條，你可以向本站請求：查詢或閱覽、製給複製本、補充或更正、停止蒐集處理或利用、刪除你的個人資料。請寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a>，我們會在確認身分後盡快處理。你可以選擇不提供資料，但沒有登入就無法使用帳本與論壇發文等功能</p>
      <p>你可以隨時查看、修改、刪除自己的紀錄；也可以到 <Link href="/account">帳戶與資料</Link> 一鍵刪除全部帳本資料，或申請刪除整個帳戶。刪除帳戶的申請會在 30 天內完成，完成後無法復原</p>
      <h2>九、Cookie</h2>
      <p>本站只使用維持登入狀態必要的 Cookie，不使用廣告追蹤 Cookie，詳見 <Link href="/cookies">Cookie 政策</Link></p>
      <h2>十、政策修改</h2>
      <p>本政策若有修改，會在此頁更新日期；重大修改會在網站上公告</p>
      <h2>十一、聯絡方式與營運者</h2>
      <p>本站由「TA Trading Assistant（個人經營）」營運。若未來推出付費方案，會在收費前補齊營運者登記與金流資訊。對隱私有任何疑問，請到 <Link href="/help">聯絡我們</Link> 留言，或寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
    </LegalPage>
  );
}
