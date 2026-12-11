import { supabaseServer } from "@/lib/supabase/server";

// 出金論壇：只有 TA 認證過的交易員能發文（RLS 也擋），所有登入會員都能留言
export type Trader = { user_id: string; display_name: string; contact: string | null; verified_at: string; markets: string[]; firms: string[]; avatar_url: string | null };

// 個人檔案可選的選項（也可以自己輸入）
export const MARKETS = ["外匯", "黃金", "白銀", "原油", "美股指數", "NQ 那斯達克", "ES 標普", "加密貨幣", "比特幣", "以太幣", "美股", "台股"];
export type Post = {
  id: number; user_id: string; kind: "intro" | "post"; title: string; body: string; hidden: boolean;
  created_at: string; updated_at: string; summary?: string | null; forum_likes?: { count: number }[]; media?: { url: string; type: "image" | "video" }[];
  verified_traders: { display_name: string; contact: string | null; avatar_url: string | null; markets: string[]; firms: string[] } | null;
  forum_comments?: { count: number }[];
  payout_id?: number | null;
  payout_feed?: { amount_usd: number; firm: string; payout_date: string } | null;
};
export type Comment = { id: number; post_id: number; user_id: string; author_name: string; body: string; hidden: boolean; created_at: string };

const POST_COLS = "id, user_id, kind, title, summary, body, media, hidden, created_at, updated_at, payout_id, payout_feed(amount_usd, firm, payout_date), verified_traders(display_name, contact, avatar_url, markets, firms, is_test), forum_comments(count), forum_likes(count)";

export async function getMe() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { user: null, trader: null as Trader | null, name: "", phoneOk: false };
  const { data: t } = await supabase.from("verified_traders").select("user_id, display_name, contact, verified_at, markets, firms, avatar_url").eq("user_id", user.id).maybeSingle();
  const name = (user.user_metadata?.display_name as string) || (user.user_metadata?.full_name as string) || (user.email ?? "").split("@")[0];
  return { user, trader: (t as Trader | null) ?? null, name, phoneOk: !!user.phone_confirmed_at };
}

export async function listPosts(kind: "intro" | "post", limit = 50): Promise<Post[]> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("forum_posts").select(POST_COLS).eq("kind", kind).eq("hidden", false).order("created_at", { ascending: false }).limit(limit);
    // 測試帳號的文章只有本人看得到（正式站不顯示測試資料）
    const { data: me } = await supabase.auth.getUser();
    return ((data ?? []) as unknown as (Post & { verified_traders?: { is_test?: boolean } | null })[]).filter((p) => !p.verified_traders?.is_test || p.user_id === me.user?.id) as Post[];
  } catch {
    return [];
  }
}

export async function getPost(id: number) {
  const supabase = await supabaseServer();
  const { data } = await supabase.from("forum_posts").select(POST_COLS).eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: c } = await supabase.from("forum_comments").select("id, post_id, user_id, author_name, body, hidden, created_at").eq("post_id", id).order("created_at", { ascending: true }).limit(500);
  const { data: u } = await supabase.auth.getUser();
  let liked = false;
  if (u.user) { const { data: l } = await supabase.from("forum_likes").select("post_id").eq("post_id", id).eq("user_id", u.user.id).maybeSingle(); liked = !!l; }
  return { post: data as unknown as Post, comments: (c ?? []) as Comment[], liked };
}

// 一筆 TA 認證出金可以發一篇文章：列出這個人的認證出金，標出哪些已經寫過
export async function myPayouts(userId: string) {
  const supabase = await supabaseServer();
  const [{ data: p }, { data: used }] = await Promise.all([
    supabase.from("payout_feed").select("id, firm, amount_usd, payout_date").eq("user_id", userId).eq("verified", true).order("payout_date", { ascending: false }),
    supabase.from("forum_posts").select("payout_id").eq("user_id", userId).not("payout_id", "is", null),
  ]);
  const usedIds = new Set((used ?? []).map((u) => u.payout_id as number));
  return ((p ?? []) as { id: number; firm: string; amount_usd: number; payout_date: string }[]).map((x) => ({ ...x, amount_usd: Number(x.amount_usd), used: usedIds.has(x.id) }));
}

export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "剛剛";
  if (s < 3600) return `${Math.floor(s / 60)} 分鐘前`;
  if (s < 86400) return `${Math.floor(s / 3600)} 小時前`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} 天前`;
  return new Date(iso).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" });
};
