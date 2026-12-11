import type { Metadata } from "next";

// 每頁自己的標題、描述、canonical 與分享資訊
export const SITE = "https://www.tapropfirm.com";
export function pageMeta(path: string, title: string, description: string, opts: { noindex?: boolean } = {}): Metadata {
  const full = `${title} · TA PropFirm 交易助教`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "TA PropFirm 交易助教", locale: "zh_TW", url: `${SITE}${path}`, title: full, description },
    twitter: { card: "summary_large_image", title: full, description },
    ...(opts.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
