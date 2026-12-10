"use server";
import { revalidatePath } from "next/cache";
import { mailReport } from "@/lib/tickets";
import { supabaseServer } from "@/lib/supabase/server";

// 資料庫防刷頻擋下來時的說明
const GUARD: [string, string][] = [
  ["TA_BANNED", "你的帳號已被停權，如有疑問請到 Support & FAQ 聯絡我們"],
  ["TA_TOO_NEW_REPORT", "新帳號註冊滿 1 天後才能檢舉"],
  ["TA_TOO_NEW", "新帳號註冊 10 分鐘後才能留言"],
  ["TA_ONE_COMMENT", "每篇文章每人限留言一則，你可以修改原本的留言"],
  ["TA_RATE_DAY", "今天留言次數已達上限，明天再來吧"],
  ["TA_RATE", "動作太快了，請休息幾分鐘再試"],
  ["TA_LINK", "為了防止詐騙與導流，留言不能貼連結或 LINE／Telegram 帳號"],
  ["TA_DUP", "24 小時內不能重複貼一樣的內容"],
  ["TA_JUNK", "內容看起來像洗版，請修改後再送出"],
  ["TA_NEED_PAYOUT", "每一筆 TA 認證出金可以發一篇文章，請選一筆還沒寫過的出金"],
  ["payout_id", "這筆出金已經寫過文章了，可以去那篇修改"],
];
const guardMsg = (m: string | undefined) => GUARD.find(([k]) => m?.includes(k))?.[1];

const INTRO_EMPTY = "（這位交易員還沒有寫介紹內文）";
const clean = (s: string, max: number) => s.replace(/\r\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, max);

async function me() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

