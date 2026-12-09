// PropFirm 資助考試整理資料：內容在 data/firms.json（每週排程自動查證，有變動會開待確認版本）。
// 排名依 TA 折扣碼每月使用量。PropFirm 常改規則，一律以官網為準。
import data from "@/data/firms.json";

export type Program = { name: string; type: string; rules: [string, string][]; payout?: [string, string][]; cols: string[]; sizes: string[][]; notes?: string[] };
export type Firm = {
  slug: string; name: string; logo: string; cat: "期貨" | "CFD"; url: string; code: string; uses: number;
  checks: [string, boolean, string][]; programs: Program[]; plan: string; // checks：標題、是否優點、詳細說明
};

export const FIRMS_UPDATED: string = data.updated;
export const FIRMS: Firm[] = (data.firms as unknown as Omit<Firm, "plan">[]).map((f) => ({ ...f, plan: f.programs.map((p) => p.name).join("／") }));
