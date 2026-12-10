import Link from "next/link";

export const VERSION = "v0.9 Beta";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-top">
          <p style={{ margin: "0 0 6px" }}><b style={{ color: "var(--ink)" }}>TA PropFirm 交易助教</b> · Trading Assistant</p>
          <p style={{ margin: 0 }}>本站內容僅供資訊整理，不構成任何投資建議。PropFirm 規則以各官網最新版本為準。TA 整理華語區最划算的折扣碼與資源，合作對象會清楚標示，也歡迎洽談合作，詳見 <Link href="/affiliate">折扣碼與合作說明</Link></p>
        </div>
        <div className="foot-cols">
          <nav aria-label="法律與政策">
            <h2>法律與政策</h2>
            <Link href="/terms">服務條款</Link><Link href="/privacy">隱私權政策</Link><Link href="/disclaimer">風險揭露與免責聲明</Link><Link href="/refund">退款與訂閱政策</Link><Link href="/cookies">Cookie 政策</Link><Link href="/affiliate">折扣碼說明</Link><Link href="/help#rules">論壇使用規範</Link>
          </nav>
          <nav aria-label="會員服務">
            <h2>網站功能</h2>
            <Link href="/ledger">我的帳本</Link><Link href="/firms">交易大統整</Link><Link href="/traders">出金論壇</Link><Link href="/calculator">倉位換算</Link><Link href="/account">帳戶與資料</Link><Link href="/help">聯絡我們</Link>
          </nav>
          <div aria-label="聯絡方式">
            <h2>聯絡方式</h2>
            <div className="contact">
              <a href="mailto:taansupport@gmail.com"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>Gmail：taansupport@gmail.com</a>
              <a href="https://www.instagram.com/tradingassistant1/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>Instagram：@tradingassistant1</a>
              <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4.6A18 18 0 0 0 15.6 3l-.6 1.2a16 16 0 0 0-6 0L8.4 3A18 18 0 0 0 4 4.6C1.3 8.7.6 12.6 1 16.5A18 18 0 0 0 6.4 19l1.1-1.8a11 11 0 0 1-1.8-.9l.4-.3a12.8 12.8 0 0 0 11.8 0l.4.3a11 11 0 0 1-1.8.9l1.1 1.8a18 18 0 0 0 5.4-2.5c.5-4.6-.7-8.5-3-11.9ZM8.7 14.2c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Zm6.6 0c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Z"/></svg>Discord：zhegean1</span>
            </div>
          </div>
        </div>
        <div className="foot-bottom">
          <p style={{ margin: 0 }}>© 2026 TA Trading Assistant. All Rights Reserved.</p>
          <p style={{ margin: 0 }}>營運者：TA Trading Assistant（個人經營） · 版本 {VERSION}</p>
        </div>
        <p className="foot-risk">交易有風險，外匯、差價合約、期貨與加密貨幣可能損失全部資金。本站內容僅供資訊整理，不構成投資建議，詳見 <Link href="/disclaimer">風險揭露與免責聲明</Link></p>
      </div>
    </footer>
  );
}
