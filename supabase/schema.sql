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

-- ⑬ 交易員個人檔案：本人可改名字、聯絡方式、主要交易商品、考過／出金過的 PropFirm
alter table public.verified_traders add column if not exists markets text[] not null default '{}' check (cardinality(markets) <= 12);
alter table public.verified_traders add column if not exists firms text[] not null default '{}' check (cardinality(firms) <= 16);
grant update (display_name, contact, markets, firms, avatar_url) on public.verified_traders to authenticated;

-- ⑭ 取消手機認證：所有登入會員都可以留言（每篇文章每人一則仍有效）；認證交易員發文不需手機
drop policy if exists "members comment" on public.forum_comments;
create policy "members comment" on public.forum_comments for insert to authenticated with check (user_id = auth.uid() and hidden = false);
drop policy if exists "verified write posts" on public.forum_posts;
create policy "verified write posts" on public.forum_posts for insert to authenticated
  with check (user_id = auth.uid() and hidden = false and exists (select 1 from public.verified_traders v where v.user_id = auth.uid()));

-- ⑮ 防刷頻／防惡意攻擊（全部在資料庫擋，繞過網頁直接打 API 也沒用）
-- 停權名單：站長在 SQL Editor 新增，例如 insert into public.forum_bans (user_id, reason) select id, '洗版' from auth.users where email = '...';
create table if not exists public.forum_bans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now()
);
alter table public.forum_bans enable row level security; -- 沒有任何 policy：一般會員讀不到也改不了

create or replace function public.forum_comment_guard() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare is_author boolean; is_trader boolean;
begin
  if exists (select 1 from public.forum_bans b where b.user_id = new.user_id) then raise exception 'TA_BANNED'; end if;
  if (select created_at from auth.users where id = new.user_id) > now() - interval '10 minutes' then raise exception 'TA_TOO_NEW'; end if;
  is_author := exists (select 1 from public.forum_posts p where p.id = new.post_id and p.user_id = new.user_id);
  is_trader := exists (select 1 from public.verified_traders v where v.user_id = new.user_id);
  -- 每篇文章每人一則（作者回覆不限）
  if not is_author and exists (select 1 from public.forum_comments c where c.post_id = new.post_id and c.user_id = new.user_id) then raise exception 'TA_ONE_COMMENT'; end if;
  -- 速度限制：10 分鐘最多 3 則、24 小時最多 20 則
  if (select count(*) from public.forum_comments c where c.user_id = new.user_id and c.created_at > now() - interval '10 minutes') >= 3 then raise exception 'TA_RATE'; end if;
  if (select count(*) from public.forum_comments c where c.user_id = new.user_id and c.created_at > now() - interval '24 hours') >= 20 then raise exception 'TA_RATE_DAY'; end if;
  -- 一般會員不能貼連結、LINE／Telegram 等導流
  if not is_trader and new.body ~* '(https?://|www\.|\.com|\.net|t\.me|line\.me|wa\.me|lin\.ee|加賴|加line|加我line|telegram)' then raise exception 'TA_LINK'; end if;
  -- 同樣內容 24 小時內不能重複貼
  if exists (select 1 from public.forum_comments c where c.user_id = new.user_id and c.body = new.body and c.created_at > now() - interval '24 hours') then raise exception 'TA_DUP'; end if;
  -- 同一個字連打 10 次以上視為洗版
  if new.body ~ '(.)\1{9,}' then raise exception 'TA_JUNK'; end if;
  return new;
end $$;
drop trigger if exists forum_comment_once on public.forum_comments;
drop trigger if exists forum_comment_guard on public.forum_comments;
create trigger forum_comment_guard before insert on public.forum_comments for each row execute function public.forum_comment_guard();

-- 修改留言也要過濾連結與洗版
create or replace function public.forum_comment_edit_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.forum_bans b where b.user_id = new.user_id) then raise exception 'TA_BANNED'; end if;
  if not exists (select 1 from public.verified_traders v where v.user_id = new.user_id)
     and new.body ~* '(https?://|www\.|\.com|\.net|t\.me|line\.me|wa\.me|lin\.ee|加賴|加line|加我line|telegram)' then raise exception 'TA_LINK'; end if;
  if new.body ~ '(.)\1{9,}' then raise exception 'TA_JUNK'; end if;
  return new;
end $$;
drop trigger if exists forum_comment_edit_guard on public.forum_comments;
create trigger forum_comment_edit_guard before update of body on public.forum_comments for each row execute function public.forum_comment_edit_guard();

