// 交易員聯絡方式：Discord、Telegram、Instagram、X、個人網站分開存，
// 為了相容舊資料，存在同一個 contact 欄位（上限 120 字），格式為「§dc=..;tg=..;ig=..;x=..;web=..」
export type Links = { dc?: string; tg?: string; ig?: string; x?: string; web?: string; other?: string };
export const LINK_KEYS = ["dc", "tg", "ig", "x", "web"] as const;
export const LINK_LABEL: Record<(typeof LINK_KEYS)[number], string> = { dc: "Discord", tg: "Telegram", ig: "Instagram", x: "X", web: "個人網站" };

const tidy = (k: string, v: string) => {
  let s = v.trim().replace(/[;§<>\s]/g, "");
  if (k === "tg" || k === "ig" || k === "x") s = s.replace(/^https?:\/\/(www\.)?(t\.me|instagram\.com|x\.com|twitter\.com)\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
  if (k === "web") s = s.replace(/^https?:\/\//i, "");
  return s.slice(0, 60);
};

export function encodeLinks(l: Links): string {
  const parts = LINK_KEYS.map((k) => [k, tidy(k, l[k] ?? "")] as const).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`);
  return parts.length ? "§" + parts.join(";") : "";
}

export function decodeLinks(s: string | null | undefined): Links {
  if (!s) return {};
  if (!s.startsWith("§")) return { other: s };
  const out: Links = {};
  for (const p of s.slice(1).split(";")) { const i = p.indexOf("="); if (i > 0) { const k = p.slice(0, i) as keyof Links; if ((LINK_KEYS as readonly string[]).includes(k)) out[k] = p.slice(i + 1); } }
  return out;
}

export function linkHref(k: (typeof LINK_KEYS)[number], v: string): string | null {
  if (k === "tg") return `https://t.me/${encodeURIComponent(v)}`;
  if (k === "ig") return `https://www.instagram.com/${encodeURIComponent(v)}/`;
  if (k === "x") return `https://x.com/${encodeURIComponent(v)}`;
  if (k === "web") return /^[\w.-]+\.[a-z]{2,}(\/[\w\-./%?=&#]*)?$/i.test(v) ? `https://${v}` : null;
  return null;
}
