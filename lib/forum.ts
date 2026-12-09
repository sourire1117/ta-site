import { supabaseServer } from "@/lib/supabase/server";

// 出金論壇：只有 TA 認證過的交易員能發文（RLS 也擋），所有登入會員都能留言
export type Trader = { user_id: string; display_name: string; contact: string | null; verified_at: string };
export type Post = {
  id: number; user_id: string; kind: "intro" | "post"; title: string; body: string; hidden: boolean;
  created_at: string; updated_at: string;
  verified_traders: { display_name: string; contact: string | null; avatar_url: string | null } | null;
  forum_comments?: { count: number }[];
};
export type Comment = { id: number; post_id: number; user_id: string; author_name: string; body: string; hidden: boolean; created_at: string };

const POST_COLS = "id, user_id, kind, title, body, hidden, created_at, updated_at, verified_traders(display_name, contact, avatar_url), forum_comments(count)";

export async function getMe() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { user: null, trader: null as Trader | null, name: "", phoneOk: false };
  const { data: t } = await supabase.from("verified_traders").select("user_id, display_name, contact, verified_at").eq("user_id", user.id).maybeSingle();
  const name = (user.user_metadata?.display_name as string) || (user.user_metadata?.full_name as string) || (user.email ?? "").split("@")[0];
  return { user, trader: (t as Trader | null) ?? null, name, phoneOk: !!user.phone_confirmed_at };
}

export async function listPosts(kind: "intro" | "post", limit = 50): Promise<Post[]> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("forum_posts").select(POST_COLS).eq("kind", kind).eq("hidden", false).order("created_at", { ascending: false }).limit(limit);
    return (data ?? []) as unknown as Post[];
  } catch {
    return [];
  }
}

export async function getPost(id: number) {
  const supabase = await supabaseServer();
  const { data } = await supabase.from("forum_posts").select(POST_COLS).eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: c } = await supabase.from("forum_comments").select("id, post_id, user_id, author_name, body, hidden, created_at").eq("post_id", id).order("created_at", { ascending: true }).limit(500);
  return { post: data as unknown as Post, comments: (c ?? []) as Comment[] };
}

// 一般文章每 7 天限發一篇：回傳下次可以發文的時間（null＝現在就可以）
export async function nextPostAt(userId: string): Promise<Date | null> {
  const supabase = await supabaseServer();
  const { data } = await supabase.from("forum_posts").select("created_at").eq("user_id", userId).eq("kind", "post").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!data) return null;
  const next = new Date(new Date(data.created_at as string).getTime() + 7 * 86400000);
  return next > new Date() ? next : null;
}

export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "剛剛";
  if (s < 3600) return `${Math.floor(s / 60)} 分鐘前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小時前`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" });
};
