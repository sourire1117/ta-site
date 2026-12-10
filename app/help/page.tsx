import Icon from "@/components/Icon";
import ContactForm from "./ContactForm";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata = { title: "聯絡我們 · TA PropFirm 交易助教" };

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

// 社群與網站使用規範
const RULES: [string, string][] = [
  ["真實", "出金、績效與經驗都必須是真的。造假一經發現立即下架，並取消認證。"],
  ["不喊單、不帶單", "論壇禁止喊單、帶單、保證獲利或招攬代操；交易決定請自己負責。"],
  ["尊重", "不人身攻擊、不歧視、不洗版。每篇文章每人一則留言，被檢舉的內容會先隱藏。"],
  ["個資", "不要公開別人的個人資料；上傳的證明請先把姓名、地址、帳號打碼。"],
  ["廣告", "未經 TA 同意，不在文章或留言放推廣連結、邀請碼或私訊招攬。"],
  ["非投資建議", "網站內容只是資訊整理，不構成投資建議；規則以各家官網最新版本為準。"],
];

export default async function Help({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const { data: auth } = await (await supabaseServer()).auth.getUser();
  let n = 0;
  return (
    <main className="lux">
      <div className="hero">
        <div className="wrap">
          <div className="eyebrow">CONTACT</div>
          <h1>聯絡我們</h1>
          <p>常見問題、使用規範與合作券商都在這裡。Discord 在線秒回，Email 12 小時內回覆。</p>
        </div>
      </div>
      <div className="wrap band">
        <div className="lux-grid">
          <div>
            <h2 className="lux-h">常見問題</h2>
            {FAQ.map(([group, items]) => (
              <section key={group} className="faq-group">
                <h3 className="faq-cat">{group}</h3>
                {items.map(([q, a]) => {
                  n++;
                  return (
                    <details className="faq-row" key={q} style={{ ["--i" as string]: n }}>
                      <summary><span className="faq-no">{String(n).padStart(2, "0")}</span><span className="faq-q">{q}</span><span className="faq-ar" aria-hidden="true">→</span></summary>
                      <p>{a}</p>
                    </details>
                  );
                })}
              </section>
            ))}
          </div>
          <aside>
            <h2 id="contact" className="lux-h" style={{ scrollMarginTop: 90 }}>聯絡方式</h2>
            <ul className="lux-list">
              <li><Icon name="discord" size={17} /><span>Discord</span><b>zhegean1</b><small>在線時秒回</small></li>
              <li><Icon name="mail" size={17} /><span>Gmail</span><a href="mailto:taansupport@gmail.com">taansupport@gmail.com</a><small>12 小時內</small></li>
              <li><Icon name="insta" size={17} /><span>Instagram</span><a href="https://www.instagram.com/tradingassistant1/" target="_blank" rel="noopener noreferrer">@tradingassistant1</a><small></small></li>
            </ul>
            <h2 className="lux-h" style={{ marginTop: 34 }}>回報問題</h2>
            {auth.user ? (
              <ContactForm initialType={["trader", "kol", "firm", "bug"].includes(type ?? "") ? type! : "member"} />
            ) : (
              <div className="lux-lock">
                <Icon name="lock" size={22} />
                <div><b>登入後才能回報問題</b><span>為了避免垃圾訊息，回報表單只開放給會員。常見問題與聯絡方式不用登入也能看。</span></div>
                <button type="button" className="btn pri sm" data-login="/help#contact">使用 Google 登入</button>
              </div>
            )}
          </aside>
        </div>

        <section className="lux-sec">
          <div className="eyebrow">GUIDELINES</div>
          <h2 className="lux-h">使用規範</h2>
          <ol className="lux-rows">
            {RULES.map(([t, d], i) => (
              <li key={t} style={{ ["--i" as string]: i + 1 }}><span className="faq-no">{String(i + 1).padStart(2, "0")}</span><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </section>

        <section className="lux-sec">
          <div className="eyebrow">PARTNERS</div>
          <h2 className="lux-h">合作券商與客服協助</h2>
          <div className="lux-note">
            <p>部分券商與 TA 有合作。用 TA 的邀請碼開戶，之後遇到入出金、驗證、帳戶等大大小小的客服問題，都可以直接找 TA 幫你處理。</p>
            <p className="mut">有合作的券商會在「交易大統整」的卡片上標示「TA 合作」，邀請碼也會一起列出。開戶前有任何問題，歡迎先私訊 Discord。</p>
            <a className="btn light sm" href="/brokers">看交易所與券商 →</a>
          </div>
        </section>
      </div>
    </main>
  );
}
