// 依公司名稱找網站上的 logo（PropFirm 在 /logos，交易所／券商／軟體在 /brokers）
import firmsData from "@/data/firms.json";
import { BROKERS } from "@/lib/brokers";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const LIST: { key: string; src: string }[] = [
  ...(firmsData as { firms: { name: string; logo?: string }[] }).firms.filter((f) => f.logo).map((f) => ({ key: norm(f.name), src: `/logos/${f.logo}.png` })),
  ...BROKERS.map((b) => ({ key: norm(b.name), src: `/brokers/${b.logo}.png` })),
].filter((x) => x.key.length >= 3);

export function logoFor(name: string): string | null {
  const n = norm(name);
  if (n.length < 3) return null;
  const exact = LIST.find((x) => x.key === n);
  if (exact) return exact.src;
  // 名稱前綴相同也算（例如 Fintrix ↔ Fintrix Markets、FundedNext ↔ FundedNext Futures）
  const pre = LIST.filter((x) => x.key.startsWith(n) || n.startsWith(x.key)).sort((a, b) => Math.abs(a.key.length - n.length) - Math.abs(b.key.length - n.length));
  return pre[0]?.src ?? null;
}

export const logosFor = (names: string[]) => Object.fromEntries([...new Set(names)].map((n) => [n, logoFor(n)]).filter(([, v]) => v)) as Record<string, string>;
