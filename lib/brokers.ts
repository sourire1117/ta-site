// 知名券商與交易輔助程式整理（2026-12 整理；監管、價格、功能會變動，以官網為準）
export type Tag = "加密貨幣" | "期貨" | "外匯 CFD" | "下單軟體" | "輔助程式";
export type Broker = {
  name: string; tags: Tag[]; url: string; logo: string; // logo＝/public/brokers 裡的 png 檔名
  region?: string;            // 監管／登記
  platforms?: string;         // 可用平台
  intro: string;              // 一句話介紹
  checks: [boolean, string][]; // ✔️／❌ 重點
  rating?: { source: string; score: number | null; count: number; url: string; note: string }; // Trustpilot，每週更新
};

export const TAGS: Tag[] = ["加密貨幣", "期貨", "外匯 CFD", "下單軟體", "輔助程式"];

export const BROKERS: Broker[] = [
  // ── 加密貨幣 ──
  { name: "MAX 交易所", tags: ["加密貨幣"], url: "https://max.maicoin.com", logo: "max", rating: { source: "Trustpilot", score: 3.2, count: 1, url: "https://www.trustpilot.com/review/max.maicoin.com", note: "" },
    region: "台灣：現代財富科技，已完成金管會洗錢防制登記", platforms: "App、網頁",
    intro: "台灣本土交易所，台幣直接入出金。",
    checks: [[true, "台幣入出金"], [true, "金管會登記業者"], [false, "合約／槓桿商品少"]] },
  { name: "BitoPro 幣託", tags: ["加密貨幣"], url: "https://www.bitopro.com", logo: "bitopro", rating: { source: "Trustpilot", score: 3.0, count: 2, url: "https://www.trustpilot.com/review/bitopro.com", note: "" },
    region: "台灣：幣託科技，已完成金管會洗錢防制登記", platforms: "App、網頁",
    intro: "台灣本土交易所，可用台幣買賣主流幣。",
    checks: [[true, "台幣入出金"], [true, "金管會登記業者"], [false, "幣種與合約比海外大所少"]] },
  { name: "Binance 幣安", tags: ["加密貨幣"], url: "https://www.binance.com", logo: "binance", rating: { source: "Trustpilot", score: null, count: 6196, url: "https://www.trustpilot.com/review/binance.com", note: "Trustpilot 因違反評論準則隱藏了評分" },
    region: "海外交易所；截至 2026-09 不在台灣金管會登記名單", platforms: "App、網頁、API",
    intro: "全球交易量最大的交易所之一，現貨與合約都很齊全。",
    checks: [[true, "幣種、合約最齊全"], [true, "流動性高"], [false, "非台灣登記業者，台幣需透過其他管道"]] },
  { name: "OKX", tags: ["加密貨幣"], url: "https://www.okx.com", logo: "okx", rating: { source: "Trustpilot", score: 2.4, count: 1768, url: "https://www.trustpilot.com/review/okx.com", note: "" },
    region: "海外交易所；截至 2026-09 不在台灣金管會登記名單", platforms: "App、網頁、API、Web3 錢包",
    intro: "大型海外交易所，合約與鏈上錢包功能完整。",
    checks: [[true, "合約、跟單功能完整"], [true, "內建 Web3 錢包"], [false, "非台灣登記業者"]] },
  { name: "Bybit", tags: ["加密貨幣"], url: "https://www.bybit.com", logo: "bybit", rating: { source: "Trustpilot", score: 2.4, count: 7733, url: "https://www.trustpilot.com/review/bybit.com", note: "" },
    region: "海外交易所；非台灣金管會登記業者", platforms: "App、網頁、API",
    intro: "以永續合約起家的海外交易所。",
    checks: [[true, "合約介面好上手"], [true, "可接 TradingView 圖表"], [false, "非台灣登記業者"]] },
  { name: "Bitget", tags: ["加密貨幣"], url: "https://www.bitget.com", logo: "bitget", rating: { source: "Trustpilot", score: 1.7, count: 1694, url: "https://www.trustpilot.com/review/bitget.com", note: "" },
    region: "海外交易所；非台灣金管會登記業者", platforms: "App、網頁、API",
    intro: "以跟單交易聞名的海外交易所。",
    checks: [[true, "跟單交易"], [true, "合約幣種多"], [false, "非台灣登記業者"]] },

  // ── 期貨 ──
  { name: "Tradovate", tags: ["期貨"], url: "https://www.tradovate.com", logo: "tradovate", rating: { source: "Trustpilot", score: 1.6, count: 1901, url: "https://www.trustpilot.com/review/tradovate.com", note: "" },
    region: "美國期貨經紀商（NinjaTrader 集團）", platforms: "網頁、App、桌機",
    intro: "雲端期貨下單平台，常見於期貨 PropFirm 考試。",
    checks: [[true, "雲端下單、免安裝"], [true, "PropFirm 常用"], [false, "圖表功能較陽春"]] },

  // ── 外匯／CFD ──
  { name: "IC Markets", tags: ["外匯 CFD"], url: "https://www.icmarkets.com", logo: "icmarkets", rating: { source: "Trustpilot", score: 4.8, count: 57273, url: "https://www.trustpilot.com/review/icmarkets.com", note: "" },
    region: "澳洲 ASIC、賽普勒斯 CySEC、塞席爾 FSA 等（2026 起品牌改稱 IC）", platforms: "MT4、MT5、cTrader、TradingView",
    intro: "以低點差聞名的外匯 CFD 券商。",
    checks: [[true, "Raw 帳戶點差低"], [true, "MT5、cTrader、TradingView 都有"], [false, "亞洲客戶多開在離岸實體，保障較少"]] },
  { name: "Fintrix Markets", tags: ["外匯 CFD"], url: "https://fintrixmarkets.com", logo: "fintrix", rating: { source: "Trustpilot", score: 4.1, count: 29, url: "https://www.trustpilot.com/review/fintrixmarkets.com", note: "" },
    region: "模里西斯 FSC（GB22200883）", platforms: "MT4、MT5、WebTrader",
    intro: "2026 年由前 Pepperstone 主管團隊推出的新興 CFD 券商，主攻亞洲。",
    checks: [[true, "主打亞洲、多語客服"], [true, "MT4、MT5 都有"], [false, "成立時間短、只有離岸監管"]] },
  { name: "Vantage", tags: ["外匯 CFD"], url: "https://www.vantagemarkets.com", logo: "vantage", rating: { source: "Trustpilot", score: 4.4, count: 15615, url: "https://www.trustpilot.com/review/vantagemarkets.com", note: "" },
    region: "英國 FCA、澳洲 ASIC、南非 FSCA、開曼 CIMA、萬那杜 VFSC", platforms: "MT4、MT5、ProTrader、TradingView",
    intro: "多地監管的老牌外匯 CFD 券商。",
    checks: [[true, "有一級監管實體"], [true, "可接 TradingView"], [false, "亞洲客戶多開在離岸實體"]] },
  { name: "TMGM", tags: ["外匯 CFD"], url: "https://www.tmgm.com", logo: "tmgm", rating: { source: "Trustpilot", score: 4.4, count: 1161, url: "https://www.trustpilot.com/review/tmgm.com", note: "" },
    region: "澳洲 ASIC、萬那杜 VFSC、模里西斯 FSC、塞席爾 FSA", platforms: "MT4、MT5、TMGM App",
    intro: "澳洲起家的外匯 CFD 券商，商品數量多。",
    checks: [[true, "商品種類多"], [true, "MT4、MT5 都有"], [false, "亞洲客戶多開在離岸實體"]] },

  // ── 下單軟體 ──
  { name: "MetaTrader 5", tags: ["下單軟體"], url: "https://www.metatrader5.com", logo: "metatrader5", rating: { source: "Trustpilot", score: 1.5, count: 184, url: "https://www.trustpilot.com/review/www.metatrader5.com", note: "" },
    platforms: "桌機、App、網頁", intro: "外匯 CFD 券商最普遍的下單平台，可跑 EA 自動交易。",
    checks: [[true, "免費、券商都支援"], [true, "可跑 EA"], [false, "介面較舊"]] },
  { name: "cTrader", tags: ["下單軟體"], url: "https://ctrader.com", logo: "ctrader", rating: { source: "Trustpilot", score: 4.8, count: 3746, url: "https://www.trustpilot.com/review/ctrader.com", note: "" },
    platforms: "桌機、網頁、App", intro: "介面現代的外匯 CFD 下單平台，部分 PropFirm 使用。",
    checks: [[true, "介面清楚、深度報價"], [true, "免費"], [false, "支援的券商比 MT5 少"]] },
  { name: "NinjaTrader", tags: ["下單軟體"], url: "https://ninjatrader.com", logo: "ninjatrader", rating: { source: "Trustpilot", score: 3.8, count: 1242, url: "https://www.trustpilot.com/review/ninjatrader.com", note: "" },
    platforms: "桌機、網頁、App", intro: "期貨下單與看盤平台，很多期貨 PropFirm 指定使用。",
    checks: [[true, "期貨 PropFirm 常用"], [true, "圖表、指標完整"], [false, "進階功能要買授權"]] },

  // ── 輔助程式 ──
  { name: "TradingView", tags: ["輔助程式"], url: "https://www.tradingview.com", logo: "tradingview", rating: { source: "Trustpilot", score: null, count: 1802, url: "https://www.trustpilot.com/review/www.tradingview.com", note: "Trustpilot 因違反評論準則隱藏了評分" },
    platforms: "網頁、桌機、App", intro: "最多人用的看盤與畫圖平台，可寫 Pine 指標、設警報。",
    checks: [[true, "圖表與社群最強"], [true, "可連多家券商下單"], [false, "多圖、多警報要付費"]] },
  { name: "TradeZella", tags: ["輔助程式"], url: "https://www.tradezella.com", logo: "tradezella", rating: { source: "Trustpilot", score: 4.8, count: 1073, url: "https://www.trustpilot.com/review/tradezella.com", note: "" },
    platforms: "網頁", intro: "交易日誌軟體，匯入成交紀錄後自動統計勝率、盈虧比。",
    checks: [[true, "自動統計績效"], [true, "支援多家券商匯入"], [false, "月費制"]] },
  { name: "Traders Connect", tags: ["輔助程式"], url: "https://tradersconnect.com", logo: "tradersconnect", rating: { source: "Trustpilot", score: 4.6, count: 483, url: "https://www.trustpilot.com/review/tradersconnect.com", note: "" },
    platforms: "網頁", intro: "跨帳戶複製下單與風控工具，常用來同時管理多個考試帳戶。",
    checks: [[true, "多帳戶同步下單"], [true, "可設風控規則"], [false, "月費制"]] },
];
