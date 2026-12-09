import { supabaseServer } from "@/lib/supabase/server";

// 出金通知：只有站長認證過（verified = true）的出金才會出現在網站上（RLS 也只放行已認證的資料）
export type Payout = { id: number; trader: string; firm: string; amount_usd: number; payout_date: string };

export async function latestPayouts(limit = 10): Promise<Payout[]> {
  try {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("payout_feed").select("id, trader, firm, amount_usd, payout_date").eq("verified", true).order("payout_date", { ascending: false }).order("id", { ascending: false }).limit(limit);
    return ((data ?? []) as Payout[]).map((p) => ({ ...p, amount_usd: Number(p.amount_usd) }));
  } catch {
    return [];
  }
}
