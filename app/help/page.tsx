import Icon from "@/components/Icon";
import ContactForm from "./ContactForm";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata = { title: "聯絡我們 · TA PropFirm 交易助教" };

const FAQ: [string, [string, string][]][] = [
  ["關於 TA", [
    ["關於我們：潮起潮落的故事", "TA 是交易員做給交易員的工具。我們自己也一路考 PropFirm，有爆倉、重置，也有終於出金的那一天。考試的花費像潮水，一波一波地來，不記下來，根本不知道自己現在是漲潮還是退潮。\n\n一開始，我們只是用表格記自己的考試成本和出金；後來發現身邊的交易員都有一樣的困擾：不知道總共花了多少、哪一家的規則適合自己、哪裡有最划算的折扣碼。所以我們把它做成這個網站，把帳本、考試規則、折扣碼和出金高手的經驗整理在同一個地方。\n\n為什麼叫 TA？TA 是 Trading Assistant（交易助教）的縮寫，也剛好是創辦人本名拼音的開頭：T 和 A。這個名字代表我們想當每個交易員身邊的助教，陪你把每一次考試記清楚\n\n為什麼免費？因為考試本身已經夠花錢了，記帳不該再是另一筆開銷。網站的營運靠部分合作券商與廣告支持，部分合作對象可能提供回饋，合作都會清楚標示；我們不會販賣你的資料。也歡迎 PropFirm、券商、交易工具與 KOL 找我們合作。\n\n每一次考試的潮起潮落，都將會記錄在這裡。希望你回頭看的時候，能清楚看見自己走了多遠"],
    ["要怎麼提供出金證明？", "在右邊表單選「交易員：出金證明聯繫／申請認證」，寫下 PropFirm 名稱、出金日期和你的 Discord，我們會回信請你提供出金頁面／儀表板截圖與 Gmail 出金通知信（個人資料可打馬賽克），人工比對後回覆結果"],
  ]],
  ["帳號與資料安全", [
    ["我的資料別人看得到嗎？", "看不到。資料庫用列層級安全鎖住，其他會員讀不到你的帳本；站長也不會查看，除非你為了客服問題主動要求。上傳的發票只拿來辨識，不會存在網站上，也不會記錄姓名、地址或卡號"],
    ["為什麼只能用 Google 登入？", "網站不存任何密碼，登入安全交給 Google（包含兩步驟驗證）。換手機、換電腦，用同一個 Gmail 登入資料都在"],
    ["怎麼刪除我的資料？", "點右上角你的名字進「帳戶與資料」，可以一鍵刪除全部帳本，或申請刪除整個帳戶"],
  ]],
  ["帳本與 AI", [
    ["AI 辨識發票有次數限制嗎？", "每人每天 30 次。辨識完會先給你確認，確認了才存檔"],
    ["台幣是怎麼換算的？", "全站用同一個匯率換算，每週一更新一次（跟 PropFirm 資料一起），方便比較；實際匯率以你的銀行為準"],
  ]],
  ["PropFirm 與折扣碼", [
    ["排名是怎麼排的？", "依 TA 折扣碼在台港澳華語區每月的使用次數排名，每月更新。規則整理自各家官網公開資訊，以官網最新版本為準"],
    ["用 TA 的折扣碼會比較貴嗎？", "不會。使用折扣碼不會讓你多付任何費用，我們整理的是華語區目前最划算的折扣碼和資源。部分合作對象會標示「TA 合作」，詳見「折扣碼說明」頁面。也歡迎 PropFirm、券商與 KOL 找我們洽談合作"],
  ]],
  ["出金論壇與認證", [
    ["交易員怎麼通過驗證？", "在表單選「交易員：出金證明聯繫／申請認證」，並準備：① 聯絡方式（例如 Discord）② PropFirm 出金頁面或儀表板截圖 ③ PropFirm 寄到 Gmail 的出金通知信。姓名、地址、帳號編號等個人資料都可以先打馬賽克。TA 人工比對後才會認證，之後若發現造假會立即下架"],
  ]],
];

