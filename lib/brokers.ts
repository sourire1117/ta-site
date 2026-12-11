// 知名券商與交易輔助程式整理（2026-12 整理；監管、價格、功能會變動，以官網為準）
export type Tag = "加密貨幣" | "期貨" | "外匯 CFD" | "下單軟體／輔助程式";
export type Broker = {
  name: string; tags: Tag[]; url: string; logo: string; // logo＝/public/brokers 裡的 png 檔名
  region?: string;            // 監管／登記
  platforms?: string;         // 可用平台
  intro: string;              // 一句話介紹
  checks: [boolean, string][]; // ✔️／❌ 重點
  tier: BTier;                // OP～T4，同 PropFirm 分級
  partner?: boolean;          // 與 TA 合作：卡片標「TA 合作」
  invite?: string;            // TA 邀請碼（合作券商才有）
  site?: string;              // url 是 TA 專屬推薦連結時，這裡放官網網址（只拿來顯示）
  perk?: { big: string; unit: string; sub: string }; // 卡片上的大字優惠，例如 40% 贈金
  perks?: { title: string; en: string; items: string[] }[]; // 詳細頁的 TA 專屬優惠
  perksNote?: string;
  rating?: { source: string; score: number | null; count: number; url: string; note: string }; // 以 Trustpilot 為主；評分隱藏或評價太少時改用 App Store／Google Play，每週更新
};

export type BTier = "OP" | "T1" | "T2" | "T3" | "T4";
export const BTIERS: { t: BTier; desc: string }[] = [
  { t: "OP", desc: "業界標竿・華語圈公認首選" },
  { t: "T1", desc: "華語圈口碑好・常用" },
  { t: "T2", desc: "穩定可用・評價普通或有爭議" },
  { t: "T3", desc: "評分被隱藏・需多注意" },
  { t: "T4", desc: "新品牌・評論太少" },
];

export const TAGS: Tag[] = ["加密貨幣", "期貨", "外匯 CFD", "下單軟體／輔助程式"];

