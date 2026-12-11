// PropFirm 資助考試整理資料：內容在 data/firms.json（每週排程自動查證，有變動會開待確認版本）。
// 排名依 TA 折扣碼每月使用量。PropFirm 常改規則，一律以官網為準。
import data from "@/data/firms.json";

export type Program = { name: string; type: string; rules: [string, string][]; payout?: [string, string][]; cols: string[]; sizes: string[][]; notes?: string[] };
export type Tier = "OP" | "T1" | "T2" | "T3" | "T4";
export type Rating = { source: string; score: number | null; count: number; url: string; note: string; few?: boolean };
export type Pfm = { country: string; years: number; alloc: string; url: string };
export type Firm = {
  tier: Tier; rating: Rating;
  slug: string; name: string; logo: string; cat: "期貨" | "CFD" | "加密貨幣"; url: string; code: string; deal?: string; uses: number; site?: string; partner?: boolean; tierNote?: string; // site：官網（url 是推薦連結時用）；partner：TA 合作；tierNote：分級說明 // deal：折扣碼的減免力度（例如 40% off＋免啟用費）
  pfm?: Pfm; lite?: boolean; official?: boolean; // official＝url 是官網；false 時 url 指向參考資料頁
  checks: [string, boolean, string][]; programs: Program[]; plan: string; // checks：標題、是否優點、詳細說明
};

export const FIRMS_UPDATED: string = data.updated;
export const FIRMS: Firm[] = (data.firms as unknown as Omit<Firm, "plan">[]).map((f) => ({ ...f, plan: f.programs.length ? f.programs.map((p) => p.name).join("／") : "詳細規則整理中" }));

export const TIERS: { t: Tier; label: string; desc: string }[] = [
  { t: "OP", label: "OP", desc: "國際評價頂尖＋華語圈公認首選" },
  { t: "T1", label: "T1", desc: "評價高、華語圈口碑好，值得優先考慮" },
  { t: "T2", label: "T2", desc: "老牌或券商背景，但評價普通或規則較嚴" },
  { t: "T3", label: "T3", desc: "評分偏低或爭議較多，買前多查" },
  { t: "T4", label: "T4", desc: "新公司或評論太少，先觀望" },
];
