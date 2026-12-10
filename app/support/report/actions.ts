"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

// 站長在信裡點「確認刪除」或「保留」，進到這頁再按一次按鈕才會執行（避免信箱自動掃描連結就誤刪）
export async function moderate(form: FormData) {
  const t = String(form.get("t") || ""), a = String(form.get("a") || "");
  if (!/^[0-9a-f-]{36}$/i.test(t) || !["delete", "keep"].includes(a)) redirect("/support/report?done=bad");
  const { data, error } = await (await supabaseServer()).rpc("moderate_report", { p_token: t, p_action: a });
  if (error) redirect("/support/report?done=bad");
  revalidatePath("/traders", "layout");
  redirect(`/support/report?done=${encodeURIComponent(String(data))}`);
}
