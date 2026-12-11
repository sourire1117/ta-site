import { pageMeta } from "@/lib/seo";
import { BROKERS } from "@/lib/brokers";
import BrokerList from "./BrokerList";

export const metadata = pageMeta("/brokers", "交易所與輔助工具", "外匯／期貨券商、加密貨幣交易所、下單軟體與輔助程式的評價、分級與 TA 專屬優惠");

export default async function Brokers({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>交易所與輔助工具</h1>
          <p>加密貨幣、期貨、外匯 CFD 的常見交易所與券商，加上下單軟體／輔助程式（下單平台、看盤、跟單、紀錄工具），用 <span className="ok-mark">✔</span> <span className="no-mark">✘</span> 一眼看懂</p>
        </div>
      </div>
      <div className="wrap band">
        <BrokerList key={tag ?? ""} list={BROKERS} initial={tag} />
        <div className="partner-note">
          <b>TA 合作券商</b>
          <span>Binance、MEXC、Vantage、Fintrix、TradeZella、Tradesyncer 與 TA 合作：用 TA 的專屬連結或邀請碼開戶，可以拿到手續費返佣、入金贈金、首購折扣等專屬優惠，入出金、驗證等客服問題也都能找 TA 幫你處理</span>
          <a href="/help#contact">聯絡我們 →</a>
        </div>
        <div className="note">
          星等以 Trustpilot 為主，不足時參考 App Store／Google Play · OP～T4＝評價＋華語圈口碑<br />
          2026 年 12 月整理，監管、價格與功能會變動，開戶前請以官網與監管機關查詢結果為準。海外券商與交易所多數不是台灣金管會核准或登記的業者，糾紛時較難透過台灣管道處理，請自行評估風險。本頁不構成投資建議
        </div>
      </div>
    </main>
  );
}
