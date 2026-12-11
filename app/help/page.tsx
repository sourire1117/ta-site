import { pageMeta } from "@/lib/seo";
import Icon from "@/components/Icon";
import ContactForm from "./ContactForm";
import { supabaseServer } from "@/lib/supabase/server";
import { FAQ } from "@/lib/faq";

export const metadata = pageMeta("/help", "聯絡我們", "常見問題、論壇使用規範與聯絡 TA 客服的方式");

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
