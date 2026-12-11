import { pageMeta } from "@/lib/seo";
import GoogleButton from "./GoogleButton";
import TideScene from "@/components/TideScene";
import { DEMO } from "@/lib/demo";
import { latestPayouts } from "@/lib/payouts";

export const metadata = pageMeta("/login", "登入", "用 Google 登入 TA PropFirm 交易助教，開始記錄你的考試成本與出金");

// 登入頁：潮汐主視覺（浪每次不一樣，魚跳出來帶出示範紀錄、出金時大浪拍上來）
export default async function Login() {
  const news = (await latestPayouts(40)).map((p) => ({ trader: p.trader, firm: p.firm, usd: p.amount_usd, date: p.payout_date }));
  const recs = DEMO.map((r) => ({ date: r.date, company: r.company, type: r.type, usd: r.usd })).filter((r) => r.type !== "訂閱費");
  return (
    <main className="login-tide">
      <TideScene records={recs} news={news} demo />
      <div className="login-card">
        <img src="/brand/ta-sign-navy.webp" alt="TA" width={900} height={494} className="login-logo for-light" /><img src="/brand/ta-sign.webp" alt="" aria-hidden="true" width={900} height={494} className="login-logo for-dark" />
        <div className="login-eyebrow">TRADING ASSISTANT</div>
        <h1>TA PropFirm 交易助教</h1>
        <p className="login-tag">每一次考試的潮起潮落，都將會記錄在這裡</p>
        <GoogleButton />
        <p className="login-fine">全部功能免費 · 只用 Google 帳號、不存密碼 · 帳本只有你看得到</p>
        <p className="login-fine dim">海面上跳出的是示範紀錄。TA 不提供投資建議</p>
      </div>
    </main>
  );
}
