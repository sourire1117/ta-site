"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { mailReply } from "@/lib/tickets";

// 管理員分頁的動作都交給資料庫函式處理，函式裡會再檢查是不是管理員
type R = { ok?: boolean; error?: string; result?: string };
const fail = (m: string): R => ({ error: m.includes("TA_NOT_ADMIN") ? "只有管理員可以操作" : m.includes("check") ? "內容長度不符合規定" : "操作失敗，請稍後再試" });
const done = (paths: string[] = []): R => {
  revalidatePath("/admin");
  for (const p of paths) revalidatePath(p, "layout");
  return { ok: true };
};

export async function adminAct(reportId: number, action: "delete" | "keep" | "ban" | "unban", reason?: string, userId?: string) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("admin_act", { p_report: reportId || 0, p_action: action, p_reason: reason ?? null, p_user: userId ?? null });
  if (error) return fail(error.message);
  return { ...done(["/traders"]), result: String(data) };
}

export async function replyTicket(id: number, body: string, resolve: boolean): Promise<R> {
  const text = body.trim();
  if (!text) return { error: "回覆內容不能空白" };
  if (text.length > 5000) return { error: "回覆太長（最多 5000 字）" };
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("admin_ticket_reply", { p_id: id, p_body: text, p_resolve: resolve });
  if (error) return fail(error.message);
  const t = (data as { email: string; kind: string; body: string }[] | null)?.[0];
  if (!t) return { error: "找不到這封信" };
  const sent = await mailReply(t.email, t.kind, t.body, text, resolve);
  done();
  return sent ? { ok: true } : { error: "回覆已存檔，但寄信失敗，請改用 Gmail 回覆" };
}

export async function setTicketStatus(id: number, status: "open" | "resolved"): Promise<R> {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("admin_ticket_status", { p_id: id, p_status: status });
  if (error) return fail(error.message);
  if (data === "busy") return { error: "這位會員已經有另一封處理中的信，不能重新打開" };
  return done();
}

export async function updatePost(id: number, f: { title: string; summary: string; body: string; hidden: boolean }): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_post_update", { p_id: id, p_title: f.title.trim(), p_summary: f.summary.trim(), p_body: f.body.trim(), p_hidden: f.hidden });
  return error ? fail(error.message) : done(["/traders"]);
}

export async function deletePost(id: number): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_post_delete", { p_id: id });
  return error ? fail(error.message) : done(["/traders"]);
}

export async function updateComment(id: number, f: { author: string; body: string; hidden: boolean }): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_comment_update", { p_id: id, p_author: f.author.trim(), p_body: f.body.trim(), p_hidden: f.hidden });
  return error ? fail(error.message) : done(["/traders"]);
}

export async function deleteComment(id: number): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_comment_delete", { p_id: id });
  return error ? fail(error.message) : done(["/traders"]);
}

export async function updateTrader(userId: string, f: { name: string; contact: string; clearAvatar: boolean }): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_trader_update", { p_user: userId, p_name: f.name.trim(), p_contact: f.contact.trim(), p_clear_avatar: f.clearAvatar });
  return error ? fail(error.message) : done(["/traders"]);
}

export async function setBan(userId: string, on: boolean, reason?: string): Promise<R> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("admin_ban", { p_user: userId, p_on: on, p_reason: reason ?? null });
  return error ? fail(error.message) : done(["/traders"]);
}
