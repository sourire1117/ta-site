import type { User } from "@supabase/supabase-js";
// 頭像：自訂頭像（custom_avatar）優先，沒有就用 Google 大頭貼
export const avatarOf = (u: User | null | undefined) =>
  ((u?.user_metadata?.custom_avatar as string) || (u?.user_metadata?.avatar_url as string) || null);
