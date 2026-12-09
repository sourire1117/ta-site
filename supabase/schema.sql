-- TA 交易助教：資料庫結構
-- 在 Supabase → SQL Editor 貼上整段，按 Run。可以重複執行。

-- ① 資金紀錄：每一筆考試費、出金、入金、餘額
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  company text not null,
  category text not null check (category in ('CFD考試', '期貨考試', '券商Live', '交易輔助程式')),
  type text not null check (type in ('考試費', '重置費', '訂閱費', '其他費用', 'Propfirm出金', '券商入金', '券商出金', '券商餘額')),
  usd numeric(14, 2) not null,
  account_size text,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists records_user_date on public.records (user_id, date);

-- ② AI 使用紀錄：用來限制每人每天的次數
create table if not exists public.ai_usage (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  files int not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_user_time on public.ai_usage (user_id, created_at);

-- ③ 權限：每個人只能讀寫自己的資料（Row Level Security）
alter table public.records enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists "own records select" on public.records;
drop policy if exists "own records insert" on public.records;
drop policy if exists "own records update" on public.records;
drop policy if exists "own records delete" on public.records;
create policy "own records select" on public.records for select to authenticated using (user_id = auth.uid());
create policy "own records insert" on public.records for insert to authenticated with check (user_id = auth.uid());
create policy "own records update" on public.records for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own records delete" on public.records for delete to authenticated using (user_id = auth.uid());

drop policy if exists "own usage select" on public.ai_usage;
drop policy if exists "own usage insert" on public.ai_usage;
create policy "own usage select" on public.ai_usage for select to authenticated using (user_id = auth.uid());
create policy "own usage insert" on public.ai_usage for insert to authenticated with check (user_id = auth.uid());

-- ④ 讓登入的使用者可以透過 API 存取這兩張表（RLS 仍然限制只能碰自己的資料）
grant select, insert, update, delete on public.records to authenticated;
grant select, insert on public.ai_usage to authenticated;
grant usage, select on sequence public.ai_usage_id_seq to authenticated;

-- ⑤ 客服／合作表單：任何人都能送出，只有站長能在 Supabase 後台看
create table if not exists public.contact_messages (
  id bigserial primary key,
  kind text not null check (kind in ('member', 'kol', 'trader', 'firm')),
  email text not null check (char_length(email) <= 200),
  body text not null check (char_length(body) <= 2000),
  user_id uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
drop policy if exists "anyone can send" on public.contact_messages;
create policy "anyone can send" on public.contact_messages for insert to anon, authenticated with check (true);
grant insert on public.contact_messages to anon, authenticated;
grant usage on sequence public.contact_messages_id_seq to anon, authenticated;

-- ⑥ 客服信：每個 Email／帳號同時只能有一封處理中，站長按信裡的連結結案
alter table public.contact_messages add column if not exists status text not null default 'open';
alter table public.contact_messages add column if not exists resolve_token uuid;
alter table public.contact_messages add column if not exists resolved_at timestamptz;
update public.contact_messages set status = 'resolved', resolved_at = now() where resolve_token is null and status = 'open';
alter table public.contact_messages drop constraint if exists contact_status_check;
alter table public.contact_messages add constraint contact_status_check check (status in ('open', 'resolved'));
create unique index if not exists one_open_ticket_per_email on public.contact_messages (lower(email)) where status = 'open';
create unique index if not exists one_open_ticket_per_user on public.contact_messages (user_id) where status = 'open' and user_id is not null;
create or replace function public.resolve_ticket(p_token uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.contact_messages set status = 'resolved', resolved_at = now() where resolve_token = p_token and status = 'open';
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.resolve_ticket(uuid) from public;
grant execute on function public.resolve_ticket(uuid) to anon, authenticated;

-- ⑦ 客服類型新增「回報網站錯誤」
alter table public.contact_messages drop constraint if exists contact_messages_kind_check;
alter table public.contact_messages add constraint contact_messages_kind_check check (kind in ('member', 'kol', 'trader', 'firm', 'bug'));

-- ⑧ 出金通知：站長認證過的出金（verified = true）才會公開顯示；由站長在 Table Editor 新增／認證
create table if not exists public.payout_feed (
  id bigint generated always as identity primary key,
  trader text not null check (char_length(trader) between 1 and 40),
  firm text not null check (char_length(firm) between 1 and 60),
  amount_usd numeric(12,2) not null check (amount_usd > 0),
  payout_date date not null default current_date,
  verified boolean not null default false,
  is_test boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.payout_feed enable row level security;
drop policy if exists "read verified payouts" on public.payout_feed;
create policy "read verified payouts" on public.payout_feed for select to anon, authenticated using (verified);
grant select on public.payout_feed to anon, authenticated;
-- 刪除測試資料：delete from public.payout_feed where is_test;

-- ⑨ 收件夾公告：網站更新（update）、活動抽獎（event），published = true 才公開
create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('update', 'event')),
  title text not null check (char_length(title) between 1 and 80),
  body text check (char_length(body) <= 500),
  link text,
  published boolean not null default false,
  is_test boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
create policy "read published announcements" on public.announcements for select to anon, authenticated using (published);
grant select on public.announcements to anon, authenticated;