// 認證交易員發文：kind = intro（自我介紹，每人一篇）或 post（一般文章）
export async function savePost(input: { id?: number; kind: "intro" | "post"; title: string; summary?: string; body: string; payoutId?: number; media?: { url: string; type: string; path: string }[] }) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const title = clean(input.title, 80);
  // 自我介紹的內文可以不填（資料庫要求至少 10 個字，所以存一段固定文字，畫面上不顯示）
  const body = input.kind === "intro" && clean(input.body, 5000).length < 10 ? (clean(input.body, 5000) ? clean(input.body, 5000) + "　".repeat(10) : INTRO_EMPTY) : clean(input.body, 5000);
  if (title.length < 2) return { error: "標題至少 2 個字" };
  const summary = clean((input.summary ?? "").replace(/\n/g, " "), 160) || null;
  // 照片影片只接受自己上傳到 media 空間的檔案
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${user.id}/`;
  const media = (input.media ?? []).filter((m) => typeof m?.url === "string" && m.url.startsWith(base) && !/[\s"'<>]/.test(m.url)).slice(0, 6).map((m) => ({ url: m.url, type: m.type === "video" ? "video" : "image" }));
  if (body.length < 10) return { error: "內文至少 10 個字" };
  if (input.id) {
    const { error } = await supabase.from("forum_posts").update({ title, summary, body, media, updated_at: new Date().toISOString() }).eq("id", input.id).eq("user_id", user.id);
    if (error) return { error: "儲存失敗，請稍後再試" };
    revalidatePath("/traders");
    return { ok: true, id: input.id };
  }
  const { data: v } = await supabase.from("verified_traders").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!v) return { error: "只有通過 TA 出金認證的交易員可以發文" };
  const kind = input.kind === "intro" ? "intro" : "post";
  // 順便更新頭像（Google 大頭貼）
  const avatar = ((user.user_metadata?.custom_avatar as string) || (user.user_metadata?.avatar_url as string)) as string | undefined;
  if (avatar && /^https:\/\//.test(avatar)) await supabase.from("verified_traders").update({ avatar_url: avatar.slice(0, 500) }).eq("user_id", user.id);
  const { data, error } = await supabase.from("forum_posts").insert({ user_id: user.id, kind, title, summary, body, media, ...(kind === "post" ? { payout_id: input.payoutId ?? null } : {}) }).select("id").single();
  if (error) return { error: error.code === "23505" ? (error.message.includes("payout") ? "這筆出金已經寫過文章了，可以去那篇修改" : "你已經有一篇自我介紹了，可以到那篇文章修改") : guardMsg(error.message) ?? "發文失敗，請稍後再試" };
  revalidatePath("/traders");
  return { ok: true, id: data.id as number };
}

// 自我介紹：個人檔案（名字、聯絡方式、主要交易、考試資助）＋自我介紹文章，一起儲存
export async function saveIntro(input: { id?: number; name: string; contact: string; markets: string[]; firms: string[]; title: string; body: string }) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const name = clean(input.name.replace(/[<>]/g, ""), 40);
  if (!name) return { error: "請填名字" };
  const tags = (a: string[], n: number) => [...new Set(a.map((x) => clean(x.replace(/[<>,]/g, ""), 24)).filter(Boolean))].slice(0, n);
  const { error } = await supabase.from("verified_traders").update({ display_name: name, contact: input.contact.replace(/[<>]/g, "").trim().slice(0, 120) || null, markets: tags(input.markets, 12), firms: tags(input.firms, 16) }).eq("user_id", user.id);
  if (error) return { error: "個人檔案儲存失敗，請稍後再試" };
  return savePost({ id: input.id, kind: "intro", title: input.title, body: input.body });
}

export async function deletePost(id: number) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const { error } = await supabase.from("forum_posts").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: "刪除失敗" };
  revalidatePath("/traders");
  return { ok: true };
}

// 所有登入會員都可以留言
export async function addComment(postId: number, text: string) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入再留言" };
  const body = clean(text, 1000);
  if (!body) return { error: "留言不能是空的" };
  const author = ((user.user_metadata?.display_name as string) || (user.user_metadata?.full_name as string) || "會員").replace(/[<>]/g, "").slice(0, 40);
  const { error } = await supabase.from("forum_comments").insert({ post_id: postId, user_id: user.id, author_name: author, body });
  if (error) return { error: guardMsg(error.message) ?? "留言失敗，請稍後再試" };
  revalidatePath(`/traders/post/${postId}`);
  return { ok: true };
}

export async function editComment(id: number, postId: number, text: string) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const body = clean(text, 1000);
  if (!body) return { error: "留言不能是空的" };
  const { error } = await supabase.from("forum_comments").update({ body }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: guardMsg(error.message) ?? "修改失敗" };
  revalidatePath(`/traders/post/${postId}`);
  return { ok: true };
}

export async function deleteComment(id: number, postId: number) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const { error } = await supabase.from("forum_comments").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: "刪除失敗" };
  revalidatePath(`/traders/post/${postId}`);
  return { ok: true };
}

// 檢舉：內容會先自動隱藏，等站長看過
export async function report(target: { postId?: number; commentId?: number }, reason: string) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入再檢舉" };
  const row = target.postId ? { post_id: target.postId } : { comment_id: target.commentId };
  const why = clean(reason, 300) || null;
  // token：信裡的「刪除／保留」按鈕用（資料庫還沒加欄位時改用舊方式）
  const token = crypto.randomUUID();
  let { error } = await supabase.from("forum_reports").insert({ ...row, reason: why, token });
  let tok: string | null = token;
  if (error && /token/.test(error.message)) { tok = null; ({ error } = await supabase.from("forum_reports").insert({ ...row, reason: why })); }
  if (error?.code === "23505") return { error: "你已經檢舉過了，每個帳號對同一篇只能檢舉一次" };
  if (error) return { error: guardMsg(error.message) ?? "檢舉失敗，請稍後再試" };
  // 寄信通知站長
  await mailReport({ postId: target.postId, commentId: target.commentId, reason: why ?? "（未填）", reporter: user.email ?? user.id, token: tok }).catch(() => {});
  revalidatePath("/traders", "layout");
  return { ok: true };
}

// 按愛心／取消愛心
export async function toggleLike(postId: number) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const id = Number(postId);
  if (!Number.isInteger(id) || id <= 0) return { error: "找不到文章" };
  const { data } = await supabase.from("forum_likes").select("post_id").eq("post_id", id).eq("user_id", user.id).maybeSingle();
  const { error } = data
    ? await supabase.from("forum_likes").delete().eq("post_id", id).eq("user_id", user.id)
    : await supabase.from("forum_likes").insert({ post_id: id, user_id: user.id });
  if (error) return { error: "操作失敗，請稍後再試" };
  const { count } = await supabase.from("forum_likes").select("post_id", { count: "exact", head: true }).eq("post_id", id);
  revalidatePath("/traders");
  return { ok: true, liked: !data, count: count ?? 0 };
}