-- 檢舉：防止惡意亂檢舉（24 小時最多 10 次，帳號滿 1 天才能檢舉）
create or replace function public.forum_report_guard() returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  if exists (select 1 from public.forum_bans b where b.user_id = new.reporter) then raise exception 'TA_BANNED'; end if;
  if (select created_at from auth.users where id = new.reporter) > now() - interval '1 day' then raise exception 'TA_TOO_NEW_REPORT'; end if;
  if (select count(*) from public.forum_reports r where r.reporter = new.reporter and r.created_at > now() - interval '24 hours') >= 10 then raise exception 'TA_RATE'; end if;
  return new;
end $$;
drop trigger if exists forum_report_guard on public.forum_reports;
create trigger forum_report_guard before insert on public.forum_reports for each row execute function public.forum_report_guard();

-- ⑯ 改規則：一般文章＝「一筆 TA 認證出金可以發一篇」（文章綁定那筆出金），取代每 7 天一篇
alter table public.forum_posts add column if not exists payout_id bigint unique references public.payout_feed(id) on delete set null;
grant insert (payout_id) on public.forum_posts to authenticated;
create or replace function public.forum_post_weekly() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.forum_bans b where b.user_id = new.user_id) then raise exception 'TA_BANNED'; end if;
  if new.kind = 'post' and (new.payout_id is null or not exists (
       select 1 from public.payout_feed f where f.id = new.payout_id and f.user_id = new.user_id and f.verified)) then
    raise exception 'TA_NEED_PAYOUT';
  end if;
  if new.kind = 'intro' then new.payout_id := null; end if;
  return new;
end $$;

-- ⑰ 自訂頭像：Storage 公開 bucket「avatars」，每人只能寫自己的資料夾（<user_id>/...），2MB 內的圖片
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];
drop policy if exists "avatar upload own" on storage.objects;
create policy "avatar upload own" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar update own" on storage.objects;
create policy "avatar update own" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatar delete own" on storage.objects;
create policy "avatar delete own" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2026-12-10：交易員聯絡連結、論壇／回報附件（照片、1 分鐘內影片）
alter table public.verified_traders add column if not exists links jsonb not null default '{}'::jsonb check (pg_column_size(links) <= 2000);
grant update (links) on public.verified_traders to authenticated;
alter table public.forum_posts add column if not exists media jsonb not null default '[]'::jsonb check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 6);
grant insert (media), update (media) on public.forum_posts to authenticated;
alter table public.contact_messages add column if not exists attachments text[] not null default '{}' check (cardinality(attachments) <= 6);
grant insert (attachments) on public.contact_messages to anon, authenticated;
-- 論壇媒體：公開讀取，只能上傳到自己的資料夾；每檔最多 50MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800, array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do nothing;
-- 回報附件：不公開，只有站長在後台看得到
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reports', 'reports', false, 52428800, array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','application/pdf'])
on conflict (id) do nothing;
drop policy if exists "media upload own" on storage.objects;
create policy "media upload own" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "media delete own" on storage.objects;
create policy "media delete own" on storage.objects for delete to authenticated using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "reports upload own" on storage.objects;
create policy "reports upload own" on storage.objects for insert to authenticated with check (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2026-12-10：論壇文章摘要（介紹）＋按愛心
alter table public.forum_posts add column if not exists summary text check (char_length(summary) <= 160);
grant insert (summary), update (summary) on public.forum_posts to authenticated;
create table if not exists public.forum_likes (
  post_id bigint not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.forum_likes enable row level security;
create policy "read likes" on public.forum_likes for select to anon, authenticated using (true);
create policy "like own" on public.forum_likes for insert to authenticated with check (user_id = auth.uid());
create policy "unlike own" on public.forum_likes for delete to authenticated using (user_id = auth.uid());
grant select on public.forum_likes to anon, authenticated;
grant insert (post_id, user_id), delete on public.forum_likes to authenticated;

-- 2026-12-10：檢舉不再自動隱藏，站長收到信確認後再決定刪除或保留
drop trigger if exists forum_reports_hide on public.forum_reports;
alter table public.forum_reports add column if not exists token uuid;
alter table public.forum_reports add column if not exists status text not null default 'open' check (status in ('open','deleted','kept'));
grant insert (token) on public.forum_reports to authenticated;
create or replace function public.moderate_report(p_token uuid, p_action text) returns text
language plpgsql security definer set search_path = public as $$
declare r public.forum_reports;
begin
  select * into r from public.forum_reports where token = p_token;
  if r.id is null then return 'notfound'; end if;
  if r.status <> 'open' then return 'done:' || r.status; end if;
  if p_action = 'delete' then
    if r.post_id is not null then delete from public.forum_posts where id = r.post_id; end if;
    if r.comment_id is not null then delete from public.forum_comments where id = r.comment_id; end if;
    update public.forum_reports set status = 'deleted' where token = p_token or (post_id is not distinct from r.post_id and comment_id is not distinct from r.comment_id and status = 'open');
    return 'deleted';
  elsif p_action = 'keep' then
    update public.forum_reports set status = 'kept' where token = p_token;
    return 'kept';
  end if;
  return 'bad';
end $$;
revoke all on function public.moderate_report(uuid, text) from public;
grant execute on function public.moderate_report(uuid, text) to anon, authenticated;

-- 2026-12-10：站長後台（檢舉處理、禁言、刪除留言）
-- 管理員名單用 Google 登入的 Email 判斷（只有名單裡的信箱能進管理員分頁）
create table if not exists public.site_admins (email text primary key check (email = lower(email)));
alter table public.site_admins enable row level security; -- 沒有任何 policy：一般會員讀不到也改不了
insert into public.site_admins (email) values ('taansupport@gmail.com') on conflict do nothing;
create or replace function public.is_site_admin() returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.site_admins where email = lower(coalesce(auth.jwt() ->> 'email', ''))) $$;
grant execute on function public.is_site_admin() to authenticated;

create or replace function public.admin_reports() returns table (id bigint, created_at timestamptz, reason text, status text, post_id bigint, comment_id bigint, title text, body text, author_id uuid, author_name text, reporter_email text, banned boolean)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select r.id, r.created_at, r.reason, coalesce(r.status, 'open'), r.post_id, r.comment_id,
    coalesce(p.title, (select p2.title from public.forum_posts p2 where p2.id = c.post_id)),
    coalesce(p.body, c.body), coalesce(p.user_id, c.user_id),
    coalesce(c.author_name, (select v.display_name from public.verified_traders v where v.user_id = p.user_id)),
    (select u.email from auth.users u where u.id = r.reporter)::text,
    exists (select 1 from public.forum_bans b where b.user_id = coalesce(p.user_id, c.user_id))
  from public.forum_reports r
  left join public.forum_posts p on p.id = r.post_id
  left join public.forum_comments c on c.id = r.comment_id
  order by (coalesce(r.status, 'open') = 'open') desc, r.created_at desc
  limit 200;
end $$;

create or replace function public.admin_bans() returns table (user_id uuid, name text, email text, reason text, created_at timestamptz)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select b.user_id, coalesce(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1))::text, u.email::text, b.reason, b.created_at
  from public.forum_bans b join auth.users u on u.id = b.user_id order by b.created_at desc;
