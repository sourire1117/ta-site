"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { createTicket } from "@/lib/tickets";

// 刪除自己全部的帳本紀錄（RLS 保證只刪得到自己的）
export async function deleteAllRecords(confirmText: string) {
  if (confirmText.trim() !== "刪除") return { error: "請輸入「刪除」兩個字確認" };
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "請先登入" };
  const { error } = await supabase.from("records").delete().eq("user_id", data.user.id);
  if (error) return { error: "刪除失敗，請稍後再試" };
  revalidatePath("/ledger");
  return { ok: true };
}

// 申請刪除整個帳戶：送到站長的聯絡信箱，由站長在後台刪除（帳本會跟著一起刪除）
export async function requestAccountDeletion() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { error: "請先登入" };
  return createTicket({ kind: "member", email: data.user.email.toLowerCase(), body: `【申請刪除帳戶】使用者 ${data.user.id} 申請刪除帳戶與全部資料。` });
}

// 自訂顯示名稱（帳本標題、頁首用）；留空就用 Google 名字
export async function updateDisplayName(name: string) {
  const clean = name.replace(/[<>]/g, "").trim().slice(0, 30);
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "請先登入" };
  // 名字每週只能改一次（第一次改不限制）
  const last = data.user.user_metadata?.name_changed_at as string | undefined;
  if ((data.user.user_metadata?.display_name ?? "") === clean) return { ok: true };
  if (last) {
    const next = new Date(new Date(last).getTime() + 7 * 24 * 3600 * 1000);
    if (next.getTime() > Date.now()) return { error: `名字每週只能改一次，${next.toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" })} 之後才能再改` };
  }
  const { error } = await supabase.auth.updateUser({ data: { display_name: clean || null, name_changed_at: new Date().toISOString() } });
  if (error) return { error: "儲存失敗，請稍後再試" };
  revalidatePath("/", "layout");
  return { ok: true };
}
