# PropFirm 資料每週查證流程

給每週排程用的固定流程。資料只在 `data/firms.json`，網站的「PropFirm 資助考試整理」列表與每家詳細頁都讀這個檔案。

## 規則
- 只改 `data/firms.json`，不要動其他程式碼。
- 一律以各家**官網或官方說明中心**為準；第三方網站只能拿來找線索，數字要回官網核對。查不到或互相矛盾就保留原值，並在回報裡註明。
- 價格寫官網定價（不含折扣碼），帶幣別符號（$、€）。查不到寫 `"—"`。
- 文字用繁體中文，數字格式照現有寫法（例如 `$3,000`、`10%，靜態`）。
- 不要改 `code`、`uses`（折扣碼與排名由站長手動維護）。
- 方案下架就移除，新方案可以新增；`checks`（列表頁 ✔／✘ 重點）要跟著規則變動更新。
- `updated` 改成這次查證的日期（YYYY-MM-DD，台北時間）。

## 每家要核對的項目
每個方案（programs）：
- `type`：幾階段考試／直接實戰
- `rules`：獲利目標、最大回撤（金額或 % 與靜態／EOD 追蹤／日內追蹤）、每日虧損、一致性（考試、實戰）、最少交易天數、時間限制、分潤、出金條件、啟用費或月費、平台
- `cols` + `sizes`：每個帳戶規模一列（規模、目標、回撤、每日虧損、價格等）

## 有變動時
1. 建新分支 `firms-update-YYYYMMDD`，commit 訊息寫「PropFirm 每週查證 YYYY-MM-DD」，push 到 GitHub（**不要** push 到 main，不要合併）。
2. Vercel 會自動為這個分支建立預覽網站：`https://ta-site-git-firms-update-YYYYMMDD-maxcssyxz-3352.vercel.app/firms`
3. 回報給站長：每家改了什麼（舊值 → 新值）、查不到的項目、預覽網址，以及同意上線的連結：
   `https://github.com/sourire1117/ta-site/compare/main...firms-update-YYYYMMDD`（按 Create pull request → Merge 就會上線）。

## 沒有變動時
不要建分支，只回報「本週查證無變動」與查證日期。
