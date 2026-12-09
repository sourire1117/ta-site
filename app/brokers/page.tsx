import { BROKERS } from "@/lib/brokers";
import BrokerList from "./BrokerList";

export const metadata = { title: "交易所與輔助工具 · TA PropFirm 交易助教" };

export default async function Brokers({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>交易所與輔助工具</h1>
          <p>加密貨幣、期貨、外匯 CFD 的常見交易所與券商，加上下單軟體和輔助程式，用 ✔ ✘ 一眼看懂。</p>
          <p className="hero-note">⭐ 星等以 Trustpilot 為主，不足時參考 App Store／Google Play · OP～T4＝評價＋華語圈口碑</p>
        </div>
      </div>
      <div className="wrap band">
        <BrokerList key={tag ?? ""} list={BROKERS} initial={tag} />
        <div className="note">
          2026 年 12 月整理，監管、價格與功能會變動，開戶前請以官網與監管機關查詢結果為準。海外券商與交易所多數不是台灣金管會核准或登記的業者，糾紛時較難透過台灣管道處理，請自行評估風險。本頁不構成投資建議。
        </div>
      </div>
    </main>
  );
}