end $$;

-- 動作：delete 刪除內容、keep 保留並結案、ban 禁言作者、unban 解除禁言
create or replace function public.admin_act(p_report bigint, p_action text, p_reason text default null, p_user uuid default null) returns text
language plpgsql security definer set search_path = public as $$
declare r public.forum_reports; uid uuid;
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  if p_action = 'unban' and p_user is not null then delete from public.forum_bans where user_id = p_user; return 'unbanned'; end if;
  select * into r from public.forum_reports where id = p_report;
  if r.id is null then return 'notfound'; end if;
  uid := coalesce((select user_id from public.forum_posts where id = r.post_id), (select user_id from public.forum_comments where id = r.comment_id));
  if p_action = 'delete' then
    update public.forum_reports set status = 'deleted' where id = p_report;
    if r.comment_id is not null then delete from public.forum_comments where id = r.comment_id; end if;
    if r.post_id is not null then delete from public.forum_posts where id = r.post_id; end if;
    return 'deleted';
  elsif p_action = 'keep' then
    update public.forum_reports set status = 'kept' where id = p_report;
    update public.forum_posts set hidden = false where id = r.post_id;
    update public.forum_comments set hidden = false where id = r.comment_id;
    return 'kept';
  elsif p_action = 'ban' then
    if uid is null then return 'nouser'; end if;
    insert into public.forum_bans (user_id, reason) values (uid, coalesce(p_reason, '檢舉後禁言')) on conflict (user_id) do update set reason = excluded.reason;
    return 'banned';
  elsif p_action = 'unban' then
    delete from public.forum_bans where user_id = uid;
    return 'unbanned';
  end if;
  return 'bad';
