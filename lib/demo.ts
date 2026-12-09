import type { Rec } from "./constants";

// 未登入看到的示範帳本：全部是 TEST 假資料，只用來展示功能長什麼樣子
type Row = [string, string, Rec["category"], Rec["type"], number, string?];
const ROWS: Row[] = [
  ["2025-11-03", "FTMO", "CFD考試", "考試費", -155, "100K"],
  ["2025-11-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2025-11-18", "Topstep", "期貨考試", "考試費", -49, "50K"],
  ["2025-11-26", "Topstep", "期貨考試", "重置費", -49, "50K"],
  ["2025-12-02", "FundedNext", "CFD考試", "考試費", -99, "50K"],
  ["2025-12-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2025-12-15", "Fintrix", "券商Live", "券商入金", -1000],
  ["2025-12-21", "Lucid Trading", "期貨考試", "考試費", -60, "50K"],
  ["2026-01-08", "FTMO", "CFD考試", "考試費", -155, "100K"],
  ["2026-01-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-01-22", "Topstep", "期貨考試", "Propfirm出金", 640, "50K"],
  ["2026-02-05", "Lucid Trading", "期貨考試", "重置費", -60, "50K"],
  ["2026-02-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-02-14", "FundedNext", "CFD考試", "重置費", -99, "50K"],
  ["2026-02-27", "Fintrix", "券商Live", "券商出金", 300],
  ["2026-03-06", "The5ers", "CFD考試", "考試費", -95, "60K"],
  ["2026-03-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-03-19", "Lucid Trading", "期貨考試", "Propfirm出金", 1100, "50K"],
  ["2026-04-02", "Apex", "期貨考試", "考試費", -35, "50K"],
  ["2026-04-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-04-24", "FTMO", "CFD考試", "Propfirm出金", 1450, "100K"],
  ["2026-05-07", "Apex", "期貨考試", "重置費", -35, "50K"],
  ["2026-05-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-05-20", "FundedNext", "CFD考試", "考試費", -199, "100K"],
  ["2026-06-03", "Topstep", "期貨考試", "考試費", -49, "50K"],
  ["2026-06-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-06-28", "The5ers", "CFD考試", "Propfirm出金", 820, "60K"],
  ["2026-07-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-07-15", "Lucid Trading", "期貨考試", "考試費", -60, "100K"],
  ["2026-08-04", "Topstep", "期貨考試", "Propfirm出金", 900, "50K"],
  ["2026-08-10", "TradingView", "交易輔助程式", "訂閱費", -30],
  ["2026-08-30", "Fintrix", "券商Live", "券商餘額", 860],
];

export const DEMO: Rec[] = ROWS.map(([date, company, category, type, usd, size], i) => ({
  id: `demo-${i}`, date, company, category, type, usd, account_size: size ?? null, note: "TEST 示範資料",
}));
