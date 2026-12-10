"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

// 站長後台的動作都交給資料庫函式處理，函式裡會再檢查是不是站長
export async function adminAct(reportId: number, action: "delete" | "keep" | "ban" | "unban", reason?: string, userId?: string) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("admin_act", { p_report: reportId || 0, p_action: action, p_reason: reason ?? null, p_user: userId ?? null });
  if (error) return { error: error.message.includes("TA_NOT_ADMIN") ? "只有站長可以操作" : "操作失敗，請稍後再試" };
  revalidatePath("/admin");
  revalidatePath("/traders", "layout");
  return { ok: true, result: String(data) };
}
