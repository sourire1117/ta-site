"use client";
// 全站背景：潮汐＋釣魚的火柴人。登入後，魚跳出來、浪打上來帶出的都是你自己的帳本紀錄；沒登入時用示範資料。
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TideScene, { type TideRec } from "./TideScene";
import { supabaseBrowser } from "@/lib/supabase/client";
import { DEMO } from "@/lib/demo";

const demo = (): TideRec[] => DEMO.filter((r) => r.type !== "訂閱費").map((r) => ({ date: r.date, company: r.company, type: r.type, usd: r.usd }));

export default function SiteTide() {
  const path = usePathname();
  const [recs, setRecs] = useState<TideRec[] | null>(null);
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const sb = supabaseBrowser();
        const { data: u } = await sb.auth.getUser();
        if (!u.user) { if (!off) setRecs(demo()); return; }
        const { data } = await sb.from("records").select("date,company,type,usd").neq("type", "訂閱費").neq("type", "券商餘額").order("date", { ascending: false }).limit(300);
        const list = ((data ?? []) as TideRec[]).map((r) => ({ ...r, usd: Number(r.usd) }));
        if (!off) setRecs(list.length ? list : demo());
      } catch { if (!off) setRecs(demo()); }
    })();
    return () => { off = true; };
  }, []);
  if (path.startsWith("/login") || !recs) return <div className="site-tide-ph" aria-hidden="true" />;
  return <TideScene records={recs} mode="bg" />;
}
