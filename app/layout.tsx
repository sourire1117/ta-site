import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SiteTide from "@/components/SiteTide";
import MindsetQuote from "@/components/MindsetQuote";
import SupportWidget from "@/components/SupportWidget";

const SITE_TITLE = "TA - PropFirm 資助考試整理網";
const SITE_DESC = "每一次考試的潮起潮落，都將會記錄在這裡";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.tapropfirm.com"),
  title: { default: SITE_TITLE, template: "%s" },
  description: SITE_DESC,
  applicationName: "TA PropFirm 交易助教",
  openGraph: { type: "website", siteName: "TA PropFirm 交易助教", title: SITE_TITLE, description: SITE_DESC, url: "https://www.tapropfirm.com", locale: "zh_TW" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESC },
};

export const viewport = { themeColor: "#4f7fd9" };

export default function RootLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("ta-theme")||"light";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500;700&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Playfair+Display:ital,wght@1,600;1,700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <SiteTide />
        <Header />
        <MindsetQuote />
        {children}
        <Footer />
        <SupportWidget />
        {modal}
      </body>
    </html>
  );
}
