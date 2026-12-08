export const metadata = { title: "交易員 · TA 交易助教" };

const STEPS = [
  ["上傳證明", "Prop 考試證書，或 Propfirm／券商的出金證明（截圖或 PDF）。"],
  ["TA 人工審核", "比對公司、金額、日期與帳戶名稱，確認是本人且真實。"],
  ["上架", "通過後出現在交易員區，附上你的 Instagram 或其他聯絡方式。"],
];

export default function Traders() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>通過驗證的交易員</h1>
          <p>每位交易員都上傳了 Prop 考試證書或出金證明，由 TA 人工審核。TA 只驗證考試和出金紀錄，不經手任何課程或付款。</p>
        </div>
      </div>
      <div className="wrap band">
        <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
          <div style={{ fontSize: 40 }}>🏅</div>
          <h2 style={{ fontSize: 24, margin: "8px 0" }}>第一批驗證交易員即將上架</h2>
          <p className="mut" style={{ maxWidth: "34em", margin: "0 auto 18px" }}>如果你有 Prop 考試證書或出金紀錄，想讓更多人找到你，現在就可以申請。</p>
          <a className="btn pri" href="/help?type=trader">申請成為驗證交易員</a>
        </div>
        <h2 style={{ fontSize: 22, margin: "34px 0 12px" }}>驗證流程</h2>
        <div className="grid3">
          {STEPS.map(([t, d], i) => (
            <div className="card" key={t}>
              <div className="num" style={{ fontSize: 28, fontWeight: 600, color: "var(--blu)" }}>{i + 1}</div>
              <h3 style={{ fontSize: 18, margin: "4px 0 6px" }}>{t}</h3>
              <p className="mut" style={{ margin: 0, fontSize: 15 }}>{d}</p>
            </div>
          ))}
        </div>
        <div className="note">交易員的聯絡方式由本人提供。課程、合作、付款都是你和交易員之間的事，TA 不參與也不保證任何獲利。過去績效不代表未來。發現造假會立即下架。</div>
      </div>
    </main>
  );
}
