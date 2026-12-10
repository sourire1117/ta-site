"use client";
// 全站背景：潮汐＋釣魚的火柴人。登入後，魚跳出來、浪打上來帶出的都是你自己的帳本紀錄；沒登入時用示範資料。
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TideScene, { type TideRec, type TideNews } from "./TideScene";
import { supabaseBrowser } from "@/lib/supabase/client";
import { DEMO } from "@/lib/demo";

const demo = (): TideRec[] => DEMO.filter((r) => r.type !== "訂閱費").map((r) => ({ date: r.date, company: r.company, type: r.type, usd: r.usd }));

export default function SiteTide() {
  const path = usePathname();
  const [recs, setRecs] = useState<TideRec[] | null>(null);
  const [news, setNews] = useState<TideNews[]>([]);
  const [isDemo, setIsDemo] = useState(true); // 沒登入、或帳本還是空的：用示範資料，並在字上標「示範帳本」
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const sb = supabaseBrowser();
        // 出金論壇上 TA 認證過的出金：小鳥／流星會報「誰在哪家出金了」
        sb.from("payout_feed").select("trader,firm,amount_usd,payout_date").eq("verified", true).order("payout_date", { ascending: false }).limit(40)
          .then(({ data }) => { if (!off && data) setNews(data.map((p) => ({ trader: p.trader, firm: p.firm, usd: Number(p.amount_usd), date: p.payout_date }))); });
        const { data: u } = await sb.auth.getUser();
        if (!u.user) { if (!off) setRecs(demo()); return; }
        const { data } = await sb.from("records").select("date,company,type,usd").neq("type", "訂閱費").neq("type", "券商餘額").order("date", { ascending: false }).limit(300);
        const list = ((data ?? []) as TideRec[]).map((r) => ({ ...r, usd: Number(r.usd) }));
        if (!off) { setIsDemo(!list.length); setRecs(list.length ? list : demo()); }
      } catch { if (!off) setRecs(demo()); }
    })();
    return () => { off = true; };
  }, []);
  if (path.startsWith("/login") || !recs) return <div className="site-tide-ph" aria-hidden="true" />;
  return <TideScene records={recs} news={news} mode="bg" demo={isDemo} />;
}
