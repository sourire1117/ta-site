import Icon from "@/components/Icon";
import ContactForm from "./ContactForm";

export const metadata = { title: "Support & FAQ · TA PropFirm 交易助教" };

const FAQ: [string, [string, string][]][] = [
  ["客服與聯絡", [
    ["多久會回覆我？", "Email 最慢 12 小時內回覆，請耐心稍候；想更快可以私訊 Discord，在線時秒回。每個人同時只能有一封信在處理中，結案後才能再寄下一封。"],
    ["要怎麼提供出金證明？", "在右邊表單選「交易員：出金證明聯繫／申請認證」，寫下 PropFirm 名稱、出金日期和你的 Discord，我們會回信請你提供出金頁面／儀表板截圖與 Gmail 出金通知信（個人資料可打馬賽克），人工比對後回覆結果。"],
  ]],
  ["帳號與資料安全", [
    ["我的資料別人看得到嗎？", "看不到。資料庫用列層級安全鎖住，其他會員讀不到你的帳本；站長也不會查看，除非你為了客服問題主動要求。上傳的發票只拿來辨識，不會存在網站上，也不會記錄姓名、地址或卡號。"],
    ["為什麼只能用 Google 登入？", "網站不存任何密碼，登入安全交給 Google（包含兩步驟驗證）。換手機、換電腦，用同一個 Gmail 登入資料都在。"],
    ["怎麼刪除我的資料？", "點右上角你的名字進「帳戶與資料」，可以一鍵刪除全部帳本，或申請刪除整個帳戶。"],
  ]],
  ["帳本與 AI", [
    ["AI 辨識發票有次數限制嗎？", "每人每天 30 次。辨識完會先給你確認，確認了才存檔。"],
    ["台幣是怎麼換算的？", "全站用同一個匯率換算，每週一更新一次（跟 PropFirm 資料一起），方便比較；實際匯率以你的銀行為準。"],
  ]],
  ["PropFirm 與折扣碼", [
    ["排名是怎麼排的？", "依 TA 折扣碼在台港澳華語區每月的使用次數排名，每月更新。規則整理自各家官網公開資訊，以官網最新版本為準。"],
    ["用 TA 的折扣碼會比較貴嗎？", "不會。TA 不收取任何折扣碼佣金，我們做的是幫大家整合華語區目前最便宜的折扣碼和資源，讓你用最低價購買，詳見「折扣碼說明」頁面。"],
  ]],
  ["出金論壇與認證", [
    ["交易員怎麼通過驗證？", "在表單選「交易員：出金證明聯繫／申請認證」，並準備：① 聯絡方式（例如 Discord）② PropFirm 出金頁面或儀表板截圖 ③ PropFirm 寄到 Gmail 的出金通知信。姓名、地址、帳號編號等個人資料都可以先打馬賽克。TA 人工比對後才會認證，之後若發現造假會立即下架。"],
  ]],
];

export default async function Help({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>Support & FAQ</h1>
          <p>常見問題都整理在這裡，找不到答案就聯絡我們：Discord 在線秒回，Email 12 小時內回覆。</p>
        </div>
      </div>
      <div className="wrap band">
        <div className="grid2">
          <div>
            <h2 style={{ fontSize: 22, marginBottom: 12 }}>常見問題</h2>
            {FAQ.map(([group, items]) => (
              <section key={group} style={{ marginBottom: 18 }}>
                <h3 style={{ fontSize: 15, color: "var(--mut)", margin: "0 0 8px" }}>{group}</h3>
                {items.map(([q, a]) => (
                  <details className="card" key={q} style={{ padding: "4px 18px", marginBottom: 8 }}>
                    <summary style={{ cursor: "pointer", minHeight: 48, display: "flex", alignItems: "center", fontWeight: 600 }}>{q}</summary>
                    <p style={{ margin: "0 0 14px", color: "#3a4453" }}>{a}</p>
                  </details>
                ))}
              </section>
            ))}
          </div>
          <div>
            <h2 id="contact" style={{ fontSize: 22, marginBottom: 12, scrollMarginTop: 90 }}>聯絡我們</h2>
            <div className="card" style={{ marginBottom: 14, fontSize: 15 }}>
              <p style={{ margin: 0, padding: "10px 12px", background: "var(--soft)", borderRadius: 10 }}><Icon name="zap" size={15} className="ic-in" /><b>Discord 在線時訊息秒回</b>，有任何問題都歡迎直接私訊提問！</p>
              <p style={{ margin: "10px 0 0" }}><Icon name="discord" size={16} className="ic-in" />Discord：<b>zhegean1</b></p>
              <p style={{ margin: "6px 0 0" }}><Icon name="mail" size={16} className="ic-in" />Gmail：<a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a></p>
              <p style={{ margin: "6px 0 0" }}><Icon name="insta" size={16} className="ic-in" />Instagram：<a href="https://www.instagram.com/tradingassistant1/" target="_blank" rel="noopener noreferrer">@tradingassistant1</a></p>
            </div>
            <ContactForm initialType={["trader", "kol", "firm", "bug"].includes(type ?? "") ? type! : "member"} />
          </div>
        </div>
      </div>
    </main>
  );
}
