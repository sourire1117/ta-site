import type { NextConfig } from "next";
const config: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // 暫時：只用來把各家 PropFirm 官方 logo 轉存成本站檔案，轉完就拿掉
  images: { remotePatterns: [{ protocol: "https", hostname: "media.propfirmmatch.com" }], dangerouslyAllowSVG: true, contentDispositionType: "attachment", contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;" },
};
export default config;
