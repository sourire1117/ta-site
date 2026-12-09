"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

const clean = (s: string, max: number) => s.replace(/\r\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim().slice(0, max);

async function me() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

// 認證交易員發文：kind = intro（自我介紹，每人一篇）或 post（一般文章）
export async function savePost(input: { id?: number; kind: "intro" | "post"; title: string; body: string }) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const title = clean(input.title, 80), body = clean(input.body, 5000);
  if (title.length < 2) return { error: "標題至少 2 個字" };
  if (body.length < 10) return { error: "內文至少 10 個字" };
  if (input.id) {
    const { error } = await supabase.from("forum_posts").update({ title, body, updated_at: new Date().toISOString() }).eq("id", input.id).eq("user_id", user.id);
    if (error) return { error: "儲存失敗，請稍後再試" };
    revalidatePath("/traders");
    return { ok: true, id: input.id };
  }
  const { data: v } = await supabase.from("verified_traders").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!v) return { error: "只有通過 TA 出金認證的交易員可以發文" };
  const kind = input.kind === "intro" ? "intro" : "post";
  // 順便更新頭像（Google 大頭貼）
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  if (avatar && /^https:\/\//.test(avatar)) await supabase.from("verified_traders").update({ avatar_url: avatar.slice(0, 500) }).eq("user_id", user.id);
  if (!user.phone_confirmed_at) return { error: "發文前請先完成手機認證" };
  const { data, error } = await supabase.from("forum_posts").insert({ user_id: user.id, kind, title, body }).select("id").single();
  if (error) return { error: error.code === "23505" ? "你已經有一篇自我介紹了，可以到那篇文章修改" : error.message.includes("TA_WEEKLY_LIMIT") ? "一般文章每 7 天限發一篇，已發的文章可以隨時修改" : "發文失敗，請稍後再試" };
  revalidatePath("/traders");
  return { ok: true, id: data.id as number };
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
  if (!user.phone_confirmed_at) return { error: "留言前請先完成手機認證" };
  const { error } = await supabase.from("forum_comments").insert({ post_id: postId, user_id: user.id, author_name: author, body });
  if (error) return { error: error.message.includes("TA_ONE_COMMENT") ? "每篇文章只能留言一則，你可以修改原本的留言" : "留言失敗，請稍後再試" };
  revalidatePath(`/traders/post/${postId}`);
  return { ok: true };
}

export async function editComment(id: number, postId: number, text: string) {
  const { supabase, user } = await me();
  if (!user) return { error: "請先登入" };
  const body = clean(text, 1000);
  if (!body) return { error: "留言不能是空的" };
  const { error } = await supabase.from("forum_comments").update({ body }).eq("id", id).eq("user_id", user.id);
  if (error) return { error: "修改失敗" };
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
  const { error } = await supabase.from("forum_reports").insert({ ...row, reason: clean(reason, 300) || null });
  if (error && error.code !== "23505") return { error: "檢舉失敗，請稍後再試" };
  revalidatePath("/traders", "layout");
  return { ok: true };
}
