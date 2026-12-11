import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
export const metadata = pageMeta("/refund", "退款與訂閱政策", "TA PropFirm 交易助教的訂閱、退款與付費方案說明");

export default function Refund() {
  return (
    <LegalPage title="退款與訂閱政策" updated="2026-12-08">
      <h2>一、目前方案</h2>
      <p>TA PropFirm 交易助教目前<b>全部功能免費</b>，不會向你收取任何費用，也不需要綁定信用卡</p>
      <h2>二、未來的付費方案（Pro）</h2>
      <p>若未來推出付費方案，會在上線前於本頁與網站公告價格、內容與以下規則的完整版本，並在你付款前清楚顯示：</p>
      <ul>
        <li><b>訂閱週期：</b>依你選擇的月繳或年繳自動續訂，續訂前會以 Email 通知</li>
        <li><b>取消訂閱：</b>可隨時在「帳戶與資料」取消，取消後服務使用到當期結束，不再扣下一期</li>
        <li><b>退款：</b>退款條件依屆時公告的規則與中華民國消費者保護相關法規辦理</li>
        <li><b>降級：</b>取消 Pro 後帳號回到免費版，你的帳本資料不會被刪除</li>
      </ul>
      <h2>三、第三方購買不適用</h2>
      <p>你透過本站連結向 PropFirm、交易所或交易工具購買的考試、訂閱或服務，付款與退款都由該公司處理，請依該公司的退款政策辦理。TA 不經手這些款項，詳見 <Link href="/affiliate">折扣碼說明</Link></p>
      <h2>四、聯絡方式</h2>
      <p>對收費或退款有疑問，請到 <Link href="/help#contact">聯絡我們</Link> 或寄信到 <a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
    </LegalPage>
  );
}