end $$;
revoke all on function public.admin_reports() from public;
revoke all on function public.admin_bans() from public;
revoke all on function public.admin_act(bigint, text, text, uuid) from public;
grant execute on function public.admin_reports() to authenticated;
grant execute on function public.admin_bans() to authenticated;
grant execute on function public.admin_act(bigint, text, text, uuid) to authenticated;

-- 2026-12-10：回報附件可以由本人讀取（伺服器用本人的登入狀態把附件夾進客服信）
drop policy if exists "reports read own" on storage.objects;
create policy "reports read own" on storage.objects for select to authenticated using (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2026-12-10：管理員分頁（客服收件匣、論壇文章／留言／交易員資料管理）
-- 管理員改別人的留言時，不受禁言與連結過濾限制
create or replace function public.forum_comment_edit_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_site_admin() then return new; end if;
  if exists (select 1 from public.forum_bans b where b.user_id = new.user_id) then raise exception 'TA_BANNED'; end if;
  if not exists (select 1 from public.verified_traders v where v.user_id = new.user_id)
     and new.body ~* '(https?://|www\.|\.com|\.net|t\.me|line\.me|wa\.me|lin\.ee|加賴|加line|加我line|telegram)' then raise exception 'TA_LINK'; end if;
  if new.body ~ '(.)\1{9,}' then raise exception 'TA_JUNK'; end if;
  return new;
end $$;

-- 客服回覆紀錄
create table if not exists public.ticket_replies (
  id bigint generated always as identity primary key,
  ticket_id bigint not null references public.contact_messages(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
alter table public.ticket_replies enable row level security; -- 只有管理員函式能讀寫

-- 管理員可以讀所有回報附件（產生下載連結用）
drop policy if exists "reports admin read" on storage.objects;
create policy "reports admin read" on storage.objects for select to authenticated using (bucket_id = 'reports' and public.is_site_admin());

create or replace function public.admin_tickets(p_status text default 'open') returns table (id bigint, created_at timestamptz, kind text, email text, body text, status text, attachments text[], user_name text, replies jsonb)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select m.id, m.created_at, m.kind, m.email, m.body, m.status, m.attachments,
    coalesce(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', split_part(m.email, '@', 1))::text,
    coalesce((select jsonb_agg(jsonb_build_object('body', r.body, 'at', r.created_at) order by r.created_at) from public.ticket_replies r where r.ticket_id = m.id), '[]'::jsonb)
  from public.contact_messages m left join auth.users u on u.id = m.user_id
  where p_status = 'all' or m.status = p_status
  order by m.created_at desc limit 200;
end $$;

-- 回覆（可順便結案）：回傳收件人資料，由網站寄信
create or replace function public.admin_ticket_reply(p_id bigint, p_body text, p_resolve boolean) returns table (email text, kind text, body text)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  insert into public.ticket_replies (ticket_id, body) values (p_id, p_body);
  if p_resolve then update public.contact_messages m set status = 'resolved', resolved_at = now() where m.id = p_id and m.status = 'open'; end if;
  return query select m.email, m.kind, m.body from public.contact_messages m where m.id = p_id;
end $$;

-- 直接結案／重新打開
create or replace function public.admin_ticket_status(p_id bigint, p_status text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  if p_status = 'resolved' then update public.contact_messages set status = 'resolved', resolved_at = now() where id = p_id;
  elsif p_status = 'open' then
    begin update public.contact_messages set status = 'open', resolved_at = null where id = p_id;
    exception when unique_violation then return 'busy'; end;
  else return 'bad'; end if;
  return 'ok';
end $$;

create or replace function public.admin_posts() returns table (id bigint, created_at timestamptz, updated_at timestamptz, kind text, title text, summary text, body text, hidden boolean, user_id uuid, author text, media jsonb, likes bigint, comments bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select p.id, p.created_at, p.updated_at, p.kind, p.title, p.summary, p.body, p.hidden, p.user_id, v.display_name, p.media,
    (select count(*) from public.forum_likes l where l.post_id = p.id), (select count(*) from public.forum_comments c where c.post_id = p.id)
  from public.forum_posts p left join public.verified_traders v on v.user_id = p.user_id
  order by p.created_at desc limit 500;
end $$;

create or replace function public.admin_post_update(p_id bigint, p_title text, p_summary text, p_body text, p_hidden boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  update public.forum_posts set title = p_title, summary = nullif(p_summary, ''), body = p_body, hidden = p_hidden, updated_at = now() where id = p_id;
  return 'ok';
end $$;

create or replace function public.admin_post_delete(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  delete from public.forum_posts where id = p_id;
  return 'ok';
end $$;

create or replace function public.admin_comments() returns table (id bigint, created_at timestamptz, post_id bigint, post_title text, user_id uuid, author_name text, email text, body text, hidden boolean, banned boolean)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select c.id, c.created_at, c.post_id, p.title, c.user_id, c.author_name, u.email::text, c.body, c.hidden,
    exists (select 1 from public.forum_bans b where b.user_id = c.user_id)
  from public.forum_comments c left join public.forum_posts p on p.id = c.post_id left join auth.users u on u.id = c.user_id
  order by c.created_at desc limit 500;
end $$;

create or replace function public.admin_comment_update(p_id bigint, p_author text, p_body text, p_hidden boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  update public.forum_comments set author_name = p_author, body = p_body, hidden = p_hidden where id = p_id;
  return 'ok';
end $$;

create or replace function public.admin_comment_delete(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  delete from public.forum_comments where id = p_id;
  return 'ok';
end $$;

create or replace function public.admin_traders() returns table (user_id uuid, display_name text, contact text, avatar_url text, markets text[], firms text[], is_test boolean, verified_at timestamptz, email text, banned boolean, posts bigint)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select v.user_id, v.display_name, v.contact, v.avatar_url, v.markets, v.firms, v.is_test, v.verified_at, u.email::text,
    exists (select 1 from public.forum_bans b where b.user_id = v.user_id), (select count(*) from public.forum_posts p where p.user_id = v.user_id)
  from public.verified_traders v left join auth.users u on u.id = v.user_id
  order by v.verified_at desc;
end $$;

create or replace function public.admin_trader_update(p_user uuid, p_name text, p_contact text, p_clear_avatar boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  update public.verified_traders set display_name = p_name, contact = nullif(p_contact, ''),
    avatar_url = case when p_clear_avatar then null else avatar_url end where user_id = p_user;
  return 'ok';
end $$;

-- 禁言／解除禁言（不經過檢舉也能直接用）
create or replace function public.admin_ban(p_user uuid, p_on boolean, p_reason text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  if p_on then insert into public.forum_bans (user_id, reason) values (p_user, coalesce(p_reason, '管理員禁言')) on conflict (user_id) do update set reason = excluded.reason;
  else delete from public.forum_bans where user_id = p_user; end if;
  return 'ok';
end $$;

do $$ declare f text; begin
  foreach f in array array['admin_tickets(text)','admin_ticket_reply(bigint,text,boolean)','admin_ticket_status(bigint,text)','admin_posts()','admin_post_update(bigint,text,text,text,boolean)','admin_post_delete(bigint)','admin_comments()','admin_comment_update(bigint,text,text,boolean)','admin_comment_delete(bigint)','admin_traders()','admin_trader_update(uuid,text,text,boolean)','admin_ban(uuid,boolean,text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
-- 2026-12-10：管理員留言列表多回傳文章種類與文章作者（顯示留言在哪一篇）
drop function if exists public.admin_comments();
create function public.admin_comments() returns table (id bigint, created_at timestamptz, post_id bigint, post_title text, post_kind text, post_author text, user_id uuid, author_name text, email text, body text, hidden boolean, banned boolean)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_site_admin() then raise exception 'TA_NOT_ADMIN'; end if;
  return query
  select c.id, c.created_at, c.post_id, p.title, p.kind, v.display_name, c.user_id, c.author_name, u.email::text, c.body, c.hidden,
    exists (select 1 from public.forum_bans b where b.user_id = c.user_id)
  from public.forum_comments c
  left join public.forum_posts p on p.id = c.post_id
  left join public.verified_traders v on v.user_id = p.user_id
  left join auth.users u on u.id = c.user_id
  order by c.created_at desc limit 500;
end $$;
revoke all on function public.admin_comments() from public;
grant execute on function public.admin_comments() to authenticated;
-- 2026-12-10：官方回覆後 48 小時沒收到會員回信，自動視為已解決（會員就能再寄新的問題）
create or replace function public.close_stale_tickets() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.contact_messages m set status = 'resolved', resolved_at = now()
  where m.status = 'open'
    and exists (select 1 from public.ticket_replies r where r.ticket_id = m.id)
    and (select max(r.created_at) from public.ticket_replies r where r.ticket_id = m.id) < now() - interval '48 hours';
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.close_stale_tickets() from public;
grant execute on function public.close_stale_tickets() to anon, authenticated;
-- 2026-12-11：上傳檔案的大小與類型在伺服器端也限制（不只靠網頁檢查），擋掉惡意檔案
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
  where id = 'media';
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','application/pdf','video/mp4','video/webm','video/quicktime']
  where id = 'reports';
