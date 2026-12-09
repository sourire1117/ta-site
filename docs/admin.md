# 站長操作（Supabase SQL Editor）

## 認證交易員（通過後才能在出金論壇發文）
```sql
insert into public.verified_traders (user_id, display_name, contact)
select id, '交易員名字', 'Discord: xxx' from auth.users where email = '對方的 Gmail';
```

## 新增一筆認證出金（會出現在出金論壇、收件夾、跑馬燈）
```sql
insert into public.payout_feed (trader, firm, amount_usd, payout_date, verified, user_id)
select '交易員名字', 'FTMO', 1234.56, '2026-12-09', true, id from auth.users where email = '對方的 Gmail';
```

## 被檢舉的內容
檢舉後會自動隱藏（hidden = true）。到 Table Editor 的 forum_posts／forum_comments 看 hidden = true 的列，沒問題就改回 false，有問題就刪除。檢舉紀錄在 forum_reports。

## 清掉測試資料
```sql
delete from public.payout_feed where is_test;
delete from public.announcements where is_test;
delete from public.verified_traders where is_test; -- 會連同測試帳號的文章一起刪
```
