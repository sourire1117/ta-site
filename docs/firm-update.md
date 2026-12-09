# PropFirm 資料每週查證流程

給每週排程用的固定流程。資料只在 `data/firms.json`，網站的「PropFirm 資助考試整理」列表與每家詳細頁都讀這個檔案。

## 規則
- 只改 `data/firms.json`（以及 `lib/brokers.ts` 裡的 rating），不要動其他程式碼。
- 一律以各家**官網或官方說明中心**為準；第三方網站只能拿來找線索，數字要回官網核對。查不到或互相矛盾就保留原值，並在回報裡註明。
- 價格寫官網定價（不含折扣碼），帶幣別符號（$、€）。查不到寫 `"—"`。
- 文字用繁體中文，數字格式照現有寫法（例如 `$3,000`、`10%，靜態`）。
- 不要改 `code`、`uses`（折扣碼與排名由站長手動維護）。
- 方案下架就移除，新方案可以新增。
- `checks` 每項是 `[標題, 是否優點, 詳細說明]`：標題簡短（列表頁顯示），詳細說明用一兩句白話寫出規則內容與對交易的影響（詳細頁顯示）。規則變動時三者都要更新。
- `updated` 改成這次查證的日期（YYYY-MM-DD，台北時間）。

## 評價與分級（每週也要更新）
- `rating`：到 `rating.url`（Trustpilot）讀目前星等 `score` 與評價數 `count`。Trustpilot 隱藏評分時 `score` 設 `null`，`note` 寫「Trustpilot 因違反評論準則隱藏了評分」；沒有評價時 `count` 為 0、`note` 寫「Trustpilot 尚無評價」。
- 交易所與輔助工具的評價在 `lib/brokers.ts` 每一家的 `rating`，同樣方式更新（這是唯一允許修改的程式檔，只能改 rating 的數字與 note）。
- `rating`：客觀數字，一律照 Trustpilot（交易所評分被隱藏或少於 100 則時可改用 App Store／Google Play，source 寫清楚），不得為了分級去調整星等。
- `tier`（OP、T1～T4）：TA 綜合評等＝Trustpilot 數據為底＋華語圈主觀判斷（論壇與社群口碑、出金經驗、中文客服、亞洲時段規則）。TA 手動調過的分級以 TA 為準，排程只能「建議」調整並在回報裡說明理由，不可自行改動。以下門檻是參考：OP＝評分 4.7 以上且評價數上萬、規則清楚；T1＝評分 4.4 以上、評價數數千以上、出金穩定；T2＝老牌或券商背景但評分 3.5–4.3 或規則較嚴；T3＝評分被平台隱藏或爭議多；T4＝評價太少（少於 100 則）或資料不足。評分或評價數跨過門檻才調整，並在回報裡寫出原因。

## 每家要核對的項目
每個方案（programs）：
- `type`：幾階段考試／直接實戰
- `rules`：獲利目標、最大回撤（金額或 % 與靜態／EOD 追蹤／日內追蹤）、每日虧損、一致性（考試、實戰）、最少交易天數、時間限制、分潤、出金條件、啟用費或月費、平台
- `payout`：出金規則（每次可領比例、各規模上限、出金條件、頻率、最少金額、分潤、手續費、到帳時間、退費）
- `cols` + `sizes`：每個帳戶規模一列（規模、目標、回撤、每日虧損、價格等）

## 有變動時
1. 建新分支 `firms-update-YYYYMMDD`，commit 訊息寫「PropFirm 每週查證 YYYY-MM-DD」，push 到 GitHub（**不要** push 到 main，不要合併）。
2. Vercel 會自動為這個分支建立預覽網站：`https://ta-site-git-firms-update-YYYYMMDD-maxcssyxz-3352.vercel.app/firms`
3. 回報給站長：每家改了什麼（舊值 → 新值）、查不到的項目、預覽網址，以及同意上線的連結：
   `https://github.com/sourire1117/ta-site/compare/main...firms-update-YYYYMMDD`（按 Create pull request → Merge 就會上線）。

## 沒有變動時
不要建分支，只回報「本週查證無變動」與查證日期。

## 已移除（不要加回）
- OANDA（2026-12：已不再經營 PropFirm）
