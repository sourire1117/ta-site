import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

// 首頁：登入的人直接進自己的帳本；第一次來的訪客先看 PropFirm 資助考試整理
export default async function Home() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  redirect(data.user ? "/ledger" : "/firms");
}
