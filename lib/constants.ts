export const CATEGORIES = ["CFD考試", "期貨考試", "券商Live", "交易輔助程式"] as const;
export const TYPES = ["考試費", "重置費", "訂閱費", "其他費用", "Propfirm出金", "券商入金", "券商出金", "券商餘額"] as const;
export type Category = (typeof CATEGORIES)[number];
export type RecType = (typeof TYPES)[number];

// 收入類（綠色／藍色），其他都是花費
export const INCOME: RecType[] = ["Propfirm出金", "券商出金", "券商餘額"];
export const EXAM_TYPES: RecType[] = ["考試費", "重置費", "其他費用", "Propfirm出金"];
export const BROKER_TYPES: RecType[] = ["券商入金", "券商出金", "券商餘額"];
export const TWD_RATE = 32;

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
  (v < 0 ? "−" : "") + "US$" + Math.round(Math.abs(v)).toLocaleString("en-US");
export const fmtTWD = (v: number) =>
  (v < 0 ? "−" : "") + "NT$" + Math.round(Math.abs(v * TWD_RATE)).toLocaleString("en-US");
