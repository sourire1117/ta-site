import ContactForm from "./ContactForm";

export const metadata = { title: "Support & FAQ · TA 交易助教" };

const FAQ: [string, string][] = [
  ["多久會回覆我？", "我們會在最慢 12 小時內用 Email 回覆你，請耐心稍候。每個人同時只能有一封信在處理中，等我們回覆並結案後，才能再寄下一封。"],
  ["我的資料別人看得到嗎？", "看不到。資料庫用列層級安全鎖住，其他會員讀不到你的帳本；站長也不會查看，除非你為了客服問題主動要求。上傳的發票只拿來辨識，不會存在網站上，也不會記錄姓名、地址或卡號。"],
  ["為什麼只能用 Google 登入？", "網站不存任何密碼，登入安全交給 Google（包含兩步驟驗證）。換手機、換電腦，用同一個 Gmail 登入資料都在。"],
  ["排名是怎麼排的？", "依 TA 折扣碼在台港澳華語區每月的使用次數排名，每月更新。規則整理自各家官網公開資訊，以官網最新版本為準。"],
  ["用 TA 的折扣碼會比較貴嗎？", "不會讓你多付錢。你用 TA 的折扣碼購買時，TA 可能收到一部分佣金，用來維持網站，詳見 Affiliate Disclosure 頁面。"],
  ["AI 辨識發票有次數限制嗎？", "每人每天 30 次。辨識完會先給你確認，確認了才存檔。"],
  ["交易員怎麼通過驗證？", "在下方表單選「交易員，想申請上架」，TA 會跟你聯絡收證書或出金證明，人工比對後才會上架。之後若發現造假會立即下架。"],
];

export default async function Help({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>Support & FAQ</h1>
        </div>
      </div>
      <div className="wrap band">
        <div className="grid2">
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 12 }}>常見問題</h2>
            {FAQ.map(([q, a]) => (
              <details className="card" key={q} style={{ padding: "4px 18px", marginBottom: 10 }}>
                <summary style={{ cursor: "pointer", minHeight: 48, display: "flex", alignItems: "center", fontWeight: 600 }}>{q}</summary>
                <p style={{ margin: "0 0 14px", color: "#3a4453" }}>{a}</p>
              </details>
            ))}
          </div>
          <div>
            <h2 id="contact" style={{ fontSize: 22, marginBottom: 12, scrollMarginTop: 90 }}>聯絡我們</h2>
            <div className="card" style={{ marginBottom: 14, fontSize: 15 }}>
              <p style={{ margin: 0 }}>📧 負責人 Gmail：<a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
              <p style={{ margin: "6px 0 0" }}>📷 官方 IG：<a href="https://www.instagram.com/tradingassistant1/" target="_blank" rel="noopener noreferrer">@tradingassistant1</a></p>
              <p style={{ margin: "6px 0 0" }}>💬 負責人 Discord：zhegean1</p>
            </div>
            <ContactForm initialType={type === "trader" ? "trader" : "member"} />
          </div>
        </div>
      </div>
    </main>
  );
}
