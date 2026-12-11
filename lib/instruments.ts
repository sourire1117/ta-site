// 倉位換算的商品規格：計算機和規格表共用
export type Preset = { key: string; group: string; short: string; name: string; unit: string; per: number; step: number; hint: string };
export const PRESETS: Preset[] = [
  { key: "eurusd", group: "外匯", short: "EURUSD 等", name: "EURUSD／GBPUSD／AUDUSD 等（報價為 USD）", unit: "pips", per: 10, step: 0.01, hint: "標準 1 手＝10 萬單位，每 1 pip 約 $10" },
  { key: "xauusd", group: "外匯 CFD", short: "XAUUSD 黃金", name: "XAUUSD 黃金", unit: "美元價差", per: 100, step: 0.01, hint: "1 手＝100 盎司；價格動 $1（例如 2650.0→2649.0）每手 $100" },
  { key: "xagusd", group: "外匯 CFD", short: "XAGUSD 白銀", name: "XAGUSD 白銀", unit: "美元價差", per: 5000, step: 0.01, hint: "1 手＝5000 盎司；價格動 $1 每手 $5000（動 $0.01 每手 $50）" },
  { key: "nas100", group: "外匯 CFD", short: "NAS100／US30", name: "NAS100／US30 指數 CFD", unit: "點", per: 1, step: 0.01, hint: "依券商合約大小，常見每手每點 $1，部分券商是 $10，請到 MT5 商品規格確認" },
  { key: "btcusd", group: "外匯 CFD", short: "BTCUSD", name: "BTCUSD 比特幣 CFD", unit: "美元價差", per: 1, step: 0.01, hint: "常見 1 手＝1 BTC，價格動 $1 每手 $1，依券商合約大小為準" },
  { key: "mnq", group: "期貨", short: "MNQ", name: "MNQ 微型那斯達克 100", unit: "點", per: 2, step: 1, hint: "每點 $2（最小跳動 0.25 點＝$0.5）" },
  { key: "nq", group: "期貨", short: "NQ", name: "NQ 那斯達克 100", unit: "點", per: 20, step: 1, hint: "每點 $20（最小跳動 0.25 點＝$5）" },
  { key: "mes", group: "期貨", short: "MES", name: "MES 微型標普 500", unit: "點", per: 5, step: 1, hint: "每點 $5（最小跳動 0.25 點＝$1.25）" },
  { key: "es", group: "期貨", short: "ES", name: "ES 標普 500", unit: "點", per: 50, step: 1, hint: "每點 $50（最小跳動 0.25 點＝$12.5）" },
  { key: "mym", group: "期貨", short: "MYM", name: "MYM 微型道瓊", unit: "點", per: 0.5, step: 1, hint: "每點 $0.5" },
  { key: "ym", group: "期貨", short: "YM", name: "YM 道瓊", unit: "點", per: 5, step: 1, hint: "每點 $5" },
  { key: "mgc", group: "期貨", short: "MGC", name: "MGC 微型黃金期貨", unit: "美元價差", per: 10, step: 1, hint: "10 盎司；價格動 $1 每口 $10" },
  { key: "gc", group: "期貨", short: "GC", name: "GC 黃金期貨", unit: "美元價差", per: 100, step: 1, hint: "100 盎司；價格動 $1 每口 $100（最小跳動 $0.1＝$10）" },
  { key: "mcl", group: "期貨", short: "MCL", name: "MCL 微型原油", unit: "美元價差", per: 100, step: 1, hint: "100 桶；價格動 $1 每口 $100" },
  { key: "cl", group: "期貨", short: "CL", name: "CL 原油", unit: "美元價差", per: 1000, step: 1, hint: "1000 桶；價格動 $1 每口 $1000（最小跳動 $0.01＝$10）" },
  { key: "custom", group: "自訂", short: "自訂商品", name: "自訂商品", unit: "單位", per: 1, step: 0.01, hint: "自己填「每手／每口，價格動 1 單位賺賠多少 USD」" },
];
