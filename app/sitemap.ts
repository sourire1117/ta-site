import type { MetadataRoute } from "next";
import { FIRMS, FIRMS_UPDATED } from "@/lib/firms";
import { BROKERS } from "@/lib/brokers";

const SITE = "https://www.tapropfirm.com";

// 網站地圖：主要頁面＋每家 PropFirm、交易所與工具的詳細頁
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const fu = new Date(FIRMS_UPDATED);
  const main = ["/firms", "/brokers", "/calculator", "/traders", "/ledger", "/help", "/affiliate", "/disclaimer", "/privacy", "/terms", "/cookies", "/refund"];
  return [
    ...main.map((p) => ({ url: `${SITE}${p}`, lastModified: p === "/firms" ? fu : now, changeFrequency: "weekly" as const, priority: p === "/firms" ? 1 : p === "/brokers" || p === "/calculator" ? 0.8 : 0.5 })),
    ...FIRMS.map((f) => ({ url: `${SITE}/firms/${f.slug}`, lastModified: fu, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...BROKERS.map((b) => ({ url: `${SITE}/brokers/${b.logo}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
