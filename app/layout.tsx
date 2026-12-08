import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "TA 交易助教",
  description: "記錄 Prop 考試成本與出金，整理各家考試規則與折扣碼。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;800&family=IBM+Plex+Sans:wght@500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Header />
        {children}
        <footer>
          <div className="wrap">
            <p style={{ margin: "0 0 6px" }}><b style={{ color: "var(--ink)" }}>TA 交易助教</b> · Trading Assistant</p>
            <p style={{ margin: 0 }}>本站內容僅供資訊整理，不構成任何投資建議。Prop 公司規則以各官網最新版本為準。部分連結與折扣碼含推廣分潤。</p>
            <p style={{ margin: "8px 0 0", display: "flex", gap: 16, flexWrap: "wrap" }}><a href="/terms">使用者條款</a><a href="/privacy">隱私權政策</a><a href="/account">帳戶與資料</a><a href="/help">Support & FAQ</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
