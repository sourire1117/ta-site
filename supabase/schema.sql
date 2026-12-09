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

-- ⑩ 出金論壇：認證交易員、文章（自我介紹每人一篇＋一般文章）、留言、檢舉
-- 認證交易員：由站長在 SQL Editor 新增，例如：
--   insert into public.verified_traders (user_id, display_name, contact)
--   select id, '交易員名字', 'Discord: xxx' from auth.users where email = '對方的 Gmail';
create table if not exists public.verified_traders (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  contact text check (char_length(contact) <= 120),
  is_test boolean not null default false,
  verified_at timestamptz not null default now()
);
alter table public.verified_traders enable row level security;
drop policy if exists "read verified traders" on public.verified_traders;
create policy "read verified traders" on public.verified_traders for select to anon, authenticated using (true);
grant select on public.verified_traders to anon, authenticated;

-- 出金紀錄可以連到交易員本人（選填）
alter table public.payout_feed add column if not exists user_id uuid references public.verified_traders(user_id) on delete set null;

create table if not exists public.forum_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.verified_traders(user_id) on delete cascade,
  kind text not null check (kind in ('intro', 'post')),
  title text not null check (char_length(title) between 2 and 80),
  body text not null check (char_length(body) between 10 and 5000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists forum_one_intro on public.forum_posts (user_id) where kind = 'intro';
alter table public.forum_posts enable row level security;
drop policy if exists "read posts" on public.forum_posts;
create policy "read posts" on public.forum_posts for select to anon, authenticated using (not hidden or user_id = auth.uid());
drop policy if exists "verified write posts" on public.forum_posts;
create policy "verified write posts" on public.forum_posts for insert to authenticated
  with check (user_id = auth.uid() and hidden = false and exists (select 1 from public.verified_traders v where v.user_id = auth.uid()));
drop policy if exists "edit own posts" on public.forum_posts;
create policy "edit own posts" on public.forum_posts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and hidden = false);
drop policy if exists "delete own posts" on public.forum_posts;
create policy "delete own posts" on public.forum_posts for delete to authenticated using (user_id = auth.uid());
grant select on public.forum_posts to anon, authenticated;
grant insert (user_id, kind, title, body), update (title, body, updated_at), delete on public.forum_posts to authenticated;

create table if not exists public.forum_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists forum_comments_post on public.forum_comments (post_id, created_at);
alter table public.forum_comments enable row level security;
drop policy if exists "read comments" on public.forum_comments;
create policy "read comments" on public.forum_comments for select to anon, authenticated using (not hidden or user_id = auth.uid());
drop policy if exists "members comment" on public.forum_comments;
create policy "members comment" on public.forum_comments for insert to authenticated with check (user_id = auth.uid() and hidden = false);
drop policy if exists "delete own comments" on public.forum_comments;
create policy "delete own comments" on public.forum_comments for delete to authenticated using (user_id = auth.uid());
grant select on public.forum_comments to anon, authenticated;
grant insert (post_id, user_id, author_name, body), delete on public.forum_comments to authenticated;

-- 檢舉：送出後內容先自動隱藏，站長看過再決定（Table Editor 把 hidden 改回 false 即恢復）
create table if not exists public.forum_reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  post_id bigint references public.forum_posts(id) on delete cascade,
  comment_id bigint references public.forum_comments(id) on delete cascade,
  reason text check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  check ((post_id is null) <> (comment_id is null))
);
create unique index if not exists forum_reports_once on public.forum_reports (reporter, coalesce(post_id, 0), coalesce(comment_id, 0));
alter table public.forum_reports enable row level security;
drop policy if exists "members report" on public.forum_reports;
create policy "members report" on public.forum_reports for insert to authenticated with check (reporter = auth.uid());
grant insert (post_id, comment_id, reason) on public.forum_reports to authenticated;

create or replace function public.forum_hide_reported() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.post_id is not null then update public.forum_posts set hidden = true where id = new.post_id; end if;
  if new.comment_id is not null then update public.forum_comments set hidden = true where id = new.comment_id; end if;
  return new;
end $$;
drop trigger if exists forum_reports_hide on public.forum_reports;
create trigger forum_reports_hide after insert on public.forum_reports for each row execute function public.forum_hide_reported();

-- ⑪ 認證交易員頭像（Google 大頭貼），本人發文時自動更新
alter table public.verified_traders add column if not exists avatar_url text check (char_length(avatar_url) <= 500);
drop policy if exists "update own avatar" on public.verified_traders;
create policy "update own avatar" on public.verified_traders for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant update (avatar_url) on public.verified_traders to authenticated;
update public.verified_traders v set avatar_url = u.raw_user_meta_data->>'avatar_url' from auth.users u where u.id = v.user_id and v.avatar_url is null;

-- ⑫ 防刷頻：手機認證才能留言／發文；每篇文章每人只能留言一則（作者回覆不限）；一般文章每 7 天限發一篇（可編輯）
create or replace function public.phone_verified() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select coalesce((select phone_confirmed_at is not null from auth.users where id = auth.uid()), false);
$$;
grant execute on function public.phone_verified() to authenticated;

drop policy if exists "members comment" on public.forum_comments;
create policy "members comment" on public.forum_comments for insert to authenticated
  with check (user_id = auth.uid() and hidden = false and public.phone_verified());
drop policy if exists "edit own comments" on public.forum_comments;
create policy "edit own comments" on public.forum_comments for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and hidden = false);
grant update (body) on public.forum_comments to authenticated;

drop policy if exists "verified write posts" on public.forum_posts;
create policy "verified write posts" on public.forum_posts for insert to authenticated
  with check (user_id = auth.uid() and hidden = false and public.phone_verified()
    and exists (select 1 from public.verified_traders v where v.user_id = auth.uid()));

create or replace function public.forum_comment_once() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.forum_posts p where p.id = new.post_id and p.user_id = new.user_id) then return new; end if;
  if exists (select 1 from public.forum_comments c where c.post_id = new.post_id and c.user_id = new.user_id) then
    raise exception 'TA_ONE_COMMENT' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists forum_comment_once on public.forum_comments;
create trigger forum_comment_once before insert on public.forum_comments for each row execute function public.forum_comment_once();

create or replace function public.forum_post_weekly() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'post' and exists (select 1 from public.forum_posts p where p.user_id = new.user_id and p.kind = 'post' and p.created_at > now() - interval '7 days') then
    raise exception 'TA_WEEKLY_LIMIT' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists forum_post_weekly on public.forum_posts;
create trigger forum_post_weekly before insert on public.forum_posts for each row execute function public.forum_post_weekly();
