export const CATEGORIES = ["CFD考試", "期貨考試", "券商Live", "交易輔助程式"] as const;
export const TYPES = ["考試費", "重置費", "訂閱費", "其他費用", "Propfirm出金", "券商入金", "券商出金", "券商餘額"] as const;
export type Category = (typeof CATEGORIES)[number];
export type RecType = (typeof TYPES)[number];

// 收入類（綠色／藍色），其他都是花費
export const INCOME: RecType[] = ["Propfirm出金", "券商出金", "券商餘額"];
export const EXAM_TYPES: RecType[] = ["考試費", "重置費", "其他費用", "Propfirm出金"];
export const BROKER_TYPES: RecType[] = ["券商入金", "券商出金", "券商餘額"];
import FX from "@/data/fx.json";
// 匯率每週一更新一次（跟 PropFirm 資料一起），存在 data/fx.json
export const TWD_RATE: number = FX.usdTwd;
export const FX_UPDATED: string = FX.updated;

// 每個總分類能選的類型：PropFirm 考試沒有「餘額」
export const TYPES_BY_CAT: Record<Category, RecType[]> = {
  "CFD考試": ["考試費", "重置費", "其他費用", "Propfirm出金"],
  "期貨考試": ["考試費", "重置費", "其他費用", "Propfirm出金"],
  "券商Live": ["券商入金", "券商出金", "券商餘額"],
  "交易輔助程式": ["訂閱費", "其他費用"],
};
export const typeOk = (c: Category, t: RecType) => TYPES_BY_CAT[c]?.includes(t) ?? false;

export type Rec = {
  id: string;
  date: string;
  company: string;
  category: Category;
  type: RecType;
  usd: number;
  account_size: string | null;
  note: string | null;
};

// 支出存成負數、收入存成正數
export const signed = (type: RecType, amount: number) =>
  INCOME.includes(type) ? Math.abs(amount) : -Math.abs(amount);

export const fmtUSD = (v: number) =>
  (v < 0 ? "−" : "") + "$" + Math.round(Math.abs(v)).toLocaleString("en-US");
export const fmtTWD = (v: number) =>
  (v < 0 ? "−" : "") + "NT$" + Math.round(Math.abs(v * TWD_RATE)).toLocaleString("en-US") + " 新台幣";

// 「券商餘額」是一個快照，不是加減：同一家券商只算最新那一筆，舊的自動不計入
// 考試類別裡誤填的「券商餘額」也不計入
export function staleIds(recs: Rec[]): Set<string> {
  const out = new Set<string>();
  const latest = new Map<string, Rec>();
  for (const r of recs) {
    if (r.type !== "券商餘額") continue;
    if (r.category !== "券商Live") { out.add(r.id); continue; }
    const k = r.company.trim().toLowerCase();
    const cur = latest.get(k);
    if (!cur || r.date >= cur.date) { if (cur) out.add(cur.id); latest.set(k, r); } else out.add(r.id);
  }
  return out;
}
