import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WaveBackground from "@/components/WaveBackground";
import MindsetQuote from "@/components/MindsetQuote";

const SITE_TITLE = "TA - PropFirm 資助考試整理網";
const SITE_DESC = "記錄 PropFirm 交易考試的支出與成本，也統整各家考試規則與最優惠的折扣碼，華語區最齊全的 PropFirm 網站。";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tapropfirm.com"),
  title: { default: SITE_TITLE, template: "%s" },
  description: SITE_DESC,
  applicationName: "TA PropFirm 交易助教",
  openGraph: { type: "website", siteName: "TA PropFirm 交易助教", title: SITE_TITLE, description: SITE_DESC, url: "https://www.tapropfirm.com", locale: "zh_TW" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESC },
};

export const viewport = { themeColor: "#4f7fd9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("ta-theme")||"light";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500;700&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <WaveBackground />
        <Header />
        <MindsetQuote />
        {children}
        <Footer />
      </body>
    </html>
  );
}
