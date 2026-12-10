import GoogleButton from "./GoogleButton";
import TideScene from "@/components/TideScene";
import { DEMO } from "@/lib/demo";

export const metadata = { title: "登入 · TA PropFirm 交易助教" };

// 登入頁：潮汐主視覺（浪每次不一樣，魚跳出來帶出示範紀錄、出金時大浪拍上來）
export default function Login() {
  const recs = DEMO.map((r) => ({ date: r.date, company: r.company, type: r.type, usd: r.usd })).filter((r) => r.type !== "訂閱費");
  return (
    <main className="login-tide">
      <TideScene records={recs} />
      <div className="login-card">
        <img src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} className="login-logo" />
        <div className="login-eyebrow">TRADING ASSISTANT</div>
        <h1>TA PropFirm 交易助教</h1>
        <p className="login-tag">每一次考試的潮起潮落，都記在這裡。</p>
        <GoogleButton />
        <p className="login-fine">全部功能免費 · 只用 Google 帳號、不存密碼 · 帳本只有你看得到</p>
        <p className="login-fine dim">海面上跳出的是示範紀錄。TA 不提供投資建議，也不收取折扣碼佣金。</p>
      </div>
    </main>
  );
}
