import { FIRMS } from "@/lib/firms";
import FirmList from "./FirmList";

export const metadata = { title: "Propfirm 考試排行 · TA 交易助教" };

export default function Firms() {
  const list = [...FIRMS].sort((a, b) => b.uses - a.uses);
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <img className="hero-logo" src="/brand/ta-logo.webp" alt="TA Trading Assistant" width={773} height={489} style={{ width: "min(300px,60vw)" }} />
          <h1>Propfirm 考試排行</h1>
          <p>台港澳華語交易員最常用的考試公司，依 TA 折扣碼每月使用量排名。每家規則用 ✔️ ❌ 一眼看懂。</p>
        </div>
      </div>
      <div className="wrap band">
        <FirmList firms={list} />
        <div className="note">折扣碼含推廣分潤：你用 TA 的碼購買，價格不會比較貴，TA 會收到一部分分潤，用來維持網站。規則 2026 年 12 月整理，以官網為準。</div>
      </div>
    </main>
  );
}