// 社群與網站使用規範
const RULES: [string, string][] = [
  ["真實", "出金、績效與經驗都必須是真的。造假一經發現立即下架，並取消認證"],
  ["不喊單、不帶單", "論壇禁止喊單、帶單、保證獲利或招攬代操；交易決定請自己負責"],
  ["尊重", "不人身攻擊、不歧視、不洗版。每篇文章每人一則留言，被檢舉的內容由站長確認後處理"],
  ["個資", "不要公開別人的個人資料；上傳的證明請先把姓名、地址、帳號打碼"],
  ["廣告與推廣", "歡迎 KOL 與交易員分享折扣碼、邀請碼與自己的內容；請清楚標示是推廣，不誇大、不保證獲利，也不要在別人的文章底下洗廣告"],
  ["善意交流", "大家都是從爆倉走過來的。新手發問請耐心回答，看到別人虧損不嘲笑；有不同意見就講道理，對事不對人"],
  ["檢舉與處理", "看到違規內容請直接檢舉。TA 會視情況隱藏、刪除內容或停用帳號，重複違規者永久停權"],
  ["非投資建議", "網站內容只是資訊整理，不構成投資建議；規則以各家官網最新版本為準"],
  ["最終解釋權", "本規範可能隨時調整，未盡事宜與爭議由 TA 保有最終解釋與處理權"],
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
          <p>常見問題、使用規範與合作券商都在這裡。Discord 在線秒回，Email 12 小時內回覆</p>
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
                      <p style={{ whiteSpace: "pre-line" }}>{a}</p>
                    </details>
                  );
                })}
              </section>
            ))}
          </div>
          <aside>
            <h2 id="contact" className="lux-h" style={{ scrollMarginTop: 90 }}>聯絡方式</h2>
            <div className="contact-cards">
              <a className="cc cc-discord" href="https://discord.com/users/zhegean1" target="_blank" rel="noopener noreferrer">
                <span className="cc-ic"><Icon name="discord" size={20} /></span>
                <span className="cc-tx"><small>Discord</small><b>zhegean1</b></span>
                <span className="cc-tag">在線秒回</span>
              </a>
              <a className="cc cc-mail" href="mailto:taansupport@gmail.com">
                <span className="cc-ic"><Icon name="mail" size={20} /></span>
                <span className="cc-tx"><small>Gmail</small><b>taansupport@gmail.com</b></span>
                <span className="cc-tag">12 小時內</span>
              </a>
              <a className="cc cc-ig" href="https://www.instagram.com/tradingassistant1/" target="_blank" rel="noopener noreferrer">
                <span className="cc-ic"><Icon name="insta" size={20} /></span>
                <span className="cc-tx"><small>Instagram</small><b>@tradingassistant1</b></span>
                <span className="cc-tag">最新消息</span>
              </a>
            </div>
            <h2 className="lux-h" style={{ marginTop: 34 }}>回報問題</h2>
            {auth.user ? (
              <ContactForm initialType={["trader", "kol", "firm", "bug"].includes(type ?? "") ? type! : "member"} />
            ) : (
              <div className="lux-lock">
                <span className="cc-ic lock"><Icon name="lock" size={20} /></span>
                <div><b>登入後才能回報問題</b><span>為了避免垃圾訊息，回報表單只開放給會員。常見問題與聯絡方式不用登入也能看</span></div>
                <button type="button" className="btn pri sm" data-login="/help#contact">使用 Google 登入</button>
              </div>
            )}
          </aside>
        </div>

        <section className="lux-sec" id="rules" style={{ scrollMarginTop: 90 }}>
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
            <p>部分券商與 TA 有合作。用 TA 的邀請碼開戶，之後遇到入出金、驗證、帳戶等大大小小的客服問題，都可以直接找 TA 幫你處理</p>
            <p className="mut">有合作的券商會在「交易大統整」的卡片上標示「TA 合作」，邀請碼也會一起列出。開戶前有任何問題，歡迎先私訊 Discord</p>
            <a className="btn light sm" href="/brokers">看交易所與券商 →</a>
          </div>
        </section>
      </div>
    </main>
  );
}
