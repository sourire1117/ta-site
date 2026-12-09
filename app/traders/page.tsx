import { latestPayouts } from "@/lib/payouts";

export const metadata = { title: "出金論壇 · TA 交易助教" };

const STEPS = [
  ["準備證明", "① 聯絡方式（例如 Discord）② PropFirm 出金頁面或儀表板截圖 ③ PropFirm 寄到 Gmail 的出金通知信。姓名、地址、帳號編號等個人資料都可以先打馬賽克。"],
  ["TA 人工審核", "比對 PropFirm、金額、日期與通知信，確認是本人且真實。"],
  ["認證後公開", "通過後出金會出現在本頁「已認證出金」，並通知收件夾與跑馬燈，個人頁顯示「已認證」並附上你的聯絡方式。"],
];

const BOARDS = [
  ["🏅", "交易員公告", "驗證交易員發布績效、出金紀錄與聯絡方式。只有通過驗證的人能在這裡發文。"],
  ["📝", "考試心得", "過關、爆倉、一致性怎麼處理，分享你的經驗。"],
  ["❓", "規則問答", "看不懂的回撤算法、新聞規則、出金條件，一起討論。"],
  ["💸", "出金分享", "出金多久到帳、用什麼方式，給後面的人參考。"],
  ["🛠", "工具與資源", "交易日誌、跟單軟體、指標，好用的都可以推。"],
];

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");

export default async function Traders() {
  // 收件夾、跑馬燈的出金通知都來自這裡：只有 TA 認證過的出金
  const payouts = await latestPayouts(60);
  const total = payouts.reduce((s, p) => s + p.amount_usd, 0);
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>出金論壇</h1>
          <p>大家一起分享考試心得、規則問題和出金紀錄。通過 TA 人工驗證的交易員會有「已驗證」徽章，並可以在「交易員公告」發文、留下聯絡方式。</p>
        </div>
      </div>
      <div className="wrap band">
        <section id="payouts" style={{ marginBottom: 32, scrollMarginTop: 140 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <h2 style={{ fontSize: 22 }}>💸 已認證出金</h2>
            {payouts.length ? <span className="mut" style={{ fontSize: 14 }}>共 {payouts.length} 筆 · 合計 <b className="num pos">{usd(total)} USD</b></span> : null}
          </div>
          {payouts.length ? (
            <div className="grid3">
              {payouts.map((p) => (
                <article key={p.id} id={`p-${p.id}`} className="card payout-card" style={{ scrollMarginTop: 140 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                    <b style={{ fontSize: 16 }}>{p.trader}</b>
                    <span className="pill" style={{ background: "#e7f6f0", color: "var(--pos)", borderColor: "#bfe6d6" }}>✔ TA 已認證</span>
                  </div>
                  <div className="num pos" style={{ fontSize: 26, fontWeight: 700, margin: "8px 0 2px" }}>{usd(p.amount_usd)} <small style={{ fontSize: 13 }}>USD</small></div>
                  <div className="mut" style={{ fontSize: 13 }}>≈ NT${Math.round(p.amount_usd * 32).toLocaleString("en-US")}</div>
                  <div className="mut" style={{ fontSize: 13, marginTop: 8 }}>🏢 {p.firm} · 📅 {p.payout_date}</div>
                </article>
              ))}
            </div>
          ) : (
            <div className="card mut">還沒有認證過的出金。通過 TA 審核的出金會出現在這裡，同時通知收件夾與跑馬燈。</div>
          )}
        </section>
        <h2 id="boards" style={{ fontSize: 22, marginBottom: 12 }}>討論版</h2>
        <div className="grid2">
          {BOARDS.map(([i, t, d], n) => (
            <div className="card" key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start", ...(n === 0 ? { borderColor: "#9db8ea" } : {}) }}>
              <div style={{ fontSize: 30 }}>{i}</div>
              <div>
                <h3 style={{ fontSize: 18 }}>{t} <span className="pill" style={{ marginLeft: 6 }}>即將開放</span></h3>
                <p className="mut" style={{ margin: "6px 0 0", fontSize: 15 }}>{d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 28, display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 16, alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: 22 }}>成為驗證交易員</h2>
            <p className="mut" style={{ margin: "6px 0 0" }}>有 PropFirm 考試證書或出金紀錄，想讓更多人找到你？申請驗證後就能在「交易員公告」發文。</p>
          </div>
          <a className="btn pri" href="/help?type=trader">申請驗證</a>
        </div>
        <div className="grid3" style={{ marginTop: 14 }}>
          {STEPS.map(([t, d], i) => (
            <div className="card" key={t}>
              <div className="num" style={{ fontSize: 28, fontWeight: 600, color: "var(--blu)" }}>{i + 1}</div>
              <h3 style={{ fontSize: 18, margin: "4px 0 6px" }}>{t}</h3>
              <p className="mut" style={{ margin: 0, fontSize: 15 }}>{d}</p>
            </div>
          ))}
        </div>
        <div className="note">社群由會員自行討論，每篇貼文都有「檢舉」按鈕，被檢舉的內容會先隱藏，等站長看過再決定。禁止喊單、帶單與不實績效。交易員的聯絡方式由本人提供，課程、合作、付款都是你和交易員之間的事，TA 不參與也不保證任何獲利；過去績效不代表未來，發現造假會立即下架。</div>
      </div>
    </main>
  );
}
