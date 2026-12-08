"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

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
  const { error } = await supabase.from("contact_messages").insert({
    kind: "member", email: data.user.email, body: `【申請刪除帳戶】使用者 ${data.user.id} 申請刪除帳戶與全部資料。`,
  });
  return error ? { error: "送出失敗，請稍後再試" } : { ok: true };
}
