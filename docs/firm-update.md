# PropFirm 資料每週查證流程

給每週排程用的固定流程。資料只在 `data/firms.json`，網站的「PropFirm 資助考試整理」列表與每家詳細頁都讀這個檔案。

## 規則
- 只改 `data/firms.json`（以及 `lib/brokers.ts` 裡的 rating），不要動其他程式碼。
- 一律以各家**官網或官方說明中心**為準；第三方網站只能拿來找線索，數字要回官網核對。查不到或互相矛盾就保留原值，並在回報裡註明。
- 價格寫官網定價（不含折扣碼），帶幣別符號（$、€）。查不到寫 `"—"`。
- 文字用繁體中文，數字格式照現有寫法（例如 `$3,000`、`10%，靜態`）。
- 不要改 `code`、`deal`、`uses`（折扣碼、減免力度與排名由站長手動維護）。
- 有 `code` 的公司，`url` 是 TA 的推薦連結（例如 `?referralCode=VTA`、`/r/vta`），**絕對不要改回官網首頁**；查證規則時另外開官網讀，`url` 保持原樣。
- 方案下架就移除，新方案可以新增。
- `checks` 每項是 `[標題, 是否優點, 詳細說明]`：標題簡短（列表頁顯示），詳細說明用一兩句白話寫出規則內容與對交易的影響（詳細頁顯示）。規則變動時三者都要更新。
- `updated` 改成這次查證的日期（YYYY-MM-DD，台北時間）。

## 評價與分級（每週也要更新）
- `rating`（PropFirm）：到 `rating.url`（PropFirmMatch 該公司的 reviews 頁）讀星等 `score` 與認證評論數 `count`。PFM 顯示「Less than 10/20 reviews」時 `score` 設 `null`、`count` 0、`few: true`。PFM 未收錄的公司（例如 Blue Guardian、SiegPath）才用 Trustpilot，`note` 註明。交易所（lib/brokers.ts）仍用 Trustpilot。
- 交易所與輔助工具的評價在 `lib/brokers.ts` 每一家的 `rating`，同樣方式更新（這是唯一允許修改的程式檔，只能改 rating 的數字與 note）。
- `rating`：客觀數字，PropFirm 一律照 PropFirmMatch、交易所照 Trustpilot（交易所評分被隱藏或少於 100 則時可改用 App Store／Google Play，source 寫清楚），不得為了分級去調整星等。
- `tier`（OP、T1～T4）：TA 綜合評等＝評分數據為底＋華語圈主觀判斷（論壇與社群口碑、出金經驗、中文客服、亞洲時段規則）。TA 手動調過的分級以 TA 為準，排程只能「建議」調整並在回報裡說明理由，不可自行改動。新公司的參考門檻（PFM 分數／評論數）：OP＝4.6 以上且 300 則以上；T1＝4.3 以上且 100 則以上；T2＝4.0 以上且 20 則以上；T3＝4.0 以下；T4＝評論未滿 20 則或新公司。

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
- My Funded Perps（官方限制台灣）
- Orion Funded、Ment Funding、Leveraged、Nordic Funder、Ylos Trading、Propr、WenCrypto（2026-12：評論太少、資訊不足，TA 決定不收）

## 名單來源（每週也要對一次）
- 名單＝PropFirmMatch 外匯（/all-prop-firms?tab=all&show=all）、期貨（/futures/all-prop-firms?tab=all&show=all）、加密貨幣（/crypto/all-prop-firms?tab=all&show=all）所有公司，扣掉「限制台灣」名單（/prop-firm-lists/restricted-countries/taiwan、/futures/…、/crypto/…）。
- PFM 新增的公司：加一筆 `lite: true` 的基本資料（logo 留空會顯示縮寫，pfm 填國家／營運年數／最高資金）；PFM 移除或改成限制台灣的：在回報裡列出，等 TA 確認再刪。
- `lite` 公司的詳細規則（checks、programs）可以每週補幾家，補完把 `lite` 拿掉、`url` 換成官網。

## 寫法規定（2026-12 起）
- 網站上不露出 PropFirmMatch 名稱；規則用 TA 自己的話整理。評分與資料來源只寫在頁面最下方「參考資料」（官網、PropFirmMatch、Trustpilot），並註明每週一更新。
- 「台灣交易員可以報名」以官方限制國家清單為準（官網或官方 Help Center），PFM 只當交叉比對。官方有特別限制（例如 E8 Markets 對台灣帳戶規模設上限）要寫進 checks。
- 新收錄的公司：要有一定評論數或明確的母公司背景；評論極少、資訊不足的不收。
- 每個方案的帳戶規模要列完整（所有規模＋價格），價格用官網原價。
- logo 放 public/logos/<slug>.png（128×128 正方形）；淺色 logo 墊深色底。
