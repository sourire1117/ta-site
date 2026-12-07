// Propfirm 考試排行資料。排名依 TA 折扣碼每月使用量（目前為示範數字），規則於 2026-12 整理，以官網為準。
// 每月更新時改這個檔案就好。
export type Firm = { name: string; logo: string; cat: "期貨" | "CFD"; plan: string; url: string; code: string; uses: number; checks: [string, boolean][] };

export const FIRMS: Firm[] = [
  { name: "Lucid Trading", logo: "lucid", cat: "期貨", plan: "LucidFlex", url: "https://lucidtrading.com", code: "", uses: 0, checks: [["EOD 追蹤回撤", true], ["無每日虧損（可選）", true], ["考試一致性 40%", false], ["實戰無一致性", true], ["一次性費用", true], ["無法一日過關", false]] },
  { name: "FTMO", logo: "ftmo", cat: "CFD", plan: "2-Step", url: "https://ftmo.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["無一致性", true], ["考試費出金退還", true], ["每日虧損 5%", false], ["無法一日過關（4 天）", false]] },
  { name: "Tradeify", logo: "tradeify", cat: "期貨", plan: "Select", url: "https://tradeify.co", code: "", uses: 0, checks: [["EOD 追蹤回撤", true], ["考試無每日虧損", true], ["實戰無一致性", true], ["考試一致性 40%", false], ["月費制", false]] },
  { name: "The5ers", logo: "the5ers", cat: "CFD", plan: "High Stakes", url: "https://the5ers.com", code: "", uses: 0, checks: [["目標 8%／5%", true], ["槓桿 1:100", true], ["無一致性", true], ["需 3 個獲利日", false], ["每日虧損 5%", false]] },
  { name: "FundedNext Futures", logo: "fundednext", cat: "期貨", plan: "Legacy", url: "https://fundednext.com", code: "", uses: 0, checks: [["EOD 追蹤回撤", true], ["無每日虧損", true], ["實戰無一致性", true], ["24 小時出金保證", true], ["考試一致性 40%", false], ["不能過夜", false]] },
  { name: "FundingPips", logo: "fundingpips", cat: "CFD", plan: "2-Step Standard", url: "https://fundingpips.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["目標 8%／5%", true], ["無一致性", true], ["實戰不能過週末", false], ["規則常改", false]] },
  { name: "Topstep", logo: "topstep", cat: "期貨", plan: "Combine 50K", url: "https://www.topstep.com", code: "", uses: 0, checks: [["前 $10K 利潤 100%", true], ["EOD 追蹤回撤", true], ["一致性 50%", false], ["月費＋啟用費", false], ["不能過夜", false]] },
  { name: "Blue Guardian Futures", logo: "blueguardian", cat: "期貨", plan: "Standard", url: "https://blueguardian.com/futures", code: "", uses: 0, checks: [["EOD 追蹤回撤", true], ["考試無一致性", true], ["軟性每日虧損", true], ["前 $15K 利潤 100%", true], ["實戰一致性 40%", false]] },
  { name: "BrightFunded", logo: "brightfunded", cat: "CFD", plan: "2-Step", url: "https://brightfunded.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["完全無一致性", true], ["目標 8%／5%", true], ["每階段最少 5 天", false]] },
  { name: "Vest Markets", logo: "vest", cat: "CFD", plan: "1-Step", url: "https://www.vestmarkets.com", code: "", uses: 0, checks: [["靜態回撤", true], ["無一致性", true], ["可一日過關", true], ["每日虧損可不設", true], ["回撤只有 6%", false]] },
  { name: "Blueberry Funded", logo: "blueberry", cat: "CFD", plan: "Prime 2-Step", url: "https://blueberryfunded.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["無一致性", true], ["每日虧損 4%", false], ["第二階段 6%", false]] },
  { name: "OANDA", logo: "oanda", cat: "CFD", plan: "Classic", url: "https://proptrader.oanda.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["券商背景", true], ["每日獲利上限", false], ["新聞交易受限", false]] },
  { name: "SiegPath", logo: "siegpath", cat: "CFD", plan: "2-Step Standard", url: "https://www.siegpath.com", code: "", uses: 0, checks: [["靜態回撤 10%", true], ["每階段 180 天限制", false], ["第三方評分偏低", false]] },
];
