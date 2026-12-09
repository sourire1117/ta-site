import { supabaseServer } from "@/lib/supabase/server";

// 收件夾資料：
// ① 出金通知：只有站長認證過（verified = true）的出金才會出現（RLS 也只放行已認證的資料）
// ② 公告：網站更新（update）、活動抽獎（event），published = true 才會出現
export type Payout = { id: number; trader: string; firm: string; amount_usd: number; payout_date: string; created_at: string; user_id?: string | null };
export type Announcement = { id: number; kind: "update" | "event"; title: string; body: string | null; link: string | null; created_at: string };

export async function latestPayouts(limit = 10): Promise<Payout[]> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("payout_feed").select("id, trader, firm, amount_usd, payout_date, created_at, user_id").eq("verified", true).order("payout_date", { ascending: false }).order("id", { ascending: false }).limit(limit);
    return ((data ?? []) as Payout[]).map((p) => ({ ...p, amount_usd: Number(p.amount_usd) }));
  } catch {
    return [];
  }
}

export async function latestAnnouncements(limit = 10): Promise<Announcement[]> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("announcements").select("id, kind, title, body, link, created_at").eq("published", true).order("created_at", { ascending: false }).limit(limit);
    return (data ?? []) as Announcement[];
  } catch {
    return [];
  }
}
