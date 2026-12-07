# TA 交易助教

記錄 Prop 考試成本與出金、AI 讀發票、Propfirm 考試排行。

- 網站：Next.js（放在 Vercel）
- 登入與資料庫：Supabase（只開 Google 登入，每個人只能讀寫自己的資料）
- AI：Anthropic Claude Haiku（`app/api/extract/route.ts`）

## 設定
1. Supabase → SQL Editor：貼上 `supabase/schema.sql` 執行。
2. Vercel 環境變數：照 `.env.example` 填。
3. 每月更新排行：改 `lib/firms.ts`。