export const BROKERS: Broker[] = [
  // ── 加密貨幣 ──
  { name: "MAX 交易所", tags: ["加密貨幣"], url: "https://max.maicoin.com", logo: "max", tier: "T2", rating: { source: "Google Play", score: 3.9, count: 2570, url: "https://play.google.com/store/apps/details?id=com.maicoin.max", note: "Trustpilot 只有 1 則評價，改用 Google Play App 評分" },
    region: "台灣：現代財富科技，已完成金管會洗錢防制登記", platforms: "App、網頁",
    intro: "台灣本土交易所，台幣直接入出金。",
    checks: [[true, "台幣入出金"], [true, "金管會登記業者"], [false, "合約／槓桿商品少"]] },
  { name: "BitoPro 幣託", tags: ["加密貨幣"], url: "https://www.bitopro.com", logo: "bitopro", tier: "T2", rating: { source: "App Store", score: 4.6, count: 4541, url: "https://apps.apple.com/tw/app/id6468561188", note: "Trustpilot 只有 2 則評價，改用台灣 App Store 評分" },
    region: "台灣：幣託科技，已完成金管會洗錢防制登記", platforms: "App、網頁",
    intro: "台灣本土交易所，可用台幣買賣主流幣。",
    checks: [[true, "台幣入出金"], [true, "金管會登記業者"], [false, "幣種與合約比海外大所少"]] },
  { name: "Binance 幣安", tags: ["加密貨幣"], url: "https://www.binance.com/register?ref=TAPROPFIRM10", site: "binance.com", logo: "binance", tier: "OP", partner: true, invite: "TAPROPFIRM10",
    perk: { big: "20%", unit: "手續費返佣", sub: "現貨 20% · 合約 10%" },
    perks: [
      { title: "現貨交易返佣", en: "Spot Trading Rebate", items: ["享 20% 現貨交易手續費返佣"] },
      { title: "合約交易返佣", en: "Futures Trading Rebate", items: ["享 10% 合約交易手續費返佣"] },
      { title: "專屬推廣碼", en: "Referral Code", items: ["推廣碼：TAPROPFIRM10"] },
    ],
    perksNote: "返佣比例、適用交易品種及結算方式，皆依交易所官方活動規範為準。加密貨幣及槓桿交易具有風險", rating: { source: "Google Play", score: 4.7, count: 4900000, url: "https://play.google.com/store/apps/details?id=com.binance.dev", note: "Trustpilot 隱藏了幣安的評分，改用 Google Play App 評分" },
    region: "海外交易所，台灣可註冊；截至 2026-12 未完成金管會洗錢防制登記", platforms: "App、網頁、API",
    intro: "全球交易量最大的交易所之一，現貨與合約都很齊全。",
    checks: [[true, "台灣可以註冊使用"], [true, "幣種、合約最齊全"], [true, "流動性高"], [false, "台幣入出金要透過 P2P 等管道，入出金遇到問題可以找 TA 協助"]] },
  { name: "OKX", tags: ["加密貨幣"], url: "https://www.okx.com", logo: "okx", tier: "T1", rating: { source: "Trustpilot", score: 2.4, count: 1768, url: "https://www.trustpilot.com/review/okx.com", note: "" },
    region: "海外交易所，台灣可註冊；截至 2026-12 未完成金管會洗錢防制登記", platforms: "App、網頁、API、Web3 錢包",
    intro: "大型海外交易所，合約與鏈上錢包功能完整。",
    checks: [[true, "台灣可以註冊使用"], [true, "合約、跟單功能完整"], [true, "內建 Web3 錢包"], [false, "未在台灣金管會登記；帳戶或入出金問題可以先找 TA 協助聯繫客服"]] },
  { name: "Bybit", tags: ["加密貨幣"], url: "https://www.bybit.com", logo: "bybit", tier: "T1", rating: { source: "Trustpilot", score: 2.4, count: 7733, url: "https://www.trustpilot.com/review/bybit.com", note: "" },
    region: "海外交易所，台灣可註冊；未完成金管會洗錢防制登記", platforms: "App、網頁、API",
    intro: "以永續合約起家的海外交易所。",
    checks: [[true, "台灣可以註冊使用"], [true, "合約介面好上手"], [true, "可接 TradingView 圖表"], [false, "未在金管會登記，糾紛較難在台處理"]] },
  { name: "Bitget", tags: ["加密貨幣"], url: "https://www.bitget.com", logo: "bitget", tier: "T2", rating: { source: "Trustpilot", score: 1.7, count: 1694, url: "https://www.trustpilot.com/review/bitget.com", note: "" },
    region: "海外交易所，台灣可註冊；未完成金管會洗錢防制登記", platforms: "App、網頁、API",
    intro: "以跟單交易聞名的海外交易所。",
    checks: [[true, "台灣可以註冊使用"], [true, "跟單交易"], [true, "合約幣種多"], [false, "未在金管會登記，糾紛較難在台處理"]] },
  { name: "MEXC 抹茶", tags: ["加密貨幣"], url: "https://promote.mexc.com/a/bW16ahfF", site: "mexc.com", logo: "mexc", tier: "T1", partner: true, invite: "mexc-Ta",
    perk: { big: "20%", unit: "手續費返佣", sub: "現貨 20% · 合約 20%" },
    perks: [
      { title: "現貨交易返佣", en: "Spot Trading Rebate", items: ["享 20% 現貨交易手續費返佣"] },
      { title: "合約交易返佣", en: "Futures Trading Rebate", items: ["享 20% 合約交易手續費返佣"] },
      { title: "專屬推廣碼", en: "Referral Code", items: ["推廣碼：mexc-Ta"] },
    ],
    perksNote: "返佣比例、適用交易品種及結算方式，皆依交易所官方活動規範為準。加密貨幣及槓桿交易具有風險", rating: { source: "Google Play", score: 3.4, count: 39500, url: "https://play.google.com/store/apps/details?id=com.mexcpro.client", note: "Trustpilot 因違反評論準則停用了 MEXC 的評分，改用 Google Play App 評分" },
    region: "海外交易所，台灣可註冊；未完成金管會洗錢防制登記", platforms: "App、網頁、API",
    intro: "以幣種多、上新幣快、手續費低聞名的海外交易所。",
    checks: [[true, "台灣可以註冊使用"], [true, "幣種多、新幣上架快"], [true, "現貨與合約手續費低"], [false, "未在金管會登記，糾紛較難在台處理"]] },

  // ── 期貨 ──
  { name: "Tradovate", tags: ["期貨"], url: "https://www.tradovate.com", logo: "tradovate", tier: "T2", rating: { source: "Trustpilot", score: 1.6, count: 1901, url: "https://www.trustpilot.com/review/tradovate.com", note: "" },
    region: "美國期貨經紀商（NinjaTrader 集團）", platforms: "網頁、App、桌機",
    intro: "雲端期貨下單平台，常見於期貨 PropFirm 考試。",
    checks: [[true, "雲端下單、免安裝"], [true, "PropFirm 常用"], [false, "圖表功能較陽春"]] },

  // ── 外匯／CFD ──
  { name: "IC Markets", tags: ["外匯 CFD"], url: "https://www.icmarkets.com", logo: "icmarkets", tier: "OP", rating: { source: "Trustpilot", score: 4.8, count: 57273, url: "https://www.trustpilot.com/review/icmarkets.com", note: "" },
    region: "澳洲 ASIC、賽普勒斯 CySEC、塞席爾 FSA 等（2026 起品牌改稱 IC）", platforms: "MT4、MT5、cTrader、TradingView",
    intro: "以低點差聞名的外匯 CFD 券商。",
    checks: [[true, "Raw 帳戶點差低"], [true, "MT5、cTrader、TradingView 都有"], [false, "亞洲客戶多開在離岸實體，保障較少"]] },
  { name: "Fintrix Markets", tags: ["外匯 CFD"], url: "https://portal.fintrixmarkets.com/links/go/325", site: "fintrixmarkets.com", logo: "fintrix", tier: "T1", partner: true,
    perk: { big: "40%", unit: "入金贈金", sub: "最高 2,000 USD · 28 天免庫存費" },
    perks: [
      { title: "入金贈金", en: "Deposit Bonus", items: ["首次入金享 40% 贈金，最高 2,000 USD", "後續每次入金享 20% 贈金，最高 2,000 USD", "贈金可承擔交易浮虧，增加帳戶可用保證金"] },
      { title: "交易優惠", en: "Trading Benefits", items: ["享有 28 天免庫存費（Swap-Free）", "降低隔夜及中長線持倉成本"] },
      { title: "贈金轉現金", en: "Bonus to Cash", items: ["每完成 1 手有效交易量，可將 10 USD 贈金轉為現金", "於第 28 天後統一結算，依有效交易手數及剩餘贈金額度進行現金轉換"] },
    ],
    perksNote: "相關優惠、有效交易手數、贈金轉換及出金條件，皆依經紀商官方活動規範為準。槓桿交易具有風險", rating: { source: "Trustpilot", score: 4.1, count: 29, url: "https://www.trustpilot.com/review/fintrixmarkets.com", note: "2025 年新成立，目前各平台評論都很少（沒有 App），Trustpilot 是數量最多的來源" },
    region: "模里西斯 FSC（GB22200883）", platforms: "MT4、MT5、WebTrader",
    intro: "2026 年由前 Pepperstone 主管團隊推出的新興 CFD 券商，主攻亞洲。",
    checks: [[true, "主打亞洲、多語客服"], [true, "MT4、MT5 都有"], [false, "成立時間較短、目前為離岸監管；開戶、入出金問題可以找 TA 協助"]] },
  { name: "Vantage", tags: ["外匯 CFD"], url: "https://www.vantagemarkets.com/open-live-account/?affid=MzIzNjM5NDM=&invitecode=Mrmfm4ma", site: "vantagemarkets.com", logo: "vantage", tier: "T1", partner: true, invite: "Mrmfm4ma",
    perk: { big: "50%", unit: "入金贈金", sub: "首入金最高 500 USD · 閒置資金生息" },
    perks: [
      { title: "入金贈金", en: "Deposit Bonus", items: ["首次入金享 50% 贈金，最高 500 USD", "後續每次入金享 10% 贈金", "贈金可承擔交易浮虧，增加帳戶可用保證金"] },
      { title: "閒置資金生息", en: "Interest on Funds", items: ["閒置資金可享 5.32%～12.32% 年化利率", "實際適用利率依官方活動條件及資金級距而定"] },
      { title: "專屬邀請碼", en: "Referral Code", items: ["邀請碼：Mrmfm4ma"] },
    ],
    perksNote: "贈金、資金生息及出金條件皆依經紀商官方活動規範為準。年化利率不代表保證收益，槓桿交易具有風險", rating: { source: "Trustpilot", score: 4.4, count: 15615, url: "https://www.trustpilot.com/review/vantagemarkets.com", note: "" },
    region: "英國 FCA、澳洲 ASIC、南非 FSCA、開曼 CIMA、萬那杜 VFSC", platforms: "MT4、MT5、ProTrader、TradingView",
    intro: "多地監管的老牌外匯 CFD 券商。",
    checks: [[true, "有一級監管實體"], [true, "可接 TradingView"], [false, "亞洲客戶開在離岸監管的實體；開戶、入出金問題可以找 TA 協助"]] },
  { name: "TMGM", tags: ["外匯 CFD"], url: "https://www.tmgm.com", logo: "tmgm", tier: "T1", rating: { source: "Trustpilot", score: 4.4, count: 1161, url: "https://www.trustpilot.com/review/tmgm.com", note: "" },
    region: "澳洲 ASIC、萬那杜 VFSC、模里西斯 FSC、塞席爾 FSA", platforms: "MT4、MT5、TMGM App",
    intro: "澳洲起家的外匯 CFD 券商，商品數量多。",
    checks: [[true, "商品種類多"], [true, "MT4、MT5 都有"], [false, "亞洲客戶多開在離岸實體"]] },

  // ── 下單軟體／輔助程式（下單平台、看盤、跟單、紀錄工具） ──
  { name: "MetaTrader 5", tags: ["下單軟體／輔助程式"], url: "https://www.metatrader5.com", logo: "metatrader5", tier: "OP", rating: { source: "Google Play", score: 4.7, count: 1210000, url: "https://play.google.com/store/apps/details?id=net.metaquotes.metatrader5", note: "Trustpilot 只有 184 則評價，改用 Google Play App 評分" },
    platforms: "桌機、App、網頁", intro: "外匯 CFD 券商最普遍的下單平台，可跑 EA 自動交易。",
    checks: [[true, "免費、券商都支援"], [true, "可跑 EA"], [false, "介面較舊"]] },
  { name: "cTrader", tags: ["下單軟體／輔助程式"], url: "https://ctrader.com", logo: "ctrader", tier: "T1", rating: { source: "Trustpilot", score: 4.8, count: 3746, url: "https://www.trustpilot.com/review/ctrader.com", note: "" },
    platforms: "桌機、網頁、App", intro: "介面現代的外匯 CFD 下單平台，部分 PropFirm 使用。",
    checks: [[true, "介面清楚、深度報價"], [true, "免費"], [false, "支援的券商比 MT5 少"]] },
  { name: "NinjaTrader", tags: ["下單軟體／輔助程式"], url: "https://ninjatrader.com", logo: "ninjatrader", tier: "T2", rating: { source: "Trustpilot", score: 3.8, count: 1242, url: "https://www.trustpilot.com/review/ninjatrader.com", note: "" },
    platforms: "桌機、網頁、App", intro: "期貨下單與看盤平台，很多期貨 PropFirm 指定使用。",
    checks: [[true, "期貨 PropFirm 常用"], [true, "圖表、指標完整"], [false, "進階功能要買授權"]] },

  { name: "TradingView", tags: ["下單軟體／輔助程式"], url: "https://www.tradingview.com", logo: "tradingview", tier: "OP", rating: { source: "Google Play", score: 4.6, count: 956000, url: "https://play.google.com/store/apps/details?id=com.tradingview.tradingviewapp", note: "Trustpilot 隱藏了 TradingView 的評分，改用 Google Play App 評分" },
    platforms: "網頁、桌機、App", intro: "最多人用的看盤與畫圖平台，可寫 Pine 指標、設警報。",
    checks: [[true, "圖表與社群最強"], [true, "可連多家券商下單"], [false, "多圖、多警報要付費"]] },
  { name: "TradeZella", tags: ["下單軟體／輔助程式"], url: "https://refer.tradezella.com/a-n-chen", site: "tradezella.com", logo: "tradezella", tier: "T1", partner: true,
    perk: { big: "20%", unit: "OFF", sub: "新用戶首次購買打 8 折" },
    perks: [
      { title: "新用戶首購優惠", en: "First Purchase Discount", items: ["透過 TA 專屬連結註冊，新用戶首次購買享 8 折（20% off）"] },
    ],
    perksNote: "優惠內容與適用方案，皆依 TradeZella 官方活動規範為準", rating: { source: "Trustpilot", score: 4.8, count: 1073, url: "https://www.trustpilot.com/review/tradezella.com", note: "" },
    platforms: "網頁", intro: "交易日誌軟體，匯入成交紀錄後自動統計勝率、盈虧比。",
    checks: [[true, "自動統計績效"], [true, "支援多家券商匯入"], [false, "月費制（用 TA 專屬連結首購 8 折）"]] },
  { name: "Tradesyncer", tags: ["下單軟體／輔助程式"], url: "https://app.tradesyncer.com/?ref=TS817A7A84", site: "tradesyncer.com", logo: "tradesyncer", tier: "T1", partner: true, rating: { source: "Trustpilot", score: null, count: 0, url: "https://www.trustpilot.com/review/tradesyncer.com", note: "Trustpilot 以違反評論準則為由暫停顯示評分，公司表示正在申訴" },
    region: "荷蘭阿姆斯特丹", platforms: "網頁、App", intro: "期貨考試常用的雲端跨帳戶複製下單工具，一個主帳號同步多家 PropFirm 帳戶，另附交易日誌。",
    checks: [[true, "一次同步多家 PropFirm 帳戶"], [true, "雲端執行，不用自己開 VPS"], [true, "內建交易日誌"], [false, "雲端跟單偶有延遲，建議先用小帳戶測試設定"], [false, "Trustpilot 評分暫停顯示中，官方正在申訴"]] },
  { name: "Traders Connect", tags: ["下單軟體／輔助程式"], url: "https://tradersconnect.com", logo: "tradersconnect", tier: "T2", rating: { source: "Trustpilot", score: 4.6, count: 483, url: "https://www.trustpilot.com/review/tradersconnect.com", note: "" },
    platforms: "網頁", intro: "跨帳戶複製下單與風控工具，常用來同時管理多個考試帳戶。",
    checks: [[true, "多帳戶同步下單"], [true, "可設風控規則"], [false, "月費制"]] },
];
