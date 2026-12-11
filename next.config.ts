import type { NextConfig } from "next";

// 網站安全標頭：擋掉被別的網站嵌入（點擊劫持）、限制可載入的來源（降低 XSS 風險）、強制 HTTPS
const SUPABASE = "https://tbdlukqdklhiioqptjnr.supabase.co";
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: https:`,
  `media-src 'self' blob: ${SUPABASE}`,
  `connect-src 'self' ${SUPABASE} wss://tbdlukqdklhiioqptjnr.supabase.co https://vitals.vercel-insights.com https://va.vercel-scripts.com`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${SUPABASE} https://accounts.google.com`,
  "upgrade-insecure-requests",
].join("; ");

const SECURITY = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const config: NextConfig = {
  poweredByHeader: false, // 不透露網站用什麼框架
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY },
      // logo、品牌圖：瀏覽器快取 7 天（換圖後最多 7 天會更新），之後背景重新抓
      { source: "/(logos|brokers|brand)/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ];
  },
};
export default config;
