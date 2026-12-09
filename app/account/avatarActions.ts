"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

// 設定或清除自訂頭像；只接受自己 avatars 資料夾裡的圖片網址
export async function setAvatar(url: string | null) {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { error: "請先登入" };
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${user.id}/`;
  if (url !== null && !(url.startsWith(base) && url.length < 400 && !url.includes(".."))) return { error: "圖片網址不正確" };
  const { error } = await supabase.auth.updateUser({ data: { custom_avatar: url } });
  if (error) return { error: "儲存失敗，請稍後再試" };
  const shown = url ?? ((user.user_metadata?.avatar_url as string) || null);
  await supabase.from("verified_traders").update({ avatar_url: shown }).eq("user_id", user.id);
  revalidatePath("/", "layout");
  return { ok: true, url: shown };
}
